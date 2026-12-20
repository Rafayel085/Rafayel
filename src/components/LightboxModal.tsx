import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Send,
  Share2,
  X,
} from 'lucide-react';
import { Lang, PIN_COORDS, UI_TEXT, WorkItem } from '../data/portfolioData';
import { ArtworkImage } from './ArtworkImage';

interface LightboxModalProps {
  work: WorkItem | null;
  lang: Lang;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onShowOnMap: (workId: number) => void;
  onOrderStyle: (work: WorkItem) => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 5;
const STEP_ZOOM = 0.5;

const ZOOM_LABELS = {
  hy: {
    zoomIn: 'Մոտեցնել',
    zoomOut: 'Հեռացնել',
    reset: 'Սկզբնական չափս',
    story: 'Story 9:16',
    storyBusy: 'Ստեղծվում է…',
    orderStyle: 'Պատվիրել այս ոճով',
  },
  en: {
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    reset: 'Reset view',
    story: 'Story 9:16',
    storyBusy: 'Creating…',
    orderStyle: 'Order in This Style',
  },
  ru: {
    zoomIn: 'Приблизить',
    zoomOut: 'Отдалить',
    reset: 'Сбросить масштаб',
    story: 'Story 9:16',
    storyBusy: 'Создание…',
    orderStyle: 'Заказать в этом стиле',
  },
} as const;

interface Point {
  x: number;
  y: number;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function getDistance(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function getMidpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  work,
  lang,
  onClose,
  onPrev,
  onNext,
  onShowOnMap,
  onOrderStyle,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const pointersRef = useRef<Map<number, Point>>(new Map());
  const lastPanRef = useRef<Point | null>(null);
  const lastPinchRef = useRef<{ dist: number; mid: Point } | null>(null);
  const lastTapRef = useRef<{ time: number; pos: Point } | null>(null);

  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState<Point>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [storyBusy, setStoryBusy] = useState(false);

  const scaleRef = useRef(scale);
  const translateRef = useRef(translate);
  scaleRef.current = scale;
  translateRef.current = translate;

  const clampTranslate = useCallback((nextX: number, nextY: number, nextScale: number): Point => {
    if (nextScale <= 1) return { x: 0, y: 0 };
    const el = stageRef.current;
    if (!el) return { x: nextX, y: nextY };
    const rect = el.getBoundingClientRect();
    const maxX = (rect.width * (nextScale - 1)) / 2;
    const maxY = (rect.height * (nextScale - 1)) / 2;
    return {
      x: clamp(nextX, -maxX, maxX),
      y: clamp(nextY, -maxY, maxY),
    };
  }, []);

  const applyZoomAt = useCallback(
    (targetScale: number, clientX?: number, clientY?: number) => {
      const clampedScale = clamp(targetScale, MIN_SCALE, MAX_SCALE);
      const prevScale = scaleRef.current;
      const prevT = translateRef.current;

      if (clampedScale <= 1.01) {
        setScale(1);
        setTranslate({ x: 0, y: 0 });
        return;
      }

      const el = stageRef.current;
      if (el && typeof clientX === 'number' && typeof clientY === 'number') {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = clientX - cx;
        const dy = clientY - cy;
        const ratio = clampedScale / prevScale;
        const nextX = dx - (dx - prevT.x) * ratio;
        const nextY = dy - (dy - prevT.y) * ratio;
        setScale(clampedScale);
        setTranslate(clampTranslate(nextX, nextY, clampedScale));
      } else {
        const ratio = clampedScale / prevScale;
        setScale(clampedScale);
        setTranslate(clampTranslate(prevT.x * ratio, prevT.y * ratio, clampedScale));
      }
    },
    [clampTranslate]
  );

  const resetView = useCallback(() => {
    setScale(1);
    setTranslate({ x: 0, y: 0 });
    pointersRef.current.clear();
    lastPanRef.current = null;
    lastPinchRef.current = null;
    setIsDragging(false);
  }, []);

  // Reset zoom whenever the selected artwork changes
  useEffect(() => {
    resetView();
  }, [work?.id, resetView]);

  // Body scroll lock & keyboard controls
  useEffect(() => {
    if (!work) return;
    document.body.classList.add('no-scroll');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') onPrev();
      else if (e.key === 'ArrowRight') onNext();
      else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        applyZoomAt(scaleRef.current + STEP_ZOOM);
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        applyZoomAt(scaleRef.current - STEP_ZOOM);
      } else if (e.key === '0') {
        e.preventDefault();
        resetView();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('no-scroll');
      window.removeEventListener('keydown', onKey);
    };
  }, [work, onClose, onPrev, onNext, applyZoomAt, resetView]);

