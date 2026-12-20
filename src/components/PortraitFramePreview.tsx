import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Send } from 'lucide-react';
import { Lang } from '../data/portfolioData';

interface PortraitFramePreviewProps {
  lang: Lang;
  onOrderFramed: (type: string, message: string) => void;
}

type PaperSize = 'A4' | 'A3' | 'A2';
type FrameStyle = 'black' | 'gold' | 'wood' | 'none';

const SIZE_SPECS: Record<PaperSize, { label: string; widthPct: number }> = {
  A4: { label: '21 × 30 cm', widthPct: 16 },
  A3: { label: '30 × 42 cm', widthPct: 22 },
  A2: { label: '42 × 59 cm', widthPct: 29 },
};

const COPY = {
  hy: {
    heading: 'Դիմանկարի շրջանակով նախադիտում (A4 / A3 / A2)',
    sub: 'Տեսեք, թե ինչ չափով և շրջանակով կերևա սև մատիտով կամ stippling տեխնիկայով թղթի վրա դիմանկարը իրական սենյակի պատին (ոչ կտավ)։',
    sizeLabel: 'Թղթի չափսը',
    frameLabel: 'Շրջանակի տեսակը',
    matToggle: 'Պասպարտու (սպիտակ եզր)',
    pencilFilter: 'Մատիտի էֆեկտ (սև-սպիտակ)',
    uploadBtn: 'Տեղադրել իմ նկարը',
    sampleBtn: 'Օրինակ դիմանկար',
    orderBtn: 'Պատվիրել այս չափսով',
    frames: {
      black: 'Սև մատ',
      gold: 'Ոսկեգույն',
      wood: 'Փայտե',
      none: 'Առանց շրջանակի',
    },
    sofaLabel: 'Սենյակի պատի իրական մասշտաբ (բազմոցի վերևում)',
    preset: (sz: PaperSize, dims: string, frame: string, mat: boolean) =>
      `Ցանկանում եմ պատվիրել դիմանկար թղթի վրա\nՉափսը՝ ${sz} (${dims})\nՇրջանակի նախընտրություն՝ ${frame}${mat ? ' (պասպարտուով)' : ''}\n`,
  },
  en: {
    heading: 'Portrait Frame & Scale Preview (A4 / A3 / A2)',
    sub: 'Compare how a hand-drawn pencil or stippling portrait on paper (not canvas) scales on a real room wall above a sofa.',
    sizeLabel: 'Paper Size',
    frameLabel: 'Frame Style',
    matToggle: 'Mat Board (Passe-partout)',
    pencilFilter: 'Graphite Sketch Filter',
    uploadBtn: 'Try My Photo',
    sampleBtn: 'Sample Drawing',
    orderBtn: 'Order This Size',
    frames: {
      black: 'Matte Black',
      gold: 'Antique Gold',
      wood: 'Warm Wood',
      none: 'Unframed',
    },
    sofaLabel: 'True-to-scale wall preview above a standard sofa',
    preset: (sz: PaperSize, dims: string, frame: string, mat: boolean) =>
      `I would like to order a portrait on paper\nSize: ${sz} (${dims})\nFrame preference: ${frame}${mat ? ' (with mat board)' : ''}\n`,
  },
  ru: {
    heading: 'Примерка портрета в раме (A4 / A3 / A2)',
    sub: 'Сравните, как портрет карандашом или в технике stippling на бумаге (не холст) смотрится на стене комнаты над диваном.',
    sizeLabel: 'Размер бумаги',
    frameLabel: 'Стиль рамы',
    matToggle: 'Паспарту (белое поле)',
    pencilFilter: 'Эффект карандаша (ч/б)',
    uploadBtn: 'Поставить своё фото',
    sampleBtn: 'Пример рисунка',
    orderBtn: 'Заказать этот размер',
    frames: {
      black: 'Чёрная матовая',
      gold: 'Золотая',
      wood: 'Деревянная',
      none: 'Без рамы',
    },
    sofaLabel: 'Реальный масштаб на стене над стандартным диваном',
    preset: (sz: PaperSize, dims: string, frame: string, mat: boolean) =>
      `Хочу заказать портрет на бумаге\nРазмер: ${sz} (${dims})\nПредпочтение по раме: ${frame}${mat ? ' (с паспарту)' : ''}\n`,
  },
} as const;

