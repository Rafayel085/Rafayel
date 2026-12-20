import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '6mb' }));

// Simple in-memory per-IP rate limiter for public inquiry submission
const rateHits = new Map<string, number[]>();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 6;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = (rateHits.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (prev.length >= RATE_MAX) {
    rateHits.set(ip, prev);
    return true;
  }
  prev.push(now);
  rateHits.set(ip, prev);
  return false;
}

const ALLOWED_TOPICS = new Set(['mural', 'portrait', 'sponsor', 'general']);
const TOPIC_NAMES: Record<string, string> = {
  mural: 'Որմնանկար / Mural',
  portrait: 'Դիմանկար / Portrait',
  sponsor: 'Հովանավորություն / Sponsorship',
  general: 'Այլ հարց / General',
};

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

function parseMockupDataUrl(dataUrl: unknown): { mime: string; buffer: Buffer } | null {
  if (typeof dataUrl !== 'string' || !dataUrl) return null;
  const match = dataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  const mime = match[1];
  const base64 = match[2];
  const buffer = Buffer.from(base64, 'base64');
  if (buffer.length === 0 || buffer.length > 3.5 * 1024 * 1024) return null;
  return { mime, buffer };
}

app.get('/api/inquiry/status', (_req: Request, res: Response) => {
  const configured = Boolean(
    process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_CHAT_ID?.trim()
  );
  res.json({ telegramConfigured: configured });
});

app.post('/api/inquiry', async (req: Request, res: Response) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  if (isRateLimited(clientIp)) {
    res.status(429).json({ error: 'rate_limited' });
    return;
  }

  const name = sanitizeText(req.body?.name, 120);
  const contact = sanitizeText(req.body?.contact, 160);
  const city = sanitizeText(req.body?.city, 120);
  const rawTopic = sanitizeText(req.body?.topic, 40);
  const topic = ALLOWED_TOPICS.has(rawTopic) ? rawTopic : 'general';
  const message = sanitizeText(req.body?.message, 3000);
  const mockup = parseMockupDataUrl(req.body?.mockupDataUrl);

  if (!name || !contact) {
    res.status(400).json({ error: 'missing_required_fields' });
    return;
  }

  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!token || !chatId) {
    res.status(503).json({ error: 'telegram_not_configured' });
    return;
  }

  const lines = [
    'Նոր պատվեր / հարցում կայքից (atayanart.com)',
    `Թեմա: ${TOPIC_NAMES[topic]}`,
    `Անուն: ${name}`,
    `Կապ: ${contact}`,
  ];
  if (city) lines.push(`Վայր: ${city}`);
  if (message) lines.push(`Նկարագրություն:\n${message}`);
  const textPayload = lines.join('\n');

  try {
    if (mockup) {
      const form = new FormData();
      form.append('chat_id', chatId);
      const ext = mockup.mime === 'image/png' ? 'png' : mockup.mime === 'image/webp' ? 'webp' : 'jpg';
      const blob = new Blob([new Uint8Array(mockup.buffer)], { type: mockup.mime });
      form.append('photo', blob, `wall-mockup.${ext}`);

      // Telegram photo caption limit is 1024 chars
      const shortCaption = textPayload.slice(0, 1020);
      form.append('caption', shortCaption);

      const tgPhotoRes = await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, {
        method: 'POST',
        body: form,
      });

      if (!tgPhotoRes.ok) {
        res.status(502).json({ error: 'telegram_send_failed' });
        return;
      }

      // Send full text message separately if it exceeded caption limit
      if (textPayload.length > 1020) {
        await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: textPayload,
            disable_web_page_preview: true,
          }),
        });
      }
    } else {
      const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: textPayload,
          disable_web_page_preview: true,
        }),
      });

      if (!tgRes.ok) {
        res.status(502).json({ error: 'telegram_send_failed' });
        return;
      }
    }

    res.json({ ok: true });
  } catch {
    res.status(502).json({ error: 'telegram_send_failed' });
  }
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'not_found' });
        return;
      }
      const indexFile = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
