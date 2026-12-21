import React, { useEffect, useRef, useState } from 'react';
import { Download, ImagePlus, Maximize2, Minimize2, RotateCcw, Send, Share2, Upload } from 'lucide-react';
import { Lang, WORKS } from '../data/portfolioData';
import { BrandMark } from './BrandMark';

interface WallMockupStudioProps {
  lang: Lang;
  externalWork?: { id: number; nonce: number } | null;
  onAttachMockup: (dataUrl: string, note: string) => void;
}

const OUTDOOR_CONCRETE_WALL = '/src/assets/images/outdoor_concrete_wall_clean_1797771459049.jpg';

const MOCKUP_UI = {
  hy: {
    heading: 'Պատի նախադիտում',
    sub: 'Տեղադրեք ցանկացած նկար կամ որմնանկար մեր բետոնե դրսի պատի վրա (կամ վերբեռնեք ձեր սեփական պատի լուսանկարը), կարգավորեք չափսն ու թափանցիկությունը և ուղարկեք պատվերի հետ։',
    uploadWall: 'Վերբեռնել իմ պատը',
    uploadArt: 'Դնել իմ նկարը պատին',
    wallLabel: 'Պատի տեսակը',
    concreteWall: 'Բետոնե պատ',
    defaultWall: 'Ստուդիայի պատ',
    chooseWork: 'Կամ ընտրեք իմ որմնանկարներից',
    size: 'Չափս',
    opacity: 'Թափանցիկություն',
    angle: 'Թեքություն',
    blend: 'Միաձուլում',
    blendNormal: 'Սովորական',
    blendMultiply: 'Պատի հյուսվածքով',
    reset: 'Վերակայել',
    download: 'Ներբեռնել PNG',
    shareBtn: 'Կիսվել նախադիտմամբ',
    attachOrder: 'Կցել պատվերին',
    dragHint: 'Քաշեք նկարը պատի վրա՝ դիրքը փոխելու համար',
    mockupNote: 'Կցված է պատի նախադիտում (Wall Mockup)։',
    sampleTag: 'Որմնանկարի նախադիտում',
    lightLabel: 'Լուսավորություն',
    lightDay: 'Ցերեկ',
    lightSunset: 'Մայրամուտ',
    lightNight: 'Գիշեր',
  },
  en: {
    heading: 'Wall Mockup Preview',
    sub: 'Place any image or mural directly on our realistic outdoor concrete wall (or upload a photo of your own wall), adjust scale and blending, and attach it to your order.',
    uploadWall: 'Upload My Wall',
    uploadArt: 'Upload Your Image',
    wallLabel: 'Wall Scene',
    concreteWall: 'Concrete Wall',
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
    shareBtn: 'Share Preview',
    attachOrder: 'Attach to Order',
    dragHint: 'Drag the image to reposition it on the wall',
    mockupNote: 'Attached a custom wall mockup preview.',
    sampleTag: 'Mural Preview',
    lightLabel: 'Lighting',
    lightDay: 'Day',
    lightSunset: 'Sunset',
    lightNight: 'Night',
  },
  ru: {
    heading: 'Примерка на стену',
    sub: 'Разместите любую свою картинку или мурал прямо на реалистичной уличной бетонной стене (или загрузите фото своей стены), настройте масштаб и наложение и прикрепите к заявке.',
    uploadWall: 'Загрузить мою стену',
    uploadArt: 'Поставить своё фото',
    wallLabel: 'Фон стены',
    concreteWall: 'Бетонная стена',
    defaultWall: 'Студийная стена',
    chooseWork: 'Или выберите мой мурал',
    size: 'Масштаб',
    opacity: 'Прозрачность',
    angle: 'Угол',
    blend: 'Наложение',
    blendNormal: 'Обычный',
    blendMultiply: 'С фактурой стены',
    reset: 'Сбросить',
    download: 'Скачать PNG',
    shareBtn: 'Поделиться превью',
    attachOrder: 'Прикрепить к заявке',
    dragHint: 'Перетаскивайте рисунок, чтобы выбрать место на стене',
    mockupNote: 'Прикреплено превью стены (Wall Mockup).',
    sampleTag: 'Превью мурала',
    lightLabel: 'Освещение',
    lightDay: 'День',
    lightSunset: 'Закат',
    lightNight: 'Ночь',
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

export const WallMockupStudio: React.FC<WallMockupStudioProps> = ({
  lang,
  externalWork,
  onAttachMockup,
}) => {
  const t = MOCKUP_UI[lang];
  const stageRef = useRef<HTMLDivElement>(null);
  const wallInputRef = useRef<HTMLInputElement>(null);
  const artInputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  const [wallPreset, setWallPreset] = useState<'concrete' | 'studio'>('concrete');
  const [wallUrl, setWallUrl] = useState<string | null>(null);
  const [selectedWorkId, setSelectedWorkId] = useState<number>(WORKS[0].id);
  const [customArtUrl, setCustomArtUrl] = useState<string | null>(null);
  const [artLoadFailed, setArtLoadFailed] = useState(false);

  // Artwork transform relative to stage (%) — open seamless concrete wall
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(49);
  const [scale, setScale] = useState(46); // % of stage width
  const [opacity, setOpacity] = useState(94);
  const [angle, setAngle] = useState(0);
  const [blendMode, setBlendMode] = useState<'normal' | 'multiply'>('multiply');
  const [lighting, setLighting] = useState<'day' | 'sunset' | 'night'>('day');
  const [dragging, setDragging] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!externalWork) return;
    if (WORKS.some((w) => w.id === externalWork.id)) {
      setSelectedWorkId(externalWork.id);
      if (customArtUrl) {
        URL.revokeObjectURL(customArtUrl);
        setCustomArtUrl(null);
      }
      setArtLoadFailed(false);
    }
  }, [externalWork]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(document.fullscreenElement === stageRef.current);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = async () => {
    const el = stageRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement === el) {
        await document.exitFullscreen();
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
      }
    } catch {
      // ignore if fullscreen unavailable
    }
  };

  const activeWork = WORKS.find((w) => w.id === selectedWorkId) || WORKS[0];
  const effectiveArtSrc = customArtUrl || activeWork.img;
  const effectiveWallSrc = wallUrl || (wallPreset === 'concrete' ? OUTDOOR_CONCRETE_WALL : null);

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
    setPosY(wallPreset === 'concrete' && !wallUrl ? 49 : 44);
    setScale(46);
    setOpacity(94);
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

    // 1. Draw wall background (uploaded photo, concrete fence wall preset, or studio plaster)
    if (effectiveWallSrc) {
      try {
        const wallImg = await loadImage(effectiveWallSrc);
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

    // 3. Apply lighting mood overlay (Sunset / Night Streetlight)
    if (lighting === 'sunset') {
      const sun = ctx.createLinearGradient(0, 0, outW, outH);
      sun.addColorStop(0, 'rgba(255, 138, 52, 0.34)');
      sun.addColorStop(0.55, 'rgba(232, 108, 48, 0.16)');
      sun.addColorStop(1, 'rgba(54, 24, 68, 0.28)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, outW, outH);
    } else if (lighting === 'night') {
      ctx.fillStyle = 'rgba(7, 15, 36, 0.62)';
      ctx.fillRect(0, 0, outW, outH);
      // Warm overhead streetlamp glow cone
      const lamp = ctx.createRadialGradient(outW * 0.5, outH * 0.08, 12, outW * 0.5, outH * 0.45, outW * 0.48);
      lamp.addColorStop(0, 'rgba(255, 224, 150, 0.42)');
      lamp.addColorStop(0.45, 'rgba(245, 192, 92, 0.16)');
      lamp.addColorStop(1, 'rgba(7, 15, 36, 0)');
      ctx.fillStyle = lamp;
      ctx.fillRect(0, 0, outW, outH);
    }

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

  const handleShareMockup = async () => {
    setExporting(true);
    try {
      const dataUrl = await renderCompositeDataUrl('image/png');
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], 'wall-mockup-atayanart.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        await navigator.share({
          files: [file],
          title: 'AtayanArt Wall Preview',
          text: `${t.mockupNote} https://atayanart.com`,
        });
      } else {
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = 'wall-mockup-atayanart.png';
        link.click();
      }
    } catch {
      // User dismissed share dialog or fallback handled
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
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
          {t.heading}
        </h2>
        <p className="mt-3 text-[15px] text-[#a6b0c3] leading-relaxed">{t.sub}</p>
      </div>

      <div className="luminous-card rounded-2xl border border-[#6fa3e6]/24 bg-[#0d172a]/90 p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-[1.45fr_0.85fr] gap-6 items-start">
        {/* Interactive Wall Stage */}
        <div className="space-y-3">
          <div
            ref={stageRef}
            className="relative w-full aspect-[16/10] rounded-xl overflow-hidden border border-[#6fa3e6]/25 bg-[#b8b0a1] select-none touch-none"
            style={
              effectiveWallSrc
                ? undefined
                : {
                    backgroundImage:
                      'radial-gradient(ellipse 75% 65% at 50% 40%, rgba(255,250,240,0.22), rgba(28,24,18,0.28)), linear-gradient(180deg, #c9c2b4 0%, #b8b0a1 60%, #968d7f 100%)',
                  }
            }
          >
            {effectiveWallSrc ? (
              <img
                src={effectiveWallSrc}
                alt={wallUrl ? 'Uploaded wall' : 'Outdoor concrete wall'}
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

            {/* Live Lighting Mood Overlay (Sunset / Night Streetlight) */}
            {lighting === 'sunset' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(255,138,52,0.34) 0%, rgba(232,108,48,0.16) 55%, rgba(54,24,68,0.28) 100%)',
                }}
              />
            )}
            {lighting === 'night' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
                style={{
                  background:
                    'radial-gradient(ellipse 52% 62% at 50% 8%, rgba(255,224,150,0.4) 0%, rgba(245,192,92,0.12) 45%, rgba(7,15,36,0.68) 100%)',
                }}
              />
            )}
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              title={lang === 'hy' ? (isFullscreen ? 'Փակել լիաէկրանը' : 'Լիաէկրան') : lang === 'ru' ? (isFullscreen ? 'Выйти' : 'На весь экран') : isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              className="arch-keep-light absolute bottom-3 right-3 z-30 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#08101f]/85 border border-[#6fa3e6]/30 text-[#ecc474] hover:border-[#d9a13b] backdrop-blur-sm transition-colors"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#a6b0c3]">
            <span>{t.dragHint}</span>
            <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/20">
              <button
                type="button"
                onClick={() => {
                  if (wallUrl) {
                    URL.revokeObjectURL(wallUrl);
                    setWallUrl(null);
                  }
                  setWallPreset('concrete');
                  setPosX(50);
                  setPosY(49);
                  setScale(46);
                }}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                  !wallUrl && wallPreset === 'concrete'
                    ? 'bg-[#d9a13b] text-[#070b14]'
                    : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
                }`}
              >
                {t.concreteWall}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (wallUrl) {
                    URL.revokeObjectURL(wallUrl);
                    setWallUrl(null);
                  }
                  setWallPreset('studio');
                  setPosX(50);
                  setPosY(44);
                  setScale(46);
                }}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                  !wallUrl && wallPreset === 'studio'
                    ? 'bg-[#2d62b5] text-[#f4f2ed]'
                    : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
                }`}
              >
                {t.defaultWall}
              </button>
            </div>
          </div>
        </div>

        {/* Controls Panel */}
        <div className="flex flex-col gap-5">
          {/* Upload Buttons — prominently encourage uploading any image onto the concrete wall */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2.5">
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
              className="inline-flex items-center justify-center gap-2 min-h-10 py-2 px-3 rounded-lg bg-[#d9a13b] text-[#070b14] text-xs font-semibold text-center leading-tight hover:bg-[#ecc474] transition-colors shadow-[0_8px_20px_-8px_rgba(217,161,59,0.55)]"
            >
              <ImagePlus className="w-3.5 h-3.5 shrink-0" />
              <span>{t.uploadArt}</span>
            </button>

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
              className="inline-flex items-center justify-center gap-2 min-h-10 py-2 px-3 rounded-lg border border-[#6fa3e6]/35 bg-[#112240]/60 text-xs font-medium text-[#f4f2ed] text-center leading-tight hover:border-[#d9a13b]/60 transition-colors"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>{t.uploadWall}</span>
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

          {/* Lighting Mood Selector (Day / Sunset / Night) */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-[#a6b0c3]">{t.lightLabel}</span>
            <div className="inline-flex p-0.5 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/22">
              {(['day', 'sunset', 'night'] as const).map((mood) => {
                const label =
                  mood === 'day' ? t.lightDay : mood === 'sunset' ? t.lightSunset : t.lightNight;
                return (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => setLighting(mood)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                      lighting === mood
                        ? mood === 'sunset'
                          ? 'bg-[#e07a38]/20 border border-[#e07a38]/45 text-[#ffbe94]'
                          : mood === 'night'
                          ? 'bg-[#2d62b5]/25 border border-[#6fa3e6]/45 text-[#b8d5ff]'
                          : 'bg-[#d9a13b] text-[#070b14]'
                        : 'border border-transparent text-[#a6b0c3] hover:text-[#f4f2ed]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Blend Mode */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-[#a6b0c3]">{t.blend}</span>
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
                disabled={exporting}
                onClick={handleShareMockup}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-[#6fa3e6]/30 text-xs font-medium text-[#ecc474] hover:border-[#d9a13b]/60 transition-colors whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5" />
                {t.shareBtn}
              </button>
            </div>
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
    </section>
  );
};