const FRAME_CLASSES: Record<FrameStyle, string> = {
  black: 'border-[8px] border-[#111216] shadow-[0_18px_36px_-10px_rgba(0,0,0,0.6)]',
  gold: 'border-[8px] border-[#c8963e] shadow-[0_18px_36px_-10px_rgba(0,0,0,0.55),inset_0_0_0_1px_rgba(255,240,194,0.6)]',
  wood: 'border-[8px] border-[#8c6441] shadow-[0_18px_36px_-10px_rgba(0,0,0,0.55)]',
  none: 'border border-black/15 shadow-[0_12px_24px_-8px_rgba(0,0,0,0.38)]',
};

export const PortraitFramePreview: React.FC<PortraitFramePreviewProps> = ({
  lang,
  onOrderFramed,
}) => {
  const t = COPY[lang];
  const fileRef = useRef<HTMLInputElement>(null);

  const [size, setSize] = useState<PaperSize>('A3');
  const [frame, setFrame] = useState<FrameStyle>('black');
  const [withMat, setWithMat] = useState(true);
  const [sketchFilter, setSketchFilter] = useState(true);
  const [customUrl, setCustomUrl] = useState<string | null>(null);
  const [sampleFailed, setSampleFailed] = useState(false);

  useEffect(() => {
    return () => {
      if (customUrl) URL.revokeObjectURL(customUrl);
    };
  }, [customUrl]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (customUrl) URL.revokeObjectURL(customUrl);
    setCustomUrl(URL.createObjectURL(f));
    e.target.value = '';
  };

  const spec = SIZE_SPECS[size];

  return (
    <section id="frame-preview" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15">
      <div className="mb-10 max-w-2xl">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
          {t.heading}
        </h2>
        <p className="mt-3 text-[15px] text-[#a6b0c3] leading-relaxed">{t.sub}</p>
      </div>

      <div className="luminous-card rounded-2xl border border-[#6fa3e6]/24 bg-[#0d172a]/90 p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-[1.45fr_0.85fr] gap-6 items-center">
        {/* Realistic Room Wall with Sofa Silhouette for True Scale */}
        <div className="space-y-2.5">
          <div
            className="relative w-full aspect-[16/10] rounded-xl overflow-hidden border border-[#6fa3e6]/20 flex flex-col items-center justify-end select-none"
            style={{
              background:
                'radial-gradient(ellipse 75% 65% at 50% 25%, #f4efe6 0%, #e1d9cb 65%, #cbc1af 100%)',
            }}
          >
            {/* Subtle ceiling light cone */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-2/3"
              style={{
                background:
                  'radial-gradient(ellipse 46% 65% at 50% 0%, rgba(255,250,235,0.65), transparent 72%)',
              }}
            />

            {/* Framed Portrait positioned above sofa */}
            <div
              className={`relative z-10 mb-[28%] transition-all duration-300 ease-out ${FRAME_CLASSES[frame]}`}
              style={{
                width: `${spec.widthPct}%`,
                backgroundColor: withMat && frame !== 'none' ? '#faf8f3' : '#f4f1ea',
                padding: withMat && frame !== 'none' ? '9%' : '0',
              }}
            >
              <div className="aspect-[210/297] w-full overflow-hidden bg-[#eae5db] relative">
                {customUrl ? (
                  <img
                    src={customUrl}
                    alt="Framed portrait preview"
                    className="w-full h-full object-cover"
                    style={
                      sketchFilter
                        ? { filter: 'grayscale(1) contrast(1.22) brightness(1.04)' }
                        : undefined
                    }
                  />
                ) : !sampleFailed ? (
                  <img
                    src="images/7.jpg"
                    alt="Stippling portrait sample"
                    onError={() => setSampleFailed(true)}
                    className="w-full h-full object-cover"
                    style={
                      sketchFilter
                        ? { filter: 'grayscale(1) contrast(1.12)' }
                        : undefined
                    }
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-gradient-to-b from-[#f7f4ee] to-[#dfd8ca]">
                    <div className="w-10 h-12 rounded-full border-2 border-[#2a2723]/60 mb-1.5" />
                    <span className="text-[9px] font-semibold tracking-widest text-[#2a2723]/75">
                      {size}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Size tag in wall corner */}
            <span className="arch-keep-light absolute top-3 left-3 z-20 px-2.5 py-1 rounded-md bg-[#0f1c33]/85 text-[#f4f2ed] text-[11px] font-semibold tabular-nums backdrop-blur-sm">
              {size} · {spec.label}
            </span>

            {/* Minimal Architectural Sofa Silhouette (Scale Anchor) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 inset-x-0 flex flex-col items-center"
            >
              <div className="w-[74%] flex items-end justify-center gap-1.5">
                <div className="w-4 h-12 sm:h-16 rounded-t-md bg-[#2a3b57] shadow-lg" />
                <div className="flex-1 h-16 sm:h-22 rounded-t-xl bg-gradient-to-b from-[#34496b] to-[#21304a] shadow-[0_-4px_18px_rgba(0,0,0,0.18)] relative flex items-end justify-center px-2 pb-1.5 gap-2">
                  <div className="flex-1 h-6 sm:h-8 rounded-t-lg bg-[#273854] border-t border-white/10" />
                  <div className="flex-1 h-6 sm:h-8 rounded-t-lg bg-[#273854] border-t border-white/10" />
                  <div className="flex-1 h-6 sm:h-8 rounded-t-lg bg-[#273854] border-t border-white/10" />
                </div>
                <div className="w-4 h-12 sm:h-16 rounded-t-md bg-[#2a3b57] shadow-lg" />
              </div>
              <div className="w-full h-3 sm:h-4 bg-[#8a7d6a]" />
            </div>
          </div>
          <p className="text-xs text-[#a6b0c3]">{t.sofaLabel}</p>
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-5 text-xs">
          <div>
            <span className="block text-[#a6b0c3] mb-2">{t.sizeLabel}</span>
            <div className="grid grid-cols-3 gap-2">
              {(['A4', 'A3', 'A2'] as PaperSize[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={`py-2.5 px-2 rounded-lg border text-center transition-colors ${
                    size === s
                      ? 'border-[#d9a13b] bg-[#d9a13b]/18 text-[#f4f2ed]'
                      : 'border-[#6fa3e6]/22 bg-[#080f1e]/70 text-[#a6b0c3] hover:text-[#f4f2ed]'
                  }`}
                >
                  <span className="block text-sm font-semibold">{s}</span>
                  <span className="block text-[10px] opacity-80 tabular-nums mt-0.5">
                    {SIZE_SPECS[s].label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-[#a6b0c3] mb-2">{t.frameLabel}</span>
            <div className="grid grid-cols-2 gap-2">
              {(['black', 'gold', 'wood', 'none'] as FrameStyle[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFrame(f)}
                  className={`h-9 px-3 rounded-lg border font-medium transition-colors ${
                    frame === f
                      ? 'border-[#d9a13b] bg-[#d9a13b]/18 text-[#f4f2ed]'
                      : 'border-[#6fa3e6]/22 bg-[#080f1e]/70 text-[#a6b0c3] hover:text-[#f4f2ed]'
                  }`}
                >
                  {t.frames[f]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#6fa3e6]/15">
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span className="text-[#c7d0e0]">{t.matToggle}</span>
              <input
                type="checkbox"
                checked={withMat}
                onChange={(e) => setWithMat(e.target.checked)}
                className="w-4 h-4 accent-[#d9a13b]"
              />
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span className="text-[#c7d0e0]">{t.pencilFilter}</span>
              <input
                type="checkbox"
                checked={sketchFilter}
                onChange={(e) => setSketchFilter(e.target.checked)}
                className="w-4 h-4 accent-[#d9a13b]"
              />
            </label>
          </div>

          <div className={`grid gap-2.5 ${customUrl ? 'grid-cols-2' : 'grid-cols-1'}`}>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 min-h-10 py-2 px-3 rounded-lg border border-[#6fa3e6]/35 bg-[#112240]/60 text-[#f4f2ed] font-medium text-center leading-tight hover:border-[#d9a13b]/60 transition-colors"
            >
              <ImagePlus className="w-3.5 h-3.5 shrink-0" />
              <span>{t.uploadBtn}</span>
            </button>
            {customUrl && (
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(customUrl);
                  setCustomUrl(null);
                }}
                className="inline-flex items-center justify-center min-h-10 py-2 px-3 rounded-lg border border-[#6fa3e6]/22 text-[#a6b0c3] hover:text-[#f4f2ed] transition-colors text-center leading-tight"
              >
                {t.sampleBtn}
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              onOrderFramed(
                'portrait',
                t.preset(size, spec.label, t.frames[frame], withMat && frame !== 'none')
              )
            }
            className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#d9a13b] text-[#070b14] font-semibold hover:bg-[#ecc474] transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            {t.orderBtn}
          </button>
        </div>
      </div>
    </section>
  );
};
