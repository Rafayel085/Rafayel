import React, { useEffect, useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { Lang } from '../data/portfolioData';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

const COPY = {
  hy: {
    installBtn: 'Տեղադրել հեռախոսին',
    iosTitle: 'Ավելացնել iPhone / iPad-ի էկրանին',
    iosStep1: '1․ Սեղմեք Share (Կիսվել) կոճակը Safari-ի ներքևի վահանակում։',
    iosStep2: '2․ Ընտրեք Add to Home Screen (Ավելացնել հիմնական էկրանին)։',
    close: 'Փակել',
    offline: 'Օֆլայն ռեժիմ — ցուցադրվում են պահպանված տվյալները',
  },
  en: {
    installBtn: 'Install App',
    iosTitle: 'Install on iPhone / iPad',
    iosStep1: '1. Tap the Share button in the Safari toolbar.',
    iosStep2: '2. Scroll down and tap Add to Home Screen.',
    close: 'Close',
    offline: 'Offline Mode — viewing cached content',
  },
  ru: {
    installBtn: 'Установить приложение',
    iosTitle: 'Добавить на экран iPhone / iPad',
    iosStep1: '1. Нажмите кнопку «Поделиться» в панели Safari.',
    iosStep2: '2. Выберите «На экран «Домой»».',
    close: 'Закрыть',
    offline: 'Офлайн-режим — показаны сохранённые данные',
  },
} as const;

interface PWAInstallButtonProps {
  lang: Lang;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ lang, compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const t = COPY[lang];

  useEffect(() => {
    if (!showIOSGuide) return;
    document.body.classList.add('no-scroll');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowIOSGuide(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('no-scroll');
      window.removeEventListener('keydown', onKey);
    };
  }, [showIOSGuide]);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        title={t.installBtn}
        aria-label={t.installBtn}
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#d9a13b]/55 bg-[#0d172a] text-[#ecc474] hover:bg-[#d9a13b] hover:text-[#070b14] transition-colors whitespace-nowrap shrink-0 ${
          compact ? 'w-9 h-9' : 'h-9 px-3 text-xs font-semibold'
        }`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        {!compact && <span>{t.installBtn}</span>}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          title={t.installBtn}
          aria-label={t.installBtn}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#6fa3e6]/30 bg-[#0d172a] text-[#ecc474] hover:border-[#d9a13b]/60 transition-colors whitespace-nowrap shrink-0 ${
            compact ? 'w-9 h-9' : 'h-9 px-3 text-xs font-medium'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5 shrink-0" />
          {!compact && <span>{t.installBtn}</span>}
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl border border-[#6fa3e6]/25 bg-[#0d172a] p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-base font-semibold text-[#f4f2ed]">
                  {t.iosTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={t.close}
                  className="text-[#a6b0c3] hover:text-[#f4f2ed]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 text-sm text-[#c7d0e0] leading-relaxed">
                <p>{t.iosStep1}</p>
                <p>{t.iosStep2}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full h-10 rounded-lg bg-[#d9a13b] text-[#070b14] text-xs font-semibold hover:bg-[#ecc474] transition-colors"
              >
                {t.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC<{ lang: Lang }> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-lg border border-[#d9a13b]/50 bg-[#0d172a]/95 px-3.5 py-2 text-xs font-medium text-[#ecc474] shadow-xl backdrop-blur-sm">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>{COPY[lang].offline}</span>
    </div>
  );
};
