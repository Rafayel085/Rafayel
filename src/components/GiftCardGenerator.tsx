import React, { useEffect, useRef, useState } from 'react';
import { Download, Gift, RefreshCw, Send } from 'lucide-react';
import { Lang } from '../data/portfolioData';

interface GiftCardGeneratorProps {
  lang: Lang;
  onOrderGift: (type: string, message: string) => void;
}

const COPY = {
  hy: {
    heading: 'Նվեր-վկայագիր (Gift Card)',
    sub: 'Ստեղծեք անհատական նվեր-քարտ թղթի վրա դիմանկարի կամ որմնանկարի համար՝ ստացողի անունով, չափով և եզակի կոդով։',
    kindLabel: 'Նվերի տեսակը',
    kindPortrait: 'Դիմանկար թղթի վրա',
    kindMural: 'Որմնանկար',
    sizeLabel: 'Չափս / Ձևաչափ',
    toLabel: 'Ստացողի անունը',
    toPlaceholder: 'Օր․ Անի Հովհաննիսյան',
    fromLabel: 'Ումից է նվերը',
    fromPlaceholder: 'Օր․ Դավիթ',
    noteLabel: 'Մաղթանք (ըստ ցանկության)',
    notePlaceholder: 'Շնորհավոր ծնունդդ',
    newCode: 'Նոր կոդ',
    download: 'Ներբեռնել PNG',
    orderBtn: 'Պատվիրել այս վկայագիրը',
    cardEyebrow: 'ՆՎԵՐ-ՎԿԱՅԱԳԻՐ · GIFT CERTIFICATE',
    cardTo: 'ՍՏԱՑՈՂ',
    cardFrom: 'ՆՎԻՐՈՂ',
    cardCode: 'ԿՈԴ',
    cardFoot: 'Վավեր է անձնական հաստատումից հետո · Հայաստան և աշխարհով մեկ · atayanart.com',
    preset: (kind: string, size: string, to: string, code: string, from: string) =>
      `Ցանկանում եմ հաստատել և պատվիրել Նվեր-վկայագիր (${code})\nՏեսակը՝ ${kind}\nՉափսը՝ ${size}\nՍտացող՝ ${to || '—'}\nՈւմից՝ ${from || '—'}\n`,
  },
  en: {
    heading: 'Gift Certificate',
    sub: 'Design a personalized royal-blue & gold gift card for a portrait on paper or a mural — with recipient name, size, and unique code.',
    kindLabel: 'Gift Type',
    kindPortrait: 'Portrait on Paper',
    kindMural: 'Wall Mural',
    sizeLabel: 'Format / Size',
    toLabel: 'Recipient Name',
    toPlaceholder: 'e.g. Ani Hovhannisyan',
    fromLabel: 'From',
    fromPlaceholder: 'e.g. David',
    noteLabel: 'Personal Note (optional)',
    notePlaceholder: 'Happy Birthday',
    newCode: 'New Code',
    download: 'Download PNG',
    orderBtn: 'Order This Gift Card',
    cardEyebrow: 'GIFT CERTIFICATE · ԱՐՎԵՍՏԻ ՆՎԵՐ',
    cardTo: 'PRESENTED TO',
    cardFrom: 'FROM',
    cardCode: 'CODE',
    cardFoot: 'Valid upon confirmation · Armenia & Worldwide · atayanart.com',
    preset: (kind: string, size: string, to: string, code: string, from: string) =>
      `I would like to confirm and order a Gift Certificate (${code})\nType: ${kind}\nSize: ${size}\nTo: ${to || '—'}\nFrom: ${from || '—'}\n`,
  },
  ru: {
    heading: 'Подарочный сертификат',
    sub: 'Создайте персональную подарочную карту на портрет на бумаге или мурал — с именем получателя, размером и уникальным кодом.',
    kindLabel: 'Тип подарка',
    kindPortrait: 'Портрет на бумаге',
    kindMural: 'Настенный мурал',
    sizeLabel: 'Формат / Размер',
    toLabel: 'Имя получателя',
    toPlaceholder: 'Напр. Ани Оганнисян',
    fromLabel: 'От кого',
    fromPlaceholder: 'Напр. Давид',
    noteLabel: 'Пожелание (необязательно)',
    notePlaceholder: 'С днём рождения',
    newCode: 'Новый код',
    download: 'Скачать PNG',
    orderBtn: 'Заказать этот сертификат',
    cardEyebrow: 'ПОДАРОЧНЫЙ СЕРТИФИКАТ · GIFT CARD',
    cardTo: 'ПОЛУЧАТЕЛЬ',
    cardFrom: 'ОТ КОГО',
    cardCode: 'КОД',
    cardFoot: 'Действителен после подтверждения · Армения и по всему миру · atayanart.com',
    preset: (kind: string, size: string, to: string, code: string, from: string) =>
      `Хочу подтвердить и заказать подарочный сертификат (${code})\nТип: ${kind}\nРазмер: ${size}\nПолучатель: ${to || '—'}\nОт кого: ${from || '—'}\n`,
  },
} as const;

