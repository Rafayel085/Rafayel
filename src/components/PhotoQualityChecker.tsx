import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { Lang } from '../data/portfolioData';

interface PhotoQualityResult {
  score: number;
  width: number;
  height: number;
  brightness: number;
  contrast: number;
  sharpness: number;
  grade: 'great' | 'ok' | 'weak';
}

interface PhotoQualityCheckerProps {
  lang: Lang;
  photoDataUrl: string | null;
}

const COPY = {
  hy: {
    title: 'Լուսանկարի որակի ստուգում',
    great: 'Գերազանց է դիմանկարի համար',
    ok: 'Լավն է, բայց կարելի է ավելի պարզ',
    weak: 'Ցածր որակ — ավելի լավ է փոխել լուսանկարը',
    res: 'Չափս',
    light: 'Լույս',
    sharp: 'Պարզություն',
    tipDark: 'Լուսանկարը մի փոքր մութ է։ Փորձիր ցերեկային լույսով նկար։',
    tipBright: 'Լուսանկարը չափից պայծառ է — ստվերները քիչ են երևում։',
    tipLowRes: 'Թույլտվությունը ցածր է։ Ուղարկիր ավելի մեծ բնօրինակ նկար։',
    tipSoft: 'Պատկերը մի փոքր մշուշոտ է։ Դեմքի դետալների համար ավելի պարզ լուսանկարն է լավ։',
    tipPerfect: 'Թույլտվությունը, լույսը և պարզությունը շատ հարմար են մատիտ/stippling դիմանկարի համար։',
  },
  en: {
    title: 'Reference Photo Check',
    great: 'Great for a portrait',
    ok: 'Usable, clearer photo helps',
    weak: 'Low quality — consider another photo',
    res: 'Resolution',
    light: 'Lighting',
    sharp: 'Sharpness',
    tipDark: 'A bit dark. Natural daylight makes shading much easier.',
    tipBright: 'Slightly overexposed — facial shadows may look flat.',
    tipLowRes: 'Low resolution. Sending the original uncropped photo is best.',
    tipSoft: 'Slightly soft/blurry. Sharper focus gives cleaner stippling detail.',
    tipPerfect: 'Resolution, light, and sharpness look ideal for pencil or stippling work.',
  },
  ru: {
    title: 'Проверка качества фото',
    great: 'Отлично подходит для портрета',
    ok: 'Хорошо, но лучше чуть чётче',
    weak: 'Низкое качество — лучше другое фото',
    res: 'Размер',
    light: 'Свет',
    sharp: 'Чёткость',
    tipDark: 'Немного темно. Дневной свет лучше передаёт объём лица.',
    tipBright: 'Слишком светло — тени на лице могут теряться.',
    tipLowRes: 'Низкое разрешение. Лучше загрузить оригинал без сжатия.',
    tipSoft: 'Немного размыто. Более чёткое фото даст лучшую детализацию.',
    tipPerfect: 'Разрешение, освещение и чёткость идеально подходят для карандаша или stippling.',
  },
} as const;

function analyzeImage(dataUrl: string): Promise<PhotoQualityResult> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        const sampleSize = 140;
        const sw = Math.min(sampleSize, Math.max(40, w));
        const sh = Math.max(40, Math.round((h / Math.max(1, w)) * sw));

        const canvas = document.createElement('canvas');
        canvas.width = sw;
        canvas.height = sh;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('canvas');
        ctx.drawImage(img, 0, 0, sw, sh);
        const data = ctx.getImageData(0, 0, sw, sh).data;

        const lum = new Float32Array(sw * sh);
        let sum = 0;
        for (let i = 0; i < sw * sh; i++) {
          const r = data[i * 4];
          const g = data[i * 4 + 1];
          const b = data[i * 4 + 2];
          const y = 0.299 * r + 0.587 * g + 0.114 * b;
          lum[i] = y;
          sum += y;
        }
        const mean = sum / (sw * sh);
        let variance = 0;
        for (let i = 0; i < sw * sh; i++) {
          const d = lum[i] - mean;
          variance += d * d;
        }
        const contrast = Math.sqrt(variance / (sw * sh));

        // Average edge magnitude as sharpness proxy
        let edgeSum = 0;
        let count = 0;
        for (let y = 1; y < sh - 1; y++) {
          for (let x = 1; x < sw - 1; x++) {
            const idx = y * sw + x;
            const gx = Math.abs(lum[idx + 1] - lum[idx - 1]);
            const gy = Math.abs(lum[idx + sw] - lum[idx - sw]);
            edgeSum += gx + gy;
            count++;
          }
        }
        const sharpness = count > 0 ? edgeSum / count : 0;

        let score = 100;
        if (Math.min(w, h) < 420) score -= 35;
        else if (Math.min(w, h) < 700) score -= 14;

        if (mean < 65 || mean > 205) score -= 22;
        else if (mean < 85 || mean > 190) score -= 10;

        if (contrast < 30) score -= 18;
        if (sharpness < 14) score -= 26;
        else if (sharpness < 22) score -= 10;

        score = Math.max(12, Math.min(100, score));
        const grade: 'great' | 'ok' | 'weak' = score >= 76 ? 'great' : score >= 52 ? 'ok' : 'weak';

        resolve({ score, width: w, height: h, brightness: mean, contrast, sharpness, grade });
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = reject;
    img.src = dataUrl;
  });
}

export const PhotoQualityChecker: React.FC<PhotoQualityCheckerProps> = ({ lang, photoDataUrl }) => {
  const t = COPY[lang];
  const [result, setResult] = useState<PhotoQualityResult | null>(null);

  useEffect(() => {
    if (!photoDataUrl) {
      setResult(null);
      return;
    }
    let active = true;
    analyzeImage(photoDataUrl)
      .then((res) => {
        if (active) setResult(res);
      })
      .catch(() => {
        if (active) setResult(null);
      });
    return () => {
      active = false;
    };
  }, [photoDataUrl]);

  if (!photoDataUrl || !result) return null;

  const tips: string[] = [];
  if (Math.min(result.width, result.height) < 700) tips.push(t.tipLowRes);
  if (result.brightness < 75) tips.push(t.tipDark);
  else if (result.brightness > 198) tips.push(t.tipBright);
  if (result.sharpness < 20) tips.push(t.tipSoft);
  if (tips.length === 0) tips.push(t.tipPerfect);

  const toneClass =
    result.grade === 'great'
      ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
      : result.grade === 'ok'
      ? 'border-[#d9a13b]/45 bg-[#d9a13b]/14 text-[#f5dfaa]'
      : 'border-rose-400/40 bg-rose-500/10 text-rose-200';

  const label = result.grade === 'great' ? t.great : result.grade === 'ok' ? t.ok : t.weak;
  const Icon =
    result.grade === 'great' ? CheckCircle2 : result.grade === 'ok' ? Info : AlertTriangle;

  return (
    <div className={`rounded-xl border px-3.5 py-3 space-y-2 text-xs ${toneClass}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <Icon className="w-3.5 h-3.5 shrink-0" />
          {t.title}: {label}
        </span>
        <span className="font-semibold tabular-nums">{result.score}/100</span>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] opacity-90 tabular-nums">
        <span>
          {t.res}: {result.width}×{result.height}
        </span>
        <span>
          {t.light}: {Math.round((result.brightness / 255) * 100)}%
        </span>
        <span>
          {t.sharp}: {Math.min(100, Math.round(result.sharpness * 2.4))}%
        </span>
      </div>
      <p className="text-[11px] leading-relaxed opacity-95">{tips[0]}</p>
    </div>
  );
};
