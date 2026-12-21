import React, { useRef, useState } from 'react';
import { Download, Image as ImageIcon, Share2, Sparkles } from 'lucide-react';
import { Lang, WorkItem } from '../data/portfolioData';
import { emitToast } from './ExperienceEnhancements';

interface StoryCardGeneratorProps {
  lang: Lang;
  works: WorkItem[];
}

export const StoryCardGenerator: React.FC<StoryCardGeneratorProps> = ({ lang, works }) => {
  const [selectedId, setSelectedId] = useState<number>(works[0]?.id ?? 1);
  const [mood, setMood] = useState<'lapis' | 'gold' | 'midnight'>('lapis');
  const [customTag, setCustomTag] = useState('');
  const [busy, setBusy] = useState(false);

  // Client-side WebP / JPEG optimizer
  const fileRef = useRef<HTMLInputElement>(null);
  const [optFormat, setOptFormat] = useState<'image/webp' | 'image/avif' | 'image/jpeg'>('image/webp');
  const [optResult, setOptResult] = useState<{ url: string; name: string; origKb: number; newKb: number } | null>(null);

  const work = works.find((w) => w.id === selectedId) || works[0];

  const handleDownloadStory = async () => {
    if (!work || busy) return;
    setBusy(true);
    try {
      const w = 1080;
      const h = 1920;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const bg = ctx.createRadialGradient(w * 0.5, h * 0.25, 80, w * 0.5, h * 0.5, h * 0.88);
      if (mood === 'gold') {
        bg.addColorStop(0, '#4f3812');
        bg.addColorStop(0.55, '#17130d');
        bg.addColorStop(1, '#07080d');
      } else if (mood === 'midnight') {
        bg.addColorStop(0, '#162138');
        bg.addColorStop(0.6, '#090d16');
        bg.addColorStop(1, '#04060b');
      } else {
        bg.addColorStop(0, '#1b3a6e');
        bg.addColorStop(0.55, '#0b162c');
        bg.addColorStop(1, '#050810');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#ecc474';
      ctx.lineWidth = 4;
      ctx.strokeRect(48, 48, w - 96, h - 96);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#84b4f2';
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('ARMENIA · WORLDWIDE', w / 2, 168);

      ctx.fillStyle = '#f6e0a9';
      ctx.font = '700 54px "Cinzel Decorative", "Cinzel", Georgia, serif';
      ctx.fillText('RAFAYEL ATAYAN', w / 2, 244);

      const bx = 96;
      const by = 326;
      const bw = w - 192;
      const bh = 980;
      ctx.fillStyle = '#070e1c';
      ctx.fillRect(bx, by, bw, bh);

      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.crossOrigin = 'anonymous';
          el.onload = () => resolve(el);
          el.onerror = () => reject(new Error('load'));
          el.src = work.img;
        });
        const r = Math.min(bw / img.width, bh / img.height);
        const dw = img.width * r;
        const dh = img.height * r;
        ctx.drawImage(img, bx + (bw - dw) / 2, by + (bh - dh) / 2, dw, dh);
      } catch {
        ctx.fillStyle = '#ecc474';
        ctx.font = '600 40px Georgia, serif';
        ctx.fillText(work[lang].shortLabel, w / 2, by + bh / 2, bw - 60);
      }

      ctx.strokeStyle = 'rgba(236,196,116,0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, bw, bh);

      const d = work[lang];
      ctx.fillStyle = '#ecc474';
      ctx.font = '600 24px sans-serif';
      ctx.fillText(customTag.trim() || `${d.metaLeft} · ${d.metaRight}`, w / 2, 1408, w - 170);

      ctx.fillStyle = '#f4f2ed';
      ctx.font = '700 46px Georgia, serif';
      ctx.fillText(d.title, w / 2, 1488, w - 170);

      ctx.fillStyle = '#a6b0c3';
      ctx.font = '500 25px sans-serif';
      ctx.fillText(d.specs.join(' · '), w / 2, 1554, w - 170);

      ctx.fillStyle = '#84b4f2';
      ctx.font = '600 32px sans-serif';
      ctx.fillText('atayanart.com', w / 2, 1732);

      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = `story-${work.id}-${mood}.png`;
      link.click();
      emitToast(lang === 'hy' ? 'Story քարտը ներբեռնվեց' : lang === 'ru' ? 'Story-карта скачана' : 'Story card downloaded');
    } finally {
      setBusy(false);
    }
  };

  const handleOptimizeImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const origKb = Math.max(1, Math.round(file.size / 1024));
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('load'));
        el.src = url;
      });
      const maxDim = 1600;
      const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * ratio);
      canvas.height = Math.round(img.height * ratio);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      let blob: Blob | null = await new Promise((r) => canvas.toBlob(r, optFormat, 0.82));
      let ext = optFormat === 'image/avif' ? 'avif' : optFormat === 'image/webp' ? 'webp' : 'jpg';
      if (!blob || (optFormat === 'image/avif' && blob.type !== 'image/avif')) {
        blob = await new Promise((r) => canvas.toBlob(r, 'image/webp', 0.82));
        ext = 'webp';
      }
      if (!blob) return;
      const outUrl = URL.createObjectURL(blob);
      const base = file.name.replace(/\.[^.]+$/, '');
      setOptResult({
        url: outUrl,
        name: `${base}.${ext}`,
        origKb,
        newKb: Math.max(1, Math.round(blob.size / 1024)),
      });
      emitToast(lang === 'hy' ? 'Նկարը պատրաստ է թեթև ֆորմատով' : 'Image optimized');
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  return (
    <section id="story-studio" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15">
      <div className="mb-8 max-w-2xl">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
          {lang === 'hy'
            ? 'Instagram Story քարտ և WebP/AVIF օպտիմիզացիա'
            : lang === 'ru'
            ? 'Генератор Story 9:16 и оптимизатор WebP/AVIF'
            : 'Instagram Story Generator & WebP/AVIF Converter'}
        </h2>
        <p className="mt-2.5 text-sm text-[#a6b0c3] leading-relaxed">
          {lang === 'hy'
            ? 'Ստեղծեք պատրաստի ուղղահայաց Story նկար ցանկացած աշխատանքից կամ թեթևացրեք նկարները WebP/AVIF ֆորմատով՝ արագ բեռնման համար։'
            : lang === 'ru'
            ? 'Создайте готовую карточку Story для любой работы или сожмите фото в WebP/AVIF прямо в браузере.'
            : 'Create ready-to-share vertical Story cards or convert images to lightweight WebP/AVIF right in your browser.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Story Card Generator */}
        <div className="rounded-2xl border border-[#6fa3e6]/22 bg-[#0d172a]/90 p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#ecc474]">
            <Share2 className="w-4 h-4" />
            <span>{lang === 'hy' ? 'Story 9:16 քարտի գեներատոր' : lang === 'ru' ? 'Карточка Story 9:16' : 'Story 9:16 Card'}</span>
          </div>

          <label className="space-y-1.5 text-xs">
            <span className="text-[#a6b0c3]">{lang === 'hy' ? 'Ընտրեք աշխատանքը' : lang === 'ru' ? 'Выберите работу' : 'Select Artwork'}</span>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]"
            >
              {works.map((w) => (
                <option key={w.id} value={w.id}>
                  {w[lang].shortLabel} ({w.year})
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-3 gap-2 text-xs">
            {([
              { id: 'lapis', hy: 'Կապույտ', en: 'Lapis', ru: 'Синий' },
              { id: 'gold', hy: 'Ոսկեգույն', en: 'Royal Gold', ru: 'Золото' },
              { id: 'midnight', hy: 'Գիշերային', en: 'Midnight', ru: 'Ночь' },
            ] as const).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMood(m.id)}
                className={`h-9 rounded-lg border font-medium transition-colors ${
                  mood === m.id ? 'border-[#d9a13b] bg-[#d9a13b]/20 text-[#ecc474]' : 'border-[#6fa3e6]/22 text-[#a6b0c3]'
                }`}
              >
                {m[lang]}
              </button>
            ))}
          </div>

          <input
            type="text"
            maxLength={60}
            value={customTag}
            onChange={(e) => setCustomTag(e.target.value)}
            placeholder={lang === 'hy' ? 'Կամընտրական կարճ գրություն (օր․ Նոր աշխատանք)' : lang === 'ru' ? 'Короткая подпись (необязат.)' : 'Optional tagline'}
            className="w-full h-10 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]"
          />

          <button
            type="button"
            disabled={busy}
            onClick={handleDownloadStory}
            className="mt-auto inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl bg-[#d9a13b] text-[#070b14] text-xs font-semibold disabled:opacity-55"
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {busy
                ? lang === 'hy'
                  ? 'Ստեղծվում է…'
                  : 'Generating…'
                : lang === 'hy'
                ? 'Ներբեռնել Instagram Story PNG'
                : lang === 'ru'
                ? 'Скачать Story PNG'
                : 'Download Story PNG'}
            </span>
          </button>
        </div>

        {/* Client-side WebP / AVIF Optimizer */}
        <div className="rounded-2xl border border-[#6fa3e6]/22 bg-[#0d172a]/90 p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#7fb0f0]">
            <ImageIcon className="w-4 h-4" />
            <span>{lang === 'hy' ? 'WebP / AVIF թեթևացուցիչ' : lang === 'ru' ? 'Конвертер WebP / AVIF' : 'WebP / AVIF Converter'}</span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            {([
              { id: 'image/webp', label: 'WebP' },
              { id: 'image/avif', label: 'AVIF' },
              { id: 'image/jpeg', label: 'JPEG' },
            ] as const).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setOptFormat(f.id)}
                className={`h-9 rounded-lg border font-semibold ${
                  optFormat === f.id ? 'border-[#d9a13b] bg-[#d9a13b]/20 text-[#ecc474]' : 'border-[#6fa3e6]/22 text-[#a6b0c3]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <input ref={fileRef} type="file" accept="image/*" onChange={handleOptimizeImage} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl border border-[#6fa3e6]/35 text-xs font-medium text-[#d6dce8] hover:border-[#d9a13b]/65 hover:text-[#ecc474]"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#ecc474]" />
            <span>{lang === 'hy' ? 'Ընտրել նկար՝ փոխակերպելու համար' : lang === 'ru' ? 'Выбрать фото для сжатия' : 'Pick Image to Convert'}</span>
          </button>

          {optResult && (
            <div className="mt-auto flex items-center justify-between gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs">
              <div className="min-w-0">
                <p className="font-medium text-emerald-200 truncate">{optResult.name}</p>
                <p className="text-[#a6b0c3] tabular-nums">
                  {optResult.origKb} KB → {optResult.newKb} KB
                </p>
              </div>
              <a
                href={optResult.url}
                download={optResult.name}
                className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-[#d9a13b] text-[#070b14] font-semibold shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                {lang === 'hy' ? 'Բեռնել' : 'Save'}
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
