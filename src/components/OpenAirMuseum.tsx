import React, { useState } from 'react';
import { Lang, MAP_PIN_ORDER, PIN_COORDS, WORKS } from '../data/portfolioData';

const T = {
  hy: { title: 'Բացօթյա թանգարան', sub: 'Քաջարանի որմնանկարների զբոսաշրջիկ երթուղի', been: 'Այցելել եմ', done: 'Այցելած', go: 'Ուղղություն', share: 'Կիսվել', copied: 'Պատճենվեց', m: 'մ նախորդից', all: 'Շնորհավորում ենք, տեսար բոլորը!' },
  en: { title: 'Open-air museum', sub: 'A walking route of Kajaran murals', been: 'I have been here', done: 'Visited', go: 'Directions', share: 'Share', copied: 'Copied', m: 'm from previous', all: 'Congratulations, you saw them all!' },
  ru: { title: 'Музей под открытым небом', sub: 'Пешеходный маршрут по муралам Каджарана', been: 'Я здесь был', done: 'Посещено', go: 'Маршрут', share: 'Поделиться', copied: 'Скопировано', m: 'м от предыдущей', all: 'Поздравляем, вы увидели все!' },
};

// straight-line distance in metres
const dist = ([a, b]: [number, number], [c, d]: [number, number]) =>
  Math.round(Math.hypot((c - a) * 111320, (d - b) * 111320 * Math.cos((a * Math.PI) / 180)));

const KEY = 'atayan-visited';

export const OpenAirMuseum: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang];
  const [seen, setSeen] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
  });
  const [copied, setCopied] = useState(0);
  const stops = MAP_PIN_ORDER.flatMap((id) => WORKS.filter((w) => w.id === id));

  const toggle = (id: number) => {
    const next = seen.includes(id) ? seen.filter((x) => x !== id) : [...seen, id];
    setSeen(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage off */ }
  };

  const share = async (id: number, title: string) => {
    const url = `${location.origin}/#museum`;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else { await navigator.clipboard.writeText(url); setCopied(id); }
    } catch { /* cancelled */ }
  };

  const btn = 'min-h-10 px-3 rounded-lg border border-[#6fa3e6]/30 text-xs text-[#f4f2ed] flex items-center justify-center';

  return (
    <section id="museum" className="max-w-6xl mx-auto px-4 py-12">
      <h2 className="text-2xl font-semibold text-[#f4f2ed]">{t.title}</h2>
      <p className="text-sm text-[#a6b0c3] mb-2">{t.sub}</p>
      <p className="text-sm text-[#ecc474] mb-5">
        {seen.length === stops.length ? t.all : `${t.done}: ${seen.length}/${stops.length}`}
      </p>
      <ol className="grid gap-3 md:grid-cols-2">
        {stops.map((w, i) => {
          const c = PIN_COORDS[w.id];
          return (
            <li key={w.id} className="rounded-2xl border border-[#6fa3e6]/20 bg-[#0e182b] p-4">
              <div className="flex gap-3">
                <img src={`/${w.img}`} alt={w[lang].title} loading="lazy" className="w-20 h-24 object-contain rounded-lg bg-[#080d18]" />
                <div>
                  <p className="text-sm font-medium text-[#f4f2ed]">{i + 1}. {w[lang].title}</p>
                  {i > 0 && <p className="text-xs text-[#a6b0c3] mt-1">≈ {dist(PIN_COORDS[stops[i - 1].id], c)} {t.m}</p>}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-3">
                <button type="button" className={`${btn} ${seen.includes(w.id) ? 'bg-[#8a6a2c]' : ''}`} aria-pressed={seen.includes(w.id)} onClick={() => toggle(w.id)}>{seen.includes(w.id) ? `✓ ${t.done}` : t.been}</button>
                <a className={btn} target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${c[0]},${c[1]}`}>{t.go}</a>
                <button type="button" className={btn} onClick={() => share(w.id, w[lang].title)}>{copied === w.id ? t.copied : t.share}</button>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
};
