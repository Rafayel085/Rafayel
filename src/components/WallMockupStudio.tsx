import React, { useEffect, useRef, useState } from 'react';
import { Download, ImagePlus, RotateCcw, Send, Upload } from 'lucide-react';
import { Lang, WORKS } from '../data/portfolioData';
import { BrandMark } from './BrandMark';

interface WallMockupStudioProps {
  lang: Lang;
  onAttachMockup: (dataUrl: string, note: string) => void;
}

const MOCKUP_UI = {
  hy: {
    heading: 'Պատի նախադիտում',
    sub: 'Վերբեռնեք ձեր պատի լուսանկարը, տեղադրեք որմնանկար կամ սեփական էսքիզ, կարգավորեք չափսն ու թափանցիկությունը և ուղարկեք պատվերի հետ։',
    uploadWall: 'Վերբեռնել պատի լուսանկար',
    uploadArt: 'Վերբեռնել էսքիզ',
    defaultWall: 'Ստուդիայի պատ',
    chooseWork: 'Կամ ընտրեք աշխատանք',
    size: 'Չափս',
    opacity: 'Թափանցիկություն',
    angle: 'Թեքություն',
    blend: 'Միաձուլում',
    blendNormal: 'Սովորական',
    blendMultiply: 'Պատի հյուսվածքով',
    reset: 'Վերակայել',
    download: 'Ներբեռնել PNG',
    attachOrder: 'Կցել պատվերին',
    dragHint: 'Քաշեք էսքիզը պատի վրա՝ դիրքը փոխելու համար',
    mockupNote: 'Կցված է պատի նախադիտում (Wall Mockup)։',
    sampleTag: 'Որմնանկարի նախադիտում',
  },
  en: {
    heading: 'Wall Mockup Preview',
    sub: 'Upload a photo of your wall, place a mural or custom sketch, adjust scale and blending to preview it in place, and attach it directly to your order.',
    uploadWall: 'Upload Wall Photo',
    uploadArt: 'Upload Custom Sketch',
    defaultWall: 'Studio Wall',
    chooseWork: 'Or choose a mural',
    size: 'Scale',
    opacity: 'Opacity',
    angle: 'Angle',
    blend: 'Blend Mode',
    blendNormal: 'Normal',
    blendMultiply: 'Wall Texture',
    reset: 'Reset',
    download: 'Download PNG',
    attachOrder: 'Attach to Order',
    dragHint: 'Drag the artwork to reposition it on the wall',
    mockupNote: 'Attached a custom wall mockup preview.',
    sampleTag: 'Mural Preview',
  },
  ru: {
    heading: 'Примерка на стену',
    sub: 'Загрузите фото своей стены, разместите мурал или свой эскиз, настройте масштаб и наложение, и прикрепите результат прямо к заявке.',
    uploadWall: 'Загрузить фото стены',
    uploadArt: 'Загрузить эскиз',
    defaultWall: 'Студийная стена',
    chooseWork: 'Или выберите работу',
    size: 'Масштаб',
    opacity: 'Прозрачность',
    angle: 'Угол',
    blend: 'Наложение',
    blendNormal: 'Обычный',
    blendMultiply: 'С фактурой стены',
    reset: 'Сбросить',
    download: 'Скачать PNG',
    attachOrder: 'Прикрепить к заявке',
    dragHint: 'Перетаскивайте рисунок, чтобы выбрать место на стене',
    mockupNote: 'Прикреплено превью стены (Wall Mockup).',
    sampleTag: 'Превью мурала',
  },
} as const;

function drawDefaultPlasterWall(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#c9c2b4');
  grad.addColorStop(0.55, '#b8b0a1');
  grad.addColorStop(1, '#9c9385');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Architectural wall shadow vignette
  const vignette = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.12, w * 0.5, h * 0.5, w * 0.72);
  vignette.addColorStop(0, 'rgba(255,250,240,0.22)');
  vignette.addColorStop(1, 'rgba(28,24,18,0.28)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);

  // Subtle exterior plaster seams
  ctx.strokeStyle = 'rgba(65, 58, 48, 0.12)';
  ctx.lineWidth = 1.5;
  for (let x = w / 4; x < w; x += w / 4) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h * 0.86);
    ctx.stroke();
  }

  // Subtle ground/plinth line
  ctx.fillStyle = 'rgba(54, 48, 40, 0.25)';
  ctx.fillRect(0, h * 0.86, w, h * 0.14);
}

