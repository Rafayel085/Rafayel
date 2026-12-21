import React, { useState } from 'react';
import {
  Instagram,
  MessageCircle,
  Send,
  UserPlus,
  X,
} from 'lucide-react';
import { CONTACT, Lang } from '../data/portfolioData';
import { downloadArtistVCard } from '../lib/promoAndVcard';

interface QuickContactDockProps {
  lang: Lang;
}

const COPY = {
  hy: {
    open: 'Արագ կապ',
    close: 'Փակել',
    wa: 'WhatsApp',
    tg: 'Telegram',
    ig: 'Instagram',
    vcard: 'Պահպանել կոնտակտը',
  },
  en: {
    open: 'Quick Contact',
    close: 'Close',
    wa: 'WhatsApp',
    tg: 'Telegram',
    ig: 'Instagram',
    vcard: 'Save Contact',
  },
  ru: {
    open: 'Быстрая связь',
    close: 'Закрыть',
    wa: 'WhatsApp',
    tg: 'Telegram',
    ig: 'Instagram',
    vcard: 'Сохранить контакт',
  },
} as const;

export const QuickContactDock: React.FC<QuickContactDockProps> = ({ lang }) => {
  const [open, setOpen] = useState(false);
  const t = COPY[lang];

  const waHref = `https://wa.me/${CONTACT.waPhone}?text=${encodeURIComponent(
    lang === 'en'
      ? "Hello Rafayel, I'm writing from atayanart.com"
      : lang === 'ru'
      ? 'Здравствуйте, Рафаэль! Пишу с сайта atayanart.com'
      : 'Բարև Ռաֆայել, գրում եմ atayanart.com կայքից։'
  )}`;

  return (
    <div className="print:hidden fixed right-4 sm:right-5 bottom-[4.75rem] lg:bottom-[4.5rem] z-30 flex flex-col items-end gap-2">
      {open && (
        <div
          role="menu"
          className="arch-keep-light flex flex-col gap-1.5 p-2 rounded-2xl border border-[#ecc474]/45 bg-[#091326]/92 backdrop-blur-md shadow-[0_18px_42px_-12px_rgba(0,0,0,0.72)] min-w-[190px]"
        >
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-2.5 h-9 px-3 rounded-lg text-xs font-medium text-[#f4f2ed] hover:bg-[#d9a13b]/20 transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#6ee7b7] shrink-0" />
            <span>{t.wa}</span>
          </a>
          <a
            href={`https://t.me/${CONTACT.tgUser}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-2.5 h-9 px-3 rounded-lg text-xs font-medium text-[#f4f2ed] hover:bg-[#d9a13b]/20 transition-colors"
          >
            <Send className="w-4 h-4 text-[#7fb0f0] shrink-0" />
            <span>{t.tg}</span>
          </a>
          <a
            href={CONTACT.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-2.5 h-9 px-3 rounded-lg text-xs font-medium text-[#f4f2ed] hover:bg-[#d9a13b]/20 transition-colors"
          >
            <Instagram className="w-4 h-4 text-[#f5b4d0] shrink-0" />
            <span>{t.ig}</span>
          </a>
          <span className="h-px bg-[#6fa3e6]/20 my-0.5" aria-hidden="true" />
          <button
            type="button"
            onClick={() => {
              downloadArtistVCard();
              setOpen(false);
            }}
            className="inline-flex items-center gap-2.5 h-9 px-3 rounded-lg text-xs font-medium text-[#ecc474] hover:bg-[#d9a13b]/20 transition-colors text-left"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>{t.vcard}</span>
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? t.close : t.open}
        aria-expanded={open}
        title={open ? t.close : t.open}
        className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#d9a13b] text-[#fff8eb] shadow-xl transition-transform hover:scale-105"
      >
        {open ? <X className="w-4 h-4" /> : <MessageCircle className="w-4 h-4" />}
      </button>
    </div>
  );
};
