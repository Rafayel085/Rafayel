import React, { useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Lang } from '../data/portfolioData';
import { db } from '../lib/firebase';

interface NewWorkAlertStripProps {
  lang: Lang;
}

const COPY = {
  hy: {
    title: 'Տեղեկացիր նոր աշխատանքների և բաց տեղերի մասին',
    sub: 'Թող էլ․ փոստը կամ Telegram @անունդ՝ առաջինը իմանալու նոր որմնանկարների ու պատվերի բաց օրերի մասին։',
    email: 'Էլ․ փոստ',
    telegram: 'Telegram',
    placeholderEmail: 'name@example.com',
    placeholderTg: '@username',
    btn: 'Բաժանորդագրվել',
    ok: 'Շնորհակալություն։ Գրանցված է։',
    err: 'Մուտքագրեք ճիշտ էլ․ փոստ կամ @username։',
  },
  en: {
    title: 'Get Notified of New Murals & Open Slots',
    sub: 'Leave your email or Telegram @handle to be the first to hear when new artworks drop or booking opens.',
    email: 'Email',
    telegram: 'Telegram',
    placeholderEmail: 'name@example.com',
    placeholderTg: '@username',
    btn: 'Subscribe',
    ok: 'Thank you — you are on the list.',
    err: 'Please enter a valid email or @username.',
  },
  ru: {
    title: 'Узнавайте о новых работах и свободных местах',
    sub: 'Оставьте почту или Telegram @username, чтобы первыми узнавать о новых муралах и записи.',
    email: 'Email',
    telegram: 'Telegram',
    placeholderEmail: 'name@example.com',
    placeholderTg: '@username',
    btn: 'Подписаться',
    ok: 'Спасибо! Вы подписаны.',
    err: 'Введите корректный email или @username.',
  },
} as const;

export const NewWorkAlertStrip: React.FC<NewWorkAlertStripProps> = ({ lang }) => {
  const t = COPY[lang];
  const [channel, setChannel] = useState<'email' | 'telegram'>('email');
  const [contact, setContact] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = contact.trim();
    const validEmail = channel === 'email' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    const validTg = channel === 'telegram' && val.length >= 3;
    if (!validEmail && !validTg) {
      setMsg({ kind: 'err', text: t.err });
      return;
    }

    setBusy(true);
    setMsg(null);
    try {
      const id = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      await setDoc(doc(db, 'subscribers', id), {
        channel,
        contact: val.slice(0, 140),
        lang,
        createdAt: serverTimestamp(),
      });
      setMsg({ kind: 'ok', text: t.ok });
      setContact('');
    } catch {
      setMsg({ kind: 'err', text: t.err });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="py-10 border-t border-[#6fa3e6]/15">
      <div className="luminous-card rounded-2xl border border-[#6fa3e6]/24 bg-[#0d172a]/90 p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="max-w-xl">
          <h3 className="font-display text-lg sm:text-xl font-semibold text-[#f4f2ed] flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#ecc474]" />
            {t.title}
          </h3>
          <p className="mt-1.5 text-xs sm:text-sm text-[#a6b0c3] leading-relaxed">{t.sub}</p>
        </div>

        <form onSubmit={handleSubmit} className="w-full lg:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="inline-flex p-0.5 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/22 shrink-0">
            <button
              type="button"
              onClick={() => setChannel('email')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                channel === 'email' ? 'bg-[#d9a13b] text-[#fff8eb]' : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
              }`}
            >
              {t.email}
            </button>
            <button
              type="button"
              onClick={() => setChannel('telegram')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                channel === 'telegram' ? 'bg-[#d9a13b] text-[#fff8eb]' : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
              }`}
            >
              {t.telegram}
            </button>
          </div>

          <input
            type={channel === 'email' ? 'email' : 'text'}
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder={channel === 'email' ? t.placeholderEmail : t.placeholderTg}
            className="h-10 px-3.5 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed] placeholder:text-[#7c8aa3] focus:outline-none focus:border-[#d9a13b] sm:w-52"
          />

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-[#d9a13b] text-[#fff8eb] text-xs font-semibold disabled:opacity-60 whitespace-nowrap"
          >
            {msg?.kind === 'ok' && <Check className="w-3.5 h-3.5" />}
            {t.btn}
          </button>
        </form>
      </div>
      {msg && (
        <p
          className={`mt-2 text-xs px-2 ${
            msg.kind === 'ok' ? 'text-emerald-300' : 'text-rose-300'
          }`}
        >
          {msg.text}
        </p>
      )}
    </section>
  );
};