  // Wheel zoom anchored to pointer position (non-passive so preventDefault works cleanly)
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !work) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = -e.deltaY;
      const factor = delta > 0 ? 1.18 : 1 / 1.18;
      applyZoomAt(scaleRef.current * factor, e.clientX, e.clientY);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [work, applyZoomAt]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Ignore clicks on zoom toolbar buttons
    if ((e.target as HTMLElement).closest('button')) return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unavailable
    }

    const pt: Point = { x: e.clientX, y: e.clientY };
    pointersRef.current.set(e.pointerId, pt);

    const active = Array.from(pointersRef.current.values()) as Point[];
    if (active.length === 1) {
      // Detect quick double-tap / double-click
      const now = Date.now();
      const last = lastTapRef.current;
      if (
        last &&
        now - last.time < 280 &&
        Math.hypot(pt.x - last.pos.x, pt.y - last.pos.y) < 28
      ) {
        lastTapRef.current = null;
        if (scaleRef.current > 1.05) {
          resetView();
        } else {
          applyZoomAt(2.5, pt.x, pt.y);
        }
        return;
      }
      lastTapRef.current = { time: now, pos: pt };
      lastPanRef.current = pt;
      lastPinchRef.current = null;
      if (scaleRef.current > 1) setIsDragging(true);
    } else if (active.length === 2) {
      lastPinchRef.current = {
        dist: getDistance(active[0], active[1]),
        mid: getMidpoint(active[0], active[1]),
      };
      lastPanRef.current = null;
      setIsDragging(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const active = Array.from(pointersRef.current.values()) as Point[];
    if (active.length === 2 && lastPinchRef.current) {
      const nextDist = getDistance(active[0], active[1]);
      const nextMid = getMidpoint(active[0], active[1]);
      const prevDist = lastPinchRef.current.dist;
      const prevMid = lastPinchRef.current.mid;

      if (prevDist > 0) {
        const prevScale = scaleRef.current;
        const nextScale = clamp(prevScale * (nextDist / prevDist), MIN_SCALE, MAX_SCALE);
        const ratio = nextScale / prevScale;

        const el = stageRef.current;
        if (el) {
          const rect = el.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = nextMid.x - cx;
          const dy = nextMid.y - cy;
          const panX = nextMid.x - prevMid.x;
          const panY = nextMid.y - prevMid.y;

          const rawX = dx - (dx - translateRef.current.x) * ratio + panX;
          const rawY = dy - (dy - translateRef.current.y) * ratio + panY;

          setScale(nextScale);
          setTranslate(clampTranslate(rawX, rawY, nextScale));
        }
      }

      lastPinchRef.current = { dist: nextDist, mid: nextMid };
    } else if (active.length === 1 && lastPanRef.current && scaleRef.current > 1) {
      const pt = active[0];
      const dx = pt.x - lastPanRef.current.x;
      const dy = pt.y - lastPanRef.current.y;
      lastPanRef.current = pt;

      const next = clampTranslate(
        translateRef.current.x + dx,
        translateRef.current.y + dy,
        scaleRef.current
      );
      setTranslate(next);
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    const active = Array.from(pointersRef.current.values()) as Point[];

    if (active.length === 1) {
      lastPanRef.current = active[0];
      lastPinchRef.current = null;
      setIsDragging(scaleRef.current > 1);
    } else {
      lastPanRef.current = null;
      lastPinchRef.current = null;
      setIsDragging(false);
    }
  };

  const handleDownloadStory = async () => {
    if (!work || storyBusy) return;
    const d = work[lang];
    setStoryBusy(true);
    try {
      const w = 1080;
      const h = 1920;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Royal lapis-blue & antique gold vertical 9:16 backdrop
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.25, 80, w * 0.5, h * 0.5, h * 0.85);
      bg.addColorStop(0, '#183466');
      bg.addColorStop(0.5, '#091326');
      bg.addColorStop(1, '#050810');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle golden bottom ambient halo
      const halo = ctx.createRadialGradient(w * 0.5, h * 0.82, 40, w * 0.5, h * 0.82, 520);
      halo.addColorStop(0, 'rgba(229, 169, 60, 0.22)');
      halo.addColorStop(1, 'rgba(229, 169, 60, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);

      // Double museum border
      const bGrad = ctx.createLinearGradient(0, 0, w, h);
      bGrad.addColorStop(0, '#f3d88e');
      bGrad.addColorStop(0.5, '#d9a13b');
      bGrad.addColorStop(1, '#6fa3e6');
      ctx.strokeStyle = bGrad;
      ctx.lineWidth = 4;
      ctx.strokeRect(46, 46, w - 92, h - 92);
      ctx.strokeStyle = 'rgba(236,196,116,0.32)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(64, 64, w - 128, h - 128);

      // Header brand
      ctx.textAlign = 'center';
      ctx.fillStyle = '#84b4f2';
      ctx.font = '600 22px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif';
      ctx.fillText('KAJARAN · ARMENIA', w / 2, 172);
      ctx.fillStyle = '#f6e0a9';
      ctx.font = '700 54px "Cinzel Decorative", "Cinzel", Georgia, serif';
      ctx.fillText('RAFAYEL ATAYAN', w / 2, 248);

      // Load artwork image with safe fallback
      const boxX = 96;
      const boxY = 330;
      const boxW = w - 192;
      const boxH = 980;
      ctx.fillStyle = '#070e1c';
      ctx.fillRect(boxX, boxY, boxW, boxH);

      let loaded: HTMLImageElement | null = null;
      try {
        loaded = await new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error('load_error'));
          img.src = work.img;
        });
      } catch {
        loaded = null;
      }

      if (loaded) {
        const aspect = loaded.width / loaded.height;
        const boxAspect = boxW / boxH;
        let dw = boxW;
        let dh = boxH;
        if (aspect > boxAspect) {
          dh = boxW / aspect;
        } else {
          dw = boxH * aspect;
        }
        const dx = boxX + (boxW - dw) / 2;
        const dy = boxY + (boxH - dh) / 2;
        ctx.drawImage(loaded, dx, dy, dw, dh);
      } else {
        ctx.fillStyle = '#ecc474';
        ctx.font = '600 40px "Noto Sans Armenian", "Cinzel", serif';
        ctx.fillText(d.shortLabel, w / 2, boxY + boxH / 2, boxW - 60);
      }

      ctx.strokeStyle = 'rgba(236,196,116,0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      // Title, location & footer
      ctx.fillStyle = '#ecc474';
      ctx.font = '600 24px "Noto Sans Armenian", "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${d.metaLeft} · ${d.metaRight}`, w / 2, 1405, w - 180);

      ctx.fillStyle = '#f4f2ed';
      ctx.font = '700 46px "Noto Sans Armenian", "Cinzel", serif';
      ctx.fillText(d.title, w / 2, 1485, w - 180);

      ctx.fillStyle = '#a6b0c3';
      ctx.font = '500 26px "Noto Sans Armenian", "Plus Jakarta Sans", sans-serif';
      ctx.fillText(d.specs.join(' · '), w / 2, 1552, w - 180);

      const lineGrad = ctx.createLinearGradient(w * 0.25, 0, w * 0.75, 0);
      lineGrad.addColorStop(0, 'rgba(217,161,59,0)');
      lineGrad.addColorStop(0.5, 'rgba(236,196,116,0.8)');
      lineGrad.addColorStop(1, 'rgba(217,161,59,0)');
      ctx.fillStyle = lineGrad;
      ctx.fillRect(w * 0.25, 1648, w * 0.5, 2);

      ctx.fillStyle = '#84b4f2';
      ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('atayanart.com', w / 2, 1735);

      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = `story-rafayel-atayan-${work.id}.png`;
      link.click();
    } finally {
      setStoryBusy(false);
    }
  };

  if (!work) return null;
  const t = UI_TEXT[lang];
  const zt = ZOOM_LABELS[lang];
  const d = work[lang];
  const isZoomed = scale > 1.01;
  const zoomPct = `${Math.round(scale * 100)}%`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={d.title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[92dvh] flex flex-col overflow-hidden rounded-2xl border border-[#6fa3e6]/25 bg-[#0d172a] shadow-2xl"
      >
        {/* Pinned modal top bar so Close button never scrolls out of reach */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-2.5 border-b border-[#6fa3e6]/16 bg-[#0d172a]">
          <p className="text-xs font-medium text-[#ecc474] truncate">{d.title}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 shrink-0 rounded-full border border-[#6fa3e6]/25 text-[#f4f2ed] flex items-center justify-center hover:border-[#d9a13b] hover:text-[#ecc474] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 min-h-0">
          {/* Interactive Pinch-to-Zoom & Pan Viewport */}
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUpOrCancel}
            onPointerCancel={handlePointerUpOrCancel}
            className={`relative aspect-[16/10] w-full bg-[#09090b] overflow-hidden select-none touch-none arch-keep-light ${
              isZoomed ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
            }`}
          >
            <div
              className="w-full h-full will-change-transform"
              style={{
                transform: `translate3d(${translate.x}px, ${translate.y}px, 0) scale(${scale})`,
                transition: isDragging ? 'none' : 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
                transformOrigin: 'center center',
              }}
            >
              <ArtworkImage
                src={work.img}
                alt={d.title}
                label={d.shortLabel}
                sublabel={d.metaRight}
                className="w-full h-full object-contain pointer-events-none"
                variant={work.category === 'drawing' ? 'drawing' : 'mural'}
              />
            </div>

            {/* Minimal Zoom Controls */}
            <div className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-0.5 p-1 rounded-lg bg-[#0b0b0d]/85 backdrop-blur-sm border border-white/[0.14]">
            <button
              type="button"
              aria-label={zt.zoomOut}
              disabled={scale <= MIN_SCALE}
              onClick={() => applyZoomAt(scale - STEP_ZOOM)}
              className="w-8 h-8 rounded-md flex items-center justify-center text-[#f3f1ec] hover:bg-white/[0.08] disabled:opacity-35 disabled:hover:bg-transparent transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            <span className="min-w-[46px] text-center text-xs font-medium text-[#e9bf6c] tabular-nums px-1">
              {zoomPct}
            </span>

            <button
              type="button"
              aria-label={zt.zoomIn}
              disabled={scale >= MAX_SCALE}
              onClick={() => applyZoomAt(scale + STEP_ZOOM)}
              className="w-8 h-8 rounded-md flex items-center justify-center text-[#f3f1ec] hover:bg-white/[0.08] disabled:opacity-35 disabled:hover:bg-transparent transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>

            {isZoomed && (
              <>
                <span className="w-px h-4 bg-white/[0.14] mx-0.5" aria-hidden="true" />
                <button
                  type="button"
                  aria-label={zt.reset}
                  onClick={resetView}
                  className="w-8 h-8 rounded-md flex items-center justify-center text-[#d9a13b] hover:bg-white/[0.08] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-4">
          <p className="text-xs text-[#ecc474]">
            {d.metaLeft}
            <span className="mx-2 text-[#6fa3e6]/45">·</span>
            <span className="text-[#7fb0f0]">{d.metaRight}</span>
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#f4f2ed] leading-snug">
            {d.title}
          </h3>
          <p className="text-xs text-[#a6b0c3]">{d.specs.join(' · ')}</p>

          <div className="space-y-3 pt-1 text-[15px] text-[#d6dce8] leading-relaxed">
            {d.story.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-5 mt-2 border-t border-[#6fa3e6]/16">
            <div className="flex items-center justify-between sm:justify-start gap-2">
              <button
                type="button"
                onClick={onPrev}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#6fa3e6]/25 text-xs font-medium text-[#f4f2ed] hover:border-[#d9a13b]/60 transition-colors whitespace-nowrap"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                {t.lbPrev}
              </button>
              <button
                type="button"
                onClick={onNext}
                className="sm:hidden inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#6fa3e6]/25 text-xs font-medium text-[#f4f2ed] hover:border-[#d9a13b]/60 transition-colors whitespace-nowrap"
              >
                {t.lbNext}
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {PIN_COORDS[work.id] && (
                <button
                  type="button"
                  onClick={() => onShowOnMap(work.id)}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#d9a13b] text-[#070b14] text-xs font-semibold hover:bg-[#ecc474] transition-colors whitespace-nowrap"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  {t.lbMap}
                </button>
              )}

              <button
                type="button"
                disabled={storyBusy}
                onClick={handleDownloadStory}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#6fa3e6]/40 bg-[#080f1e] text-xs font-medium text-[#f4f2ed] hover:border-[#d9a13b]/65 disabled:opacity-55 transition-colors whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5 text-[#ecc474]" />
                {storyBusy ? zt.storyBusy : zt.story}
              </button>

              <button
                type="button"
                onClick={() => onOrderStyle(work)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#d9a13b] text-[#fff8eb] text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                {zt.orderStyle}
              </button>
            </div>

            <button
              type="button"
              onClick={onNext}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#6fa3e6]/25 text-xs font-medium text-[#f4f2ed] hover:border-[#d9a13b]/60 transition-colors whitespace-nowrap"
            >
              {t.lbNext}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};