const SIZE_OPTIONS = {
  portrait: ['A4 (21 × 30 cm)', 'A3 (30 × 42 cm)', 'A2 (42 × 59 cm)'],
  mural: ['5 – 10 m²', '10 – 25 m²', 'Custom Wall'],
} as const;

function generateGiftCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = (n: number) =>
    Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `RA-${pick(4)}-${pick(4)}`;
}

export const GiftCardGenerator: React.FC<GiftCardGeneratorProps> = ({ lang, onOrderGift }) => {
  const t = COPY[lang];
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [kind, setKind] = useState<'portrait' | 'mural'>('portrait');
  const [size, setSize] = useState<string>(SIZE_OPTIONS.portrait[1]);
  const [recipient, setRecipient] = useState('');
  const [sender, setSender] = useState('');
  const [note, setNote] = useState('');
  const [code, setCode] = useState<string>(() => generateGiftCode());

  const handleKindChange = (nextKind: 'portrait' | 'mural') => {
    setKind(nextKind);
    setSize(nextKind === 'portrait' ? SIZE_OPTIONS.portrait[1] : SIZE_OPTIONS.mural[0]);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = 1200;
    const h = 720;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Deep royal lapis background
    const bg = ctx.createRadialGradient(w * 0.25, h * 0.15, 60, w * 0.5, h * 0.5, w * 0.85);
    bg.addColorStop(0, '#183464');
    bg.addColorStop(0.55, '#0b152a');
    bg.addColorStop(1, '#050911');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle warm gold corner halo
    const halo = ctx.createRadialGradient(w * 0.85, h * 0.82, 20, w * 0.85, h * 0.82, 420);
    halo.addColorStop(0, 'rgba(229, 169, 60, 0.24)');
    halo.addColorStop(1, 'rgba(229, 169, 60, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);

    // Outer engraved double border (gold to cobalt)
    const borderGrad = ctx.createLinearGradient(0, 0, w, h);
    borderGrad.addColorStop(0, '#f3d88e');
    borderGrad.addColorStop(0.5, '#d9a13b');
    borderGrad.addColorStop(1, '#6fa3e6');
    ctx.strokeStyle = borderGrad;
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, w - 60, h - 60);

    ctx.strokeStyle = 'rgba(236, 196, 116, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(46, 46, w - 92, h - 92);

    // Decorative corner diamonds
    const corners = [
      [46, 46],
      [w - 46, 46],
      [46, h - 46],
      [w - 46, h - 46],
    ];
    ctx.fillStyle = '#ecc474';
    corners.forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx + 8, cy);
      ctx.lineTo(cx, cy + 8);
      ctx.lineTo(cx - 8, cy);
      ctx.closePath();
      ctx.fill();
    });

    // Top eyebrow
    ctx.textAlign = 'center';
    ctx.fillStyle = '#84b4f2';
    ctx.font = '600 18px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif';
    ctx.fillText(t.cardEyebrow, w / 2, 115);

    // Brand Title
    ctx.fillStyle = '#f6e0a9';
    ctx.font = '700 44px "Cinzel Decorative", "Cinzel", Georgia, serif';
    ctx.fillText('RAFAYEL ATAYAN', w / 2, 178);

    // Thin gold divider
    const lineGrad = ctx.createLinearGradient(w * 0.3, 0, w * 0.7, 0);
    lineGrad.addColorStop(0, 'rgba(217,161,59,0)');
    lineGrad.addColorStop(0.5, 'rgba(236,196,116,0.95)');
    lineGrad.addColorStop(1, 'rgba(217,161,59,0)');
    ctx.fillStyle = lineGrad;
    ctx.fillRect(w * 0.3, 205, w * 0.4, 2);

    // Kind & Size badge
    const kindLabel = kind === 'portrait' ? t.kindPortrait : t.kindMural;
    ctx.fillStyle = '#f4f2ed';
    ctx.font = '600 28px "Noto Sans Armenian", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${kindLabel}  ·  ${size}`, w / 2, 266, w - 160);

    // Recipient
    ctx.fillStyle = '#a6b0c3';
    ctx.font = '600 15px "Noto Sans Armenian", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(t.cardTo, w / 2, 336);

    ctx.fillStyle = '#ecc474';
    ctx.font = '700 46px "Noto Sans Armenian", "Cinzel", serif';
    ctx.fillText(recipient.trim() || '—', w / 2, 396, w - 180);

    // Personal note
    if (note.trim()) {
      ctx.fillStyle = '#d6dce8';
      ctx.font = 'italic 24px "Noto Sans Armenian", "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`“${note.trim().slice(0, 72)}”`, w / 2, 460, w - 220);
    }

    // Bottom split row: From + Unique Code
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8f9cb5';
    ctx.font = '600 14px "Noto Sans Armenian", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(t.cardFrom, 96, 558);
    ctx.fillStyle = '#f4f2ed';
    ctx.font = '600 24px "Noto Sans Armenian", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(sender.trim() || '—', 96, 594, 480);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#8f9cb5';
    ctx.font = '600 14px "Noto Sans Armenian", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(t.cardCode, w - 96, 558);
    ctx.fillStyle = '#ecc474';
    ctx.font = '700 28px "Plus Jakarta Sans", monospace';
    ctx.fillText(code, w - 96, 594, 420);

    // Footer disclaimer
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7f93b5';
    ctx.font = '500 15px "Noto Sans Armenian", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(t.cardFoot, w / 2, 658);
  }, [kind, size, recipient, sender, note, code, lang, t]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `gift-certificate-${code}.png`;
    link.click();
  };

  return (
    <section id="gift-card" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15">
      <div className="mb-10 max-w-2xl">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
          {t.heading}
        </h2>
        <p className="mt-3 text-[15px] text-[#a6b0c3] leading-relaxed">{t.sub}</p>
      </div>

      <div className="luminous-card rounded-2xl border border-[#6fa3e6]/24 bg-[#0d172a]/90 p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-[1.25fr_0.95fr] gap-6 items-center">
        {/* Live High-Res Gift Card Preview */}
        <div className="rounded-xl overflow-hidden border border-[#ecc474]/30 bg-[#050911] shadow-2xl">
          <canvas
            ref={canvasRef}
            className="w-full h-auto block"
            aria-label="Gift certificate preview"
          />
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-4 text-xs">
          <div>
            <span className="block text-[#a6b0c3] mb-1.5">{t.kindLabel}</span>
            <div className="grid grid-cols-2 gap-2">
              {(['portrait', 'mural'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleKindChange(k)}
                  className={`h-10 px-3 rounded-lg border font-medium transition-colors ${
                    kind === k
                      ? 'border-[#d9a13b] bg-[#d9a13b]/18 text-[#f4f2ed]'
                      : 'border-[#6fa3e6]/22 bg-[#080f1e]/70 text-[#a6b0c3] hover:text-[#f4f2ed]'
                  }`}
                >
                  {k === 'portrait' ? t.kindPortrait : t.kindMural}
                </button>
              ))}
            </div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-[#a6b0c3]">{t.sizeLabel}</span>
            <select
              value={size}
              onChange={(e) => setSize(e.target.value)}
              className="h-10 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed] focus:outline-none focus:border-[#d9a13b]"
            >
              {SIZE_OPTIONS[kind].map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-[#a6b0c3]">{t.toLabel}</span>
              <input
                type="text"
                maxLength={42}
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder={t.toPlaceholder}
                className="h-10 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed] placeholder:text-[#6f7e99] focus:outline-none focus:border-[#d9a13b]"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[#a6b0c3]">{t.fromLabel}</span>
              <input
                type="text"
                maxLength={32}
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder={t.fromPlaceholder}
                className="h-10 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed] placeholder:text-[#6f7e99] focus:outline-none focus:border-[#d9a13b]"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-[#a6b0c3]">{t.noteLabel}</span>
            <input
              type="text"
              maxLength={72}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.notePlaceholder}
              className="h-10 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed] placeholder:text-[#6f7e99] focus:outline-none focus:border-[#d9a13b]"
            />
          </label>

          <div className="flex items-center justify-between gap-2 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/20 px-3.5 py-2.5">
            <span className="inline-flex items-center gap-2 text-[#ecc474] font-semibold tracking-wider tabular-nums">
              <Gift className="w-3.5 h-3.5" />
              {code}
            </span>
            <button
              type="button"
              onClick={() => setCode(generateGiftCode())}
              className="inline-flex items-center gap-1.5 text-[#7fb0f0] hover:text-[#ecc474] font-medium transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              {t.newCode}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg border border-[#6fa3e6]/35 bg-[#112240]/60 text-[#f4f2ed] font-medium hover:border-[#d9a13b]/60 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              {t.download}
            </button>
            <button
              type="button"
              onClick={() =>
                onOrderGift(
                  kind,
                  t.preset(
                    kind === 'portrait' ? t.kindPortrait : t.kindMural,
                    size,
                    recipient.trim(),
                    code,
                    sender.trim()
                  )
                )
              }
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#d9a13b] text-[#070b14] font-semibold hover:bg-[#ecc474] transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              {t.orderBtn}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