function drawFallbackArtwork(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  title: string,
  sub: string
) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#2a2319');
  grad.addColorStop(0.55, '#191716');
  grad.addColorStop(1, '#101012');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(217,161,59,0.75)';
  ctx.lineWidth = Math.max(2, w * 0.008);
  ctx.strokeRect(w * 0.04, h * 0.05, w * 0.92, h * 0.9);

  // Warm ochre accent arc
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.44, 0, w * 0.5, h * 0.44, w * 0.42);
  glow.addColorStop(0, 'rgba(217,161,59,0.38)');
  glow.addColorStop(1, 'rgba(217,161,59,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#f3f1ec';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${Math.max(14, Math.round(w * 0.075))}px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif`;
  ctx.fillText(title, w / 2, h * 0.47, w * 0.8);

  ctx.fillStyle = '#d9a13b';
  ctx.font = `500 ${Math.max(11, Math.round(w * 0.045))}px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif`;
  ctx.fillText(sub, w / 2, h * 0.6, w * 0.8);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image_load_failed'));
    img.src = src;
  });
}

export const WallMockupStudio: React.FC<WallMockupStudioProps> = ({ lang, onAttachMockup }) => {
  const t = MOCKUP_UI[lang];
  const stageRef = useRef<HTMLDivElement>(null);
  const wallInputRef = useRef<HTMLInputElement>(null);
  const artInputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  const [wallUrl, setWallUrl] = useState<string | null>(null);
  const [selectedWorkId, setSelectedWorkId] = useState<number>(WORKS[0].id);
  const [customArtUrl, setCustomArtUrl] = useState<string | null>(null);
  const [artLoadFailed, setArtLoadFailed] = useState(false);

  // Artwork transform relative to stage (%)
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(44);
  const [scale, setScale] = useState(48); // % of stage width
  const [opacity, setOpacity] = useState(92);
  const [angle, setAngle] = useState(0);
  const [blendMode, setBlendMode] = useState<'normal' | 'multiply'>('multiply');
  const [dragging, setDragging] = useState(false);
  const [exporting, setExporting] = useState(false);

  const activeWork = WORKS.find((w) => w.id === selectedWorkId) || WORKS[0];
  const effectiveArtSrc = customArtUrl || activeWork.img;

  // Cleanup object URLs on change/unmount
  useEffect(() => {
    return () => {
      if (wallUrl) URL.revokeObjectURL(wallUrl);
    };
  }, [wallUrl]);

  useEffect(() => {
    return () => {
      if (customArtUrl) URL.revokeObjectURL(customArtUrl);
    };
  }, [customArtUrl]);

  useEffect(() => {
    setArtLoadFailed(false);
  }, [effectiveArtSrc]);

  const handleWallUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (wallUrl) URL.revokeObjectURL(wallUrl);
    setWallUrl(URL.createObjectURL(file));
    e.target.value = '';
  };

  const handleArtUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (customArtUrl) URL.revokeObjectURL(customArtUrl);
    setCustomArtUrl(URL.createObjectURL(file));
    e.target.value = '';
  };

  const handleReset = () => {
    setPosX(50);
    setPosY(44);
    setScale(48);
    setOpacity(92);
    setAngle(0);
    setBlendMode('multiply');
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (!stage) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: posX, origY: posY };
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dxPct = ((e.clientX - dragRef.current.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - dragRef.current.startY) / rect.height) * 100;
    setPosX(Math.max(5, Math.min(95, dragRef.current.origX + dxPct)));
    setPosY(Math.max(5, Math.min(95, dragRef.current.origY + dyPct)));
  };

  const handlePointerEnd = () => {
    dragRef.current = null;
    setDragging(false);
  };

  const renderCompositeDataUrl = async (format: 'image/png' | 'image/jpeg'): Promise<string> => {
    const outW = 1280;
    const outH = 800;
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas_unavailable');

    // 1. Draw wall background
    if (wallUrl) {
      try {
        const wallImg = await loadImage(wallUrl);
        const imgAspect = wallImg.width / wallImg.height;
        const canvasAspect = outW / outH;
        let dw = outW;
        let dh = outH;
        let dx = 0;
        let dy = 0;
        if (imgAspect > canvasAspect) {
          dw = outH * imgAspect;
          dx = (outW - dw) / 2;
        } else {
          dh = outW / imgAspect;
          dy = (outH - dh) / 2;
        }
        ctx.drawImage(wallImg, dx, dy, dw, dh);
      } catch {
        drawDefaultPlasterWall(ctx, outW, outH);
      }
    } else {
      drawDefaultPlasterWall(ctx, outW, outH);
    }

    // 2. Draw artwork with position, scale, rotation, opacity & blend mode
    const artW = (scale / 100) * outW;
    let artH = artW * 0.72;
    let loadedArt: HTMLImageElement | null = null;
    try {
      loadedArt = await loadImage(effectiveArtSrc);
      artH = artW * (loadedArt.height / loadedArt.width);
    } catch {
      loadedArt = null;
    }

    ctx.save();
    ctx.translate((posX / 100) * outW, (posY / 100) * outH);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.globalAlpha = opacity / 100;
    ctx.globalCompositeOperation = blendMode === 'multiply' ? 'multiply' : 'source-over';

    if (loadedArt) {
      ctx.drawImage(loadedArt, -artW / 2, -artH / 2, artW, artH);
    } else {
      ctx.translate(-artW / 2, -artH / 2);
      drawFallbackArtwork(ctx, artW, artH, activeWork[lang].shortLabel, t.sampleTag);
    }
    ctx.restore();

    return format === 'image/jpeg' ? canvas.toDataURL('image/jpeg', 0.84) : canvas.toDataURL('image/png');
  };

  const handleDownload = async () => {
    setExporting(true);
    try {
      const dataUrl = await renderCompositeDataUrl('image/png');
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = 'wall-mockup-rafayel-atayan.png';
      link.click();
    } finally {
      setExporting(false);
    }
  };

  const handleAttachToOrder = async () => {
    setExporting(true);
    try {
      const dataUrl = await renderCompositeDataUrl('image/jpeg');
      const artName = customArtUrl ? t.uploadArt : activeWork[lang].shortLabel;
      onAttachMockup(
        dataUrl,
        `${t.mockupNote} ${artName} (${scale}%, ${blendMode === 'multiply' ? t.blendMultiply : t.blendNormal}) — `
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <section id="mockup" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15">
      <div className="mb-10 max-w-2xl">
        <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
          {t.heading}
        </h2>
        <p className="mt-3 text-[15px] text-[#a6b0c3] leading-relaxed">{t.sub}</p>
      </div>

      <div className="rounded-2xl border border-[#6fa3e6]/22 bg-[#0d172a]/90 p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-[1.45fr_0.85fr] gap-6 items-start shadow-[0_20px_50px_-25px_rgba(0,0,0,0.75)]">
        {/* Interactive Wall Stage */}
        <div className="space-y-3">
          <div
            ref={stageRef}
            className="relative w-full aspect-[16/10] rounded-xl overflow-hidden border border-white/[0.12] bg-[#b8b0a1] select-none touch-none"
            style={
              wallUrl
                ? undefined
                : {
                    backgroundImage:
                      'radial-gradient(ellipse 75% 65% at 50% 40%, rgba(255,250,240,0.22), rgba(28,24,18,0.28)), linear-gradient(180deg, #c9c2b4 0%, #b8b0a1 60%, #968d7f 100%)',
                  }
            }
          >
            {wallUrl ? (
              <img
                src={wallUrl}
                alt="Uploaded wall"
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              />
            ) : (
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, rgba(65,58,48,0.12) 0px, rgba(65,58,48,0.12) 1px, transparent 1px, transparent 25%), linear-gradient(to bottom, transparent 86%, rgba(54,48,40,0.28) 86%)',
                }}
              />
            )}

            {/* Draggable Mural Overlay */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              style={{
                left: `${posX}%`,
                top: `${posY}%`,
                width: `${scale}%`,
                opacity: opacity / 100,
                transform: `translate(-50%, -50%) rotate(${angle}deg)`,
                mixBlendMode: blendMode,
              }}
              className={`absolute z-10 ${dragging ? 'cursor-grabbing' : 'cursor-grab'} border border-dashed border-transparent hover:border-[#d9a13b]/80 transition-[border-color]`}
            >
              {!artLoadFailed ? (
                <img
                  src={effectiveArtSrc}
                  alt={activeWork[lang].shortLabel}
                  draggable={false}
                  onError={() => setArtLoadFailed(true)}
                  className="w-full h-auto block pointer-events-none"
                />
              ) : (
                <div className="aspect-[4/3] w-full flex flex-col items-center justify-center text-center p-4 bg-gradient-to-br from-[#2a2319] via-[#191716] to-[#101012] border border-[#d9a13b]/70">
                  <BrandMark className="w-8 h-8 mb-2 opacity-85" />
                  <span className="text-xs sm:text-sm font-semibold text-[#f3f1ec] leading-tight">
                    {activeWork[lang].shortLabel}
                  </span>
                  <span className="text-[10px] text-[#d9a13b] mt-1">{t.sampleTag}</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#858179]">
            <span>{t.dragHint}</span>
            {wallUrl && (
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(wallUrl);
                  setWallUrl(null);
                }}
                className="text-[#d9a13b] hover:text-[#e9bf6c]"
              >
                {t.defaultWall}
              </button>
            )}
          </div>
        </div>

        {/* Controls Panel */}
        <div className="flex flex-col gap-5">
          {/* Upload Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2.5">
            <input
              ref={wallInputRef}
              type="file"
              accept="image/*"
              onChange={handleWallUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => wallInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 h-10 px-3.5 rounded-lg bg-[#d9a13b] text-[#0b0b0d] text-xs font-semibold hover:bg-[#e9bf6c] transition-colors whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              {t.uploadWall}
            </button>

            <input
              ref={artInputRef}
              type="file"
              accept="image/*"
              onChange={handleArtUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => artInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 h-10 px-3.5 rounded-lg border border-white/[0.14] text-xs font-medium text-[#f3f1ec] hover:border-[#d9a13b]/55 transition-colors whitespace-nowrap"
            >
              <ImagePlus className="w-3.5 h-3.5 shrink-0" />
              {t.uploadArt}
            </button>
          </div>

          {/* Mural Selector */}
          <div>
            <p className="text-xs text-[#858179] mb-2">{t.chooseWork}</p>
            <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pr-1">
              {WORKS.filter((w) => w.category === 'mural').map((w) => {
                const active = !customArtUrl && w.id === selectedWorkId;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      if (customArtUrl) {
                        URL.revokeObjectURL(customArtUrl);
                        setCustomArtUrl(null);
                      }
                      setSelectedWorkId(w.id);
                    }}
                    className={`px-2.5 py-2 rounded-lg text-left text-xs border truncate transition-colors ${
                      active
                        ? 'border-[#d9a13b] bg-[#d9a13b]/15 text-[#f3f1ec]'
                        : 'border-white/[0.08] bg-[#0b0b0d]/60 text-[#a6a29a] hover:text-[#f3f1ec]'
                    }`}
                  >
                    {w[lang].shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-3.5 pt-2 border-t border-white/[0.07] text-xs">
            <label className="flex flex-col gap-1.5">
              <span className="flex justify-between text-[#a6a29a]">
                <span>{t.size}</span>
                <span className="tabular-nums text-[#f3f1ec]">{scale}%</span>
              </span>
              <input
                type="range"
                min={15}
                max={115}
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="accent-[#d9a13b]"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="flex justify-between text-[#a6a29a]">
                <span>{t.opacity}</span>
                <span className="tabular-nums text-[#f3f1ec]">{opacity}%</span>
              </span>
              <input
                type="range"
                min={25}
                max={100}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="accent-[#d9a13b]"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="flex justify-between text-[#a6a29a]">
                <span>{t.angle}</span>
                <span className="tabular-nums text-[#f3f1ec]">{angle}°</span>
              </span>
              <input
                type="range"
                min={-15}
                max={15}
                value={angle}
                onChange={(e) => setAngle(Number(e.target.value))}
                className="accent-[#d9a13b]"
              />
            </label>
          </div>

          {/* Blend Mode */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-[#a6a29a]">{t.blend}</span>
            <div className="inline-flex p-0.5 rounded-lg bg-[#0b0b0d] border border-white/[0.1]">
              <button
                type="button"
                onClick={() => setBlendMode('normal')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  blendMode === 'normal'
                    ? 'bg-white/[0.12] text-[#f3f1ec]'
                    : 'text-[#858179] hover:text-[#f3f1ec]'
                }`}
              >
                {t.blendNormal}
              </button>
              <button
                type="button"
                onClick={() => setBlendMode('multiply')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  blendMode === 'multiply'
                    ? 'bg-[#d9a13b] text-[#0b0b0d]'
                    : 'text-[#858179] hover:text-[#f3f1ec]'
                }`}
              >
                {t.blendMultiply}
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2 pt-3 border-t border-white/[0.07]">
            <button
              type="button"
              disabled={exporting}
              onClick={handleAttachToOrder}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#d9a13b] text-[#0b0b0d] text-xs font-semibold hover:bg-[#e9bf6c] disabled:opacity-60 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              {t.attachOrder}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={exporting}
                onClick={handleDownload}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-white/[0.12] text-xs font-medium text-[#f3f1ec] hover:border-[#d9a13b]/50 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                {t.download}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-white/[0.12] text-xs font-medium text-[#a6a29a] hover:text-[#f3f1ec] hover:border-white/25 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t.reset}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
