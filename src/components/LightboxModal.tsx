import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Frame,
  Heart,
  Link2,
  MapPin,
  MessageSquare,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Send,
  Share2,
  Sparkles,
  Square,
  ThumbsUp,
  Volume2,
  X,
} from 'lucide-react';
import { Lang, PIN_COORDS, UI_TEXT, WorkItem } from '../data/portfolioData';
import { ArtworkImage } from './ArtworkImage';

interface LightboxModalProps {
  work: WorkItem | null;
  lang: Lang;
  isFavorite?: boolean;
  likeCount?: number;
  isLiked?: boolean;
  relatedWorks?: WorkItem[];
  slideshowActive?: boolean;
  onToggleSlideshow?: () => void;
  onSelectWork?: (work: WorkItem) => void;
  onOrderSameSize?: (work: WorkItem) => void;
  onToggleFavorite?: (workId: number) => void;
  onToggleLike?: (workId: number) => void;
  onPreviewOnWall?: (workId: number) => void;
  onPreviewInFrame?: (imgSrc: string) => void;
  onWatchVideo?: () => void;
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
    copyLink: 'Պատճենել հղումը',
    linkCopied: 'Պատճենված է',
    tryWall: 'Փորձել իմ պատին',
    tryFrame: 'Փորձել շրջանակով',
    watchVideo: 'Դիտել տեսանյութը',
    favSave: 'Ընտրյալներ',
    favSaved: 'Պահպանված',
  },
  en: {
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    reset: 'Reset view',
    story: 'Story 9:16',
    storyBusy: 'Creating…',
    orderStyle: 'Order in This Style',
    copyLink: 'Copy Link',
    linkCopied: 'Copied',
    tryWall: 'Try on My Wall',
    tryFrame: 'Preview in Frame',
    watchVideo: 'Watch Video',
    favSave: 'Save',
    favSaved: 'Saved',
  },
  ru: {
    zoomIn: 'Приблизить',
    zoomOut: 'Отдалить',
    reset: 'Сбросить масштаб',
    story: 'Story 9:16',
    storyBusy: 'Создание…',
    orderStyle: 'Заказать в этом стиле',
    copyLink: 'Скопировать ссылку',
    linkCopied: 'Скопировано',
    tryWall: 'На мою стену',
    tryFrame: 'В раме',
    watchVideo: 'Смотреть видео',
    favSave: 'В избранное',
    favSaved: 'Сохранено',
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
  isFavorite = false,
  likeCount = 0,
  isLiked = false,
  relatedWorks = [],
  slideshowActive = false,
  onToggleSlideshow,
  onSelectWork,
  onOrderSameSize,
  onToggleFavorite,
  onToggleLike,
  onPreviewOnWall,
  onPreviewInFrame,
  onWatchVideo,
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
  const [wmBusy, setWmBusy] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<Array<{ id: string; author: string; text: string; date: string }>>([]);
  const [loupeOn, setLoupeOn] = useState(false);
  const [loupePos, setLoupePos] = useState<{ x: number; y: number; px: number; py: number } | null>(null);

  useEffect(() => {
    if (!work) {
      setComments([]);
      return;
    }
    try {
      const saved = JSON.parse(localStorage.getItem(`ra_work_comments_${work.id}`) || '[]');
      setComments(Array.isArray(saved) ? saved : []);
    } catch {
      setComments([]);
    }
    setCommentsOpen(false);
  }, [work?.id]);

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!work || !commentText.trim()) return;
    const entry = {
      id: `${Date.now()}`,
      author: commentAuthor.trim().slice(0, 40) || (lang === 'hy' ? 'Հյուր' : lang === 'ru' ? 'Гость' : 'Guest'),
      text: commentText.trim().slice(0, 320),
      date: new Date().toISOString().slice(0, 10),
    };
    const next = [entry, ...comments].slice(0, 20);
    setComments(next);
    setCommentText('');
    try {
      localStorage.setItem(`ra_work_comments_${work.id}`, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const stopAudioGuide = useCallback(() => {
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // ignore if speechSynthesis unavailable
    }
    setSpeaking(false);
  }, []);

  useEffect(() => {
    stopAudioGuide();
    return () => stopAudioGuide();
  }, [work?.id, stopAudioGuide]);

  const toggleAudioGuide = () => {
    if (!work || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      stopAudioGuide();
      return;
    }
    const d = work[lang];
    const narration = `${d.title}. ${d.metaLeft}. ${d.story.join(' ')}`;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(narration);
      utter.lang = lang === 'hy' ? 'hy-AM' : lang === 'ru' ? 'ru-RU' : 'en-US';
      utter.rate = 0.96;
      utter.onend = () => setSpeaking(false);
      utter.onerror = () => setSpeaking(false);
      setSpeaking(true);
      window.speechSynthesis.speak(utter);
    } catch {
      setSpeaking(false);
    }
  };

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
      ctx.fillText('ARMENIA · WORLDWIDE', w / 2, 172);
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

  const handleDownloadWatermarked = async () => {
    if (!work || wmBusy) return;
    setWmBusy(true);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('load_error'));
        el.src = work.img;
      });
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 1200;
      canvas.height = img.naturalHeight || 900;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Subtle diagonal watermark across center + corner signature
      const fontSize = Math.max(20, Math.round(canvas.width * 0.032));
      ctx.save();
      ctx.globalAlpha = 0.24;
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(-0.35);
      ctx.fillText('© RAFAYEL ATAYAN · atayanart.com', 0, 0);
      ctx.restore();

      ctx.fillStyle = 'rgba(0,0,0,0.52)';
      ctx.fillRect(0, canvas.height - fontSize * 1.9, canvas.width, fontSize * 1.9);
      ctx.fillStyle = '#ecc474';
      ctx.font = `600 ${Math.round(fontSize * 0.72)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'right';
      ctx.fillText('atayanart.com · © Rafayel Atayan', canvas.width - 24, canvas.height - fontSize * 0.65);

      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/jpeg', 0.92);
      link.download = `rafayel-atayan-${work.id}-preview.jpg`;
      link.click();
    } catch {
      // image couldn't be exported
    } finally {
      setWmBusy(false);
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
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-2.5 border-b border-[#6fa3e6]/16 bg-[#0d172a]">
          <p className="text-xs font-medium text-[#ecc474] truncate">{d.title}</p>
          <div className="flex items-center gap-1.5 shrink-0">
            {onToggleSlideshow && (
              <button
                type="button"
                onClick={onToggleSlideshow}
                title={slideshowActive ? 'Pause slideshow' : 'Start slideshow'}
                className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-full border text-xs font-medium transition-colors ${
                  slideshowActive
                    ? 'border-[#d9a13b] bg-[#d9a13b]/20 text-[#ecc474]'
                    : 'border-[#6fa3e6]/25 text-[#d6dce8] hover:border-[#d9a13b]/60'
                }`}
              >
                {slideshowActive ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span className="hidden sm:inline">
                  {lang === 'hy' ? (slideshowActive ? 'Դադար' : 'Սլայդշոու') : slideshowActive ? 'Pause' : 'Slideshow'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setLoupeOn((v) => !v);
                setLoupePos(null);
              }}
              aria-pressed={loupeOn}
              title={lang === 'hy' ? '400% լուպա' : '400% Loupe'}
              className={`hidden sm:inline-flex items-center gap-1 h-8 px-2.5 rounded-full border text-xs font-medium transition-colors ${
                loupeOn
                  ? 'border-[#d9a13b] bg-[#d9a13b]/20 text-[#ecc474]'
                  : 'border-[#6fa3e6]/25 text-[#7fb0f0] hover:border-[#d9a13b]/60'
              }`}
            >
              <Search className="w-3 h-3" />
              <span>400%</span>
            </button>
            <button
              type="button"
              onClick={toggleAudioGuide}
              aria-label={speaking ? 'Stop audio story' : 'Play audio story'}
              aria-pressed={speaking}
              title={
                lang === 'hy'
                  ? speaking
                    ? 'Կանգնեցնել պատմությունը'
                    : 'Լսել աուդիո պատմությունը'
                  : lang === 'ru'
                  ? speaking
                    ? 'Остановить аудио'
                    : 'Слушать историю'
                  : speaking
                  ? 'Stop audio guide'
                  : 'Listen to story'
              }
              className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-full border text-xs font-medium transition-colors ${
                speaking
                  ? 'border-[#d9a13b] bg-[#142749]/95 text-[#ecc474]'
                  : 'border-[#6fa3e6]/25 text-[#7fb0f0] hover:border-[#d9a13b]/60 hover:text-[#ecc474]'
              }`}
            >
              {speaking ? <Square className="w-3 h-3 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {lang === 'hy'
                  ? speaking
                    ? 'Կանգ'
                    : 'Աուդիո'
                  : lang === 'ru'
                  ? speaking
                    ? 'Стоп'
                    : 'Аудио'
                  : speaking
                  ? 'Stop'
                  : 'Audio'}
              </span>
            </button>
            {onToggleLike && (
              <button
                type="button"
                onClick={() => onToggleLike(work.id)}
                aria-pressed={isLiked}
                className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-full border text-xs font-medium transition-colors ${
                  isLiked
                    ? 'border-[#d9a13b] bg-[#d9a13b]/20 text-[#ecc474]'
                    : 'border-[#6fa3e6]/25 text-[#d6dce8] hover:border-[#d9a13b]/60'
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span className="tabular-nums">{likeCount}</span>
              </button>
            )}
            {onToggleFavorite && (
              <button
                type="button"
                onClick={() => onToggleFavorite(work.id)}
                aria-label={isFavorite ? zt.favSaved : zt.favSave}
                aria-pressed={isFavorite}
                className={`inline-flex items-center justify-center w-8 h-8 rounded-full border transition-colors ${
                  isFavorite
                    ? 'border-rose-400/70 bg-rose-500/20 text-rose-300'
                    : 'border-[#6fa3e6]/25 text-[#f4f2ed] hover:border-rose-400/60 hover:text-rose-300'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-8 h-8 shrink-0 rounded-full border border-[#6fa3e6]/25 text-[#f4f2ed] flex items-center justify-center hover:border-[#d9a13b] hover:text-[#ecc474] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto flex-1 min-h-0">
          {/* Interactive Pinch-to-Zoom & Pan Viewport */}
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={(e) => {
              handlePointerMove(e);
              if (loupeOn && stageRef.current) {
                const rect = stageRef.current.getBoundingClientRect();
                const x = clamp(e.clientX - rect.left, 0, rect.width);
                const y = clamp(e.clientY - rect.top, 0, rect.height);
                setLoupePos({
                  x,
                  y,
                  px: (x / rect.width) * 100,
                  py: (y / rect.height) * 100,
                });
              }
            }}
            onPointerLeave={() => setLoupePos(null)}
            onPointerUp={handlePointerUpOrCancel}
            onPointerCancel={handlePointerUpOrCancel}
            className={`relative aspect-[16/10] w-full bg-[#09090b] overflow-hidden select-none touch-none arch-keep-light ${
              loupeOn ? 'cursor-crosshair' : isZoomed ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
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

            {loupeOn && loupePos && (
              <div
                aria-hidden="true"
                className="hidden sm:block pointer-events-none absolute w-40 h-40 rounded-full border-2 border-[#ecc474] shadow-[0_10px_30px_rgba(0,0,0,0.75)] z-30"
                style={{
                  left: Math.max(8, Math.min((stageRef.current?.clientWidth || 600) - 168, loupePos.x - 80)),
                  top: Math.max(8, Math.min((stageRef.current?.clientHeight || 400) - 168, loupePos.y - 80)),
                  backgroundImage: `url("${work.img}")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '400% 400%',
                  backgroundPosition: `${loupePos.px}% ${loupePos.py}%`,
                }}
              />
            )}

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
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#d9a13b] text-[#070b14] text-xs font-semibold hover:bg-[#ecc474] transition-colors whitespace-nowrap"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  {t.lbMap}
                </button>
              )}

              {work.category === 'mural' && onPreviewOnWall && (
                <button
                  type="button"
                  onClick={() => onPreviewOnWall(work.id)}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#6fa3e6]/40 bg-[#080f1e] text-xs font-medium text-[#7fb0f0] hover:border-[#d9a13b]/65 hover:text-[#ecc474] transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {zt.tryWall}
                </button>
              )}

              {work.category === 'drawing' && onPreviewInFrame && (
                <button
                  type="button"
                  onClick={() => onPreviewInFrame(work.img)}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#6fa3e6]/40 bg-[#080f1e] text-xs font-medium text-[#7fb0f0] hover:border-[#d9a13b]/65 hover:text-[#ecc474] transition-colors whitespace-nowrap"
                >
                  <Frame className="w-3.5 h-3.5" />
                  {zt.tryFrame}
                </button>
              )}

              {work.id === 2 && onWatchVideo && (
                <button
                  type="button"
                  onClick={onWatchVideo}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#ecc474]/55 bg-[#080f1e] text-xs font-medium text-[#ecc474] hover:border-[#ecc474] transition-colors whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" />
                  {zt.watchVideo}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  const url = `${window.location.origin}${window.location.pathname}#work-${work.id}`;
                  navigator.clipboard?.writeText(url).catch(() => {});
                  setLinkCopied(true);
                  setTimeout(() => setLinkCopied(false), 1800);
                }}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#6fa3e6]/30 bg-[#080f1e] text-xs font-medium text-[#d6dce8] hover:border-[#d9a13b]/60 transition-colors whitespace-nowrap"
              >
                {linkCopied ? <Check className="w-3.5 h-3.5 text-[#34d399]" /> : <Link2 className="w-3.5 h-3.5 text-[#7fb0f0]" />}
                {linkCopied ? zt.linkCopied : zt.copyLink}
              </button>

              <button
                type="button"
                disabled={storyBusy}
                onClick={handleDownloadStory}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#6fa3e6]/40 bg-[#080f1e] text-xs font-medium text-[#f4f2ed] hover:border-[#d9a13b]/65 disabled:opacity-55 transition-colors whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5 text-[#ecc474]" />
                {storyBusy ? zt.storyBusy : zt.story}
              </button>

              <button
                type="button"
                disabled={wmBusy}
                onClick={handleDownloadWatermarked}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#6fa3e6]/30 bg-[#080f1e] text-xs font-medium text-[#d6dce8] hover:border-[#d9a13b]/60 disabled:opacity-55 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-[#7fb0f0]" />
                {lang === 'hy' ? 'Ջրանիշով' : lang === 'ru' ? 'С водяным знаком' : 'Watermarked'}
              </button>

              <button
                type="button"
                onClick={() => setCommentsOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                  commentsOpen
                    ? 'border-[#d9a13b] bg-[#d9a13b]/15 text-[#ecc474]'
                    : 'border-[#6fa3e6]/30 bg-[#080f1e] text-[#d6dce8] hover:border-[#d9a13b]/60'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#ecc474]" />
                <span>{lang === 'hy' ? 'Մեկնաբան.' : lang === 'ru' ? 'Отзывы' : 'Comments'} ({comments.length})</span>
              </button>

              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(
                  `${window.location.origin}/work/${work.en.shortLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
                )}&text=${encodeURIComponent(`${d.title} — Rafayel Atayan`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 h-9 px-3 rounded-lg border border-[#6fa3e6]/30 bg-[#080f1e] text-xs font-medium text-[#7fb0f0] hover:border-[#d9a13b]/60 whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                Telegram
              </a>

              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                  `${d.title} — ${window.location.origin}/#work-${work.id}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 h-9 px-3 rounded-lg border border-emerald-400/35 bg-[#080f1e] text-xs font-medium text-emerald-300 hover:border-emerald-300 whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5" />
                WhatsApp
              </a>

              {onOrderSameSize && (
                <button
                  type="button"
                  onClick={() => onOrderSameSize(work)}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#ecc474]/40 bg-[#080f1e] text-xs font-medium text-[#ecc474] hover:border-[#ecc474] whitespace-nowrap"
                >
                  {lang === 'hy' ? 'Նույն չափսով' : lang === 'ru' ? 'Такой же размер' : 'Same Size'}
                </button>
              )}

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

          {commentsOpen && (
            <div className="pt-4 mt-3 border-t border-[#6fa3e6]/16 space-y-3">
              <form onSubmit={handleAddComment} className="flex flex-col sm:flex-row gap-2">
                <input
                  value={commentAuthor}
                  onChange={(e) => setCommentAuthor(e.target.value)}
                  placeholder={lang === 'hy' ? 'Անուն (ոչ պարտադիր)' : lang === 'ru' ? 'Имя (необяз.)' : 'Name (optional)'}
                  className="sm:w-40 h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]"
                />
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={lang === 'hy' ? 'Գրեք կարճ մեկնաբանություն․․․' : lang === 'ru' ? 'Короткий комментарий…' : 'Leave a note about this work…'}
                  className="flex-1 h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]"
                  required
                />
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg bg-[#d9a13b] text-[#070b14] text-xs font-semibold whitespace-nowrap"
                >
                  {lang === 'hy' ? 'Ավելացնել' : lang === 'ru' ? 'Добавить' : 'Post'}
                </button>
              </form>
              {comments.length === 0 ? (
                <p className="text-xs text-[#8f9cb5]">
                  {lang === 'hy'
                    ? 'Առայժմ մեկնաբանություններ չկան։ Պահվում է այս սարքում։'
                    : lang === 'ru'
                    ? 'Пока нет комментариев. Сохраняется локально на устройстве.'
                    : 'No comments yet. Saved locally in your browser.'}
                </p>
              ) : (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {comments.map((c) => (
                    <div key={c.id} className="rounded-lg border border-[#6fa3e6]/16 bg-[#080f1e]/80 px-3 py-2 text-xs">
                      <div className="flex items-center justify-between gap-2 text-[#ecc474] font-medium">
                        <span>{c.author}</span>
                        <span className="text-[#8f9cb5] font-normal tabular-nums">{c.date}</span>
                      </div>
                      <p className="mt-1 text-[#d6dce8] leading-relaxed">{c.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {relatedWorks.length > 0 && onSelectWork && (
            <div className="pt-5 mt-4 border-t border-[#6fa3e6]/16 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#ecc474]">
                {lang === 'hy' ? 'Նման աշխատանքներ' : lang === 'ru' ? 'Похожие работы' : 'Similar Works'}
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {relatedWorks.slice(0, 3).map((rw) => (
                  <button
                    key={rw.id}
                    type="button"
                    onClick={() => onSelectWork(rw)}
                    className="group text-left rounded-xl overflow-hidden border border-[#6fa3e6]/20 bg-[#080f1e] hover:border-[#d9a13b]/65 transition-colors"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      <ArtworkImage
                        src={rw.img}
                        alt={rw[lang].shortLabel}
                        label={rw[lang].shortLabel}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        variant={rw.category === 'drawing' ? 'drawing' : 'mural'}
                      />
                    </div>
                    <p className="px-2 py-1.5 text-[11px] font-medium text-[#d6dce8] truncate">
                      {rw[lang].shortLabel}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );
};
