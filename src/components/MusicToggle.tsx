import React, { useEffect, useRef, useState } from 'react';
import { Music2, VolumeX } from 'lucide-react';
import { Lang } from '../data/portfolioData';

interface MusicToggleProps {
  lang: Lang;
}

const YT_MUSIC_VIDEO_ID = 'lva-g46rWKg';
const DEFAULT_VOLUME = 38;

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  setVolume: (volume: number) => void;
  unMute: () => void;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          height: string | number;
          width: string | number;
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (ev: { target: YTPlayerInstance }) => void;
            onStateChange?: (ev: { data: number }) => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState?: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

const LABELS = {
  hy: { on: 'Երաժշտություն', off: 'Անջատված', aria: 'Ֆոնային երաժշտություն' },
  en: { on: 'Music On', off: 'Music Off', aria: 'Toggle background music' },
  ru: { on: 'Музыка вкл', off: 'Музыка выкл', aria: 'Фоновая музыка' },
} as const;

export const MusicToggle: React.FC<MusicToggleProps> = ({ lang }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const readyRef = useRef(false);
  const wantOnReadyRef = useRef(false);
  const userPausedRef = useRef(false);
  const pausedByVideoRef = useRef(false);
  const unlockedRef = useRef(false);

  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    let mounted = true;

    const startMusic = () => {
      if (document.hidden || pausedByVideoRef.current || userPausedRef.current) return;
      const p = playerRef.current;
      if (!p || !readyRef.current) {
        wantOnReadyRef.current = true;
        return;
      }
      try {
        p.setVolume(DEFAULT_VOLUME);
        p.unMute();
        p.playVideo();
        unlockedRef.current = true;
        if (mounted) setPlaying(true);
      } catch {
        // ignore autoplay restrictions
      }
    };

    const pauseMusic = () => {
      const p = playerRef.current;
      if (p && readyRef.current) {
        try {
          p.pauseVideo();
        } catch {
          // ignore
        }
      }
      if (mounted) setPlaying(false);
    };

    const initPlayer = () => {
      if (!mounted || !containerRef.current || playerRef.current || !window.YT?.Player) return;
      playerRef.current = new window.YT.Player(containerRef.current, {
        height: 2,
        width: 2,
        videoId: YT_MUSIC_VIDEO_ID,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          loop: 1,
          playlist: YT_MUSIC_VIDEO_ID,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
        },
        events: {
          onReady: (ev) => {
            readyRef.current = true;
            try {
              ev.target.setVolume(DEFAULT_VOLUME);
            } catch {
              // ignore
            }
            if (wantOnReadyRef.current && !userPausedRef.current && !pausedByVideoRef.current && !document.hidden) {
              wantOnReadyRef.current = false;
              startMusic();
            }
          },
          onStateChange: (ev) => {
            if (!mounted) return;
            const st = window.YT?.PlayerState;
            if (st && ev.data === st.PLAYING) {
              setPlaying(true);
            } else if (st && ev.data === st.PAUSED) {
              setPlaying(false);
            } else if (st && ev.data === st.ENDED) {
              if (!userPausedRef.current && !pausedByVideoRef.current && !document.hidden) {
                startMusic();
              }
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === 'function') prevReady();
        initPlayer();
      };
      const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      if (!existing) {
        const s = document.createElement('script');
        s.src = 'https://www.youtube.com/iframe_api';
        s.async = true;
        document.head.appendChild(s);
      }
    }

    const onFirstGesture = (e: Event) => {
      if ((e.target as HTMLElement | null)?.closest?.('#music-toggle-btn')) return;
      if (unlockedRef.current || userPausedRef.current) return;
      unlockedRef.current = true;
      startMusic();
    };

    const onVisibility = () => {
      if (document.hidden) {
        pauseMusic();
      } else if (unlockedRef.current && !userPausedRef.current && !pausedByVideoRef.current) {
        startMusic();
      }
    };

    const onVideoPlay = (e: Event) => {
      if (e.target instanceof HTMLVideoElement) {
        pausedByVideoRef.current = true;
        pauseMusic();
      }
    };

    const onVideoPauseOrEnd = (e: Event) => {
      if (e.target instanceof HTMLVideoElement) {
        pausedByVideoRef.current = false;
        if (unlockedRef.current && !userPausedRef.current && !document.hidden) {
          startMusic();
        }
      }
    };

    window.addEventListener('pointerdown', onFirstGesture, { passive: true });
    window.addEventListener('keydown', onFirstGesture, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('play', onVideoPlay, true);
    document.addEventListener('pause', onVideoPauseOrEnd, true);
    document.addEventListener('ended', onVideoPauseOrEnd, true);

    return () => {
      mounted = false;
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('play', onVideoPlay, true);
      document.removeEventListener('pause', onVideoPauseOrEnd, true);
      document.removeEventListener('ended', onVideoPauseOrEnd, true);
      try {
        playerRef.current?.destroy();
      } catch {
        // ignore
      }
      playerRef.current = null;
      readyRef.current = false;
    };
  }, []);

  const handleToggle = () => {
    const p = playerRef.current;
    if (playing && !userPausedRef.current) {
      userPausedRef.current = true;
      wantOnReadyRef.current = false;
      if (p && readyRef.current) {
        try {
          p.pauseVideo();
        } catch {
          // ignore
        }
      }
      setPlaying(false);
    } else {
      userPausedRef.current = false;
      unlockedRef.current = true;
      pausedByVideoRef.current = false;
      if (p && readyRef.current) {
        try {
          p.setVolume(DEFAULT_VOLUME);
          p.unMute();
          p.playVideo();
          setPlaying(true);
        } catch {
          wantOnReadyRef.current = true;
        }
      } else {
        wantOnReadyRef.current = true;
      }
    }
  };

  const t = LABELS[lang];

  return (
    <>
      <div
        aria-hidden="true"
        className="print:hidden fixed -left-[9999px] -top-[9999px] w-[2px] h-[2px] overflow-hidden opacity-0 pointer-events-none"
      >
        <div ref={containerRef} />
      </div>
      <button
        id="music-toggle-btn"
        type="button"
        onClick={handleToggle}
        aria-label={t.aria}
        aria-pressed={playing}
        title={playing ? t.on : t.off}
        className={`print:hidden fixed left-4 sm:left-5 bottom-[4.75rem] lg:bottom-5 z-30 inline-flex items-center gap-2 h-10 px-3.5 rounded-full backdrop-blur-md border text-xs font-semibold transition-all shadow-[0_10px_28px_-8px_rgba(0,0,0,0.65)] ${
          playing
            ? 'border-[#d9a13b] bg-[#142749]/95 text-[#ecc474] shadow-[0_10px_28px_-8px_rgba(0,0,0,0.65),0_0_20px_rgba(217,161,59,0.34)]'
            : 'border-[#6fa3e6]/40 bg-[#091326]/90 text-[#a6b0c3] hover:border-[#d9a13b] hover:text-[#ecc474]'
        }`}
      >
        {playing ? (
          <Music2 className="w-3.5 h-3.5 shrink-0 animate-pulse" />
        ) : (
          <VolumeX className="w-3.5 h-3.5 shrink-0 opacity-80" />
        )}
        <span className="hidden sm:inline whitespace-nowrap">{playing ? t.on : t.off}</span>
      </button>
    </>
  );
};
