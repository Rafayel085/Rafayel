import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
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
}

const MIN_SCALE = 1;
const MAX_SCALE = 5;
const STEP_ZOOM = 0.5;

const ZOOM_LABELS = {
  hy: { zoomIn: 'Մոտեցնել', zoomOut: 'Հեռացնել', reset: 'Սկզբնական չափս' },
  en: { zoomIn: 'Zoom in', zoomOut: 'Zoom out', reset: 'Reset view' },
  ru: { zoomIn: 'Приблизить', zoomOut: 'Отдалить', reset: 'Сбросить масштаб' },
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
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const pointersRef = useRef<Map<number, Point>>(new Map());
  const lastPanRef = useRef<Point | null>(null);
  const lastPinchRef = useRef<{ dist: number; mid: Point } | null>(null);
  const lastTapRef = useRef<{ time: number; pos: Point } | null>(null);

  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState<Point>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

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
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl border border-white/[0.12] bg-[#111115] shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 z-30 w-9 h-9 rounded-full bg-[#0b0b0d]/85 backdrop-blur-sm border border-white/20 text-[#f3f1ec] flex items-center justify-center hover:border-[#d9a13b] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Interactive Pinch-to-Zoom & Pan Viewport */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrCancel}
          onPointerCancel={handlePointerUpOrCancel}
          className={`relative aspect-[16/10] w-full bg-[#09090b] overflow-hidden select-none touch-none ${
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

        <div className="p-6 sm:p-8 space-y-4">
          <p className="text-xs text-[#d9a13b]">
            {d.metaLeft}
            <span className="mx-2 text-white/25">·</span>
            {d.metaRight}
          </p>
          <h3 className="font-[var(--font-display)] text-xl sm:text-2xl font-semibold text-[#f3f1ec] leading-snug">
            {d.title}
          </h3>
          <p className="text-xs text-[#a6a29a]">{d.specs.join(' · ')}</p>

          <div className="space-y-3 pt-1 text-[15px] text-[#c7c3ba] leading-relaxed">
            {d.story.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-5 mt-2 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onPrev}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-white/[0.12] text-xs font-medium text-[#f3f1ec] hover:border-[#d9a13b]/50 transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              {t.lbPrev}
            </button>

            {PIN_COORDS[work.id] && (
              <button
                type="button"
                onClick={() => onShowOnMap(work.id)}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#d9a13b] text-[#0b0b0d] text-xs font-medium hover:bg-[#e9bf6c] transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                {t.lbMap}
              </button>
            )}

            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-white/[0.12] text-xs font-medium text-[#f3f1ec] hover:border-[#d9a13b]/50 transition-colors"
            >
              {t.lbNext}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
