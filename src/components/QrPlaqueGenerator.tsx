import React, { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import QRCode from 'qrcode';
import { Lang, WORKS } from '../data/portfolioData';

const COPY = {
  hy: {
    heading: 'QR կոդ և փողոցային ցուցանակ',
    sub: 'Ստեղծեք տպելու պատրաստ QR ցուցանակ որմնանկարի կողքին կամ այցեքարտի վրա դնելու համար։ Սկանավորողը կբացի հենց այդ աշխատանքի պատմությունն ու քո կայքը։',
    targetLbl: 'Ինչ բացի QR կոդը',
    homeOpt: 'Գլխավոր էջ (atayanart.com)',
    contactOpt: 'Պատվերի ձև (#contact)',
    styleLbl: 'Ձևավորում',
    darkOpt: 'Լազուրիտ և Ոսկի',
    lightOpt: 'Դասական սպիտակ',
    download: 'Ներբեռնել ցուցանակ (PNG)',
    scanHint: 'Սկանավորեք պատմությունը դիտելու համար',
  },
  en: {
    heading: 'QR Code & Street Plaque',
    sub: 'Generate a print-ready QR plaque for a mural wall or business card so visitors can scan straight to the artwork story and map pin.',
    targetLbl: 'QR Destination',
    homeOpt: 'Portfolio Home (atayanart.com)',
    contactOpt: 'Commission Form (#contact)',
    styleLbl: 'Plaque Theme',
    darkOpt: 'Lapis & Gold',
    lightOpt: 'Classic Light',
    download: 'Download Plaque PNG',
    scanHint: 'Scan to explore the artwork story',
  },
  ru: {
    heading: 'QR-код и табличка для мурала',
    sub: 'Создайте готовую к печати табличку с QR-кодом для размещения рядом с муралом или на визитке — сканирование откроет историю работы и точку на карте.',
    targetLbl: 'Ссылка QR-кода',
    homeOpt: 'Главная страница (atayanart.com)',
    contactOpt: 'Форма заказа (#contact)',
    styleLbl: 'Стиль таблички',
    darkOpt: 'Лазурит и Золото',
    lightOpt: 'Светлая классика',
    download: 'Скачать табличку PNG',
    scanHint: 'Отсканируйте, чтобы узнать историю работы',
  },
} as const;

export const QrPlaqueGenerator: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = COPY[lang];
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [target, setTarget] = useState('home');
  const [plaqueTheme, setPlaqueTheme] = useState<'lapis' | 'light'>('lapis');

  const resolved = (() => {
    const base = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : 'https://atayanart.com/';
    if (target === 'home') return { url: base, title: 'RAFAYEL ATAYAN', subtitle: 'Muralist · Kajaran' };
    if (target === 'contact') return { url: `${base}#contact`, title: 'COMMISSION ART', subtitle: 'Rafayel Atayan · Kajaran' };
    const work = WORKS.find((w) => `work-${w.id}` === target);
    if (work) {
      return {
        url: `${base}#work-${work.id}`,
        title: work[lang].shortLabel,
        subtitle: work[lang].streetLabel,
      };
    }
    return { url: base, title: 'RAFAYEL ATAYAN', subtitle: 'Muralist · Kajaran' };
  })();

  useEffect(() => {
    let active = true;
    async function draw() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const w = 640;
      const h = 820;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const isDark = plaqueTheme === 'lapis';
      // Background
      if (isDark) {
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#0f203d');
        bg.addColorStop(0.55, '#091426');
        bg.addColorStop(1, '#060c18');
        ctx.fillStyle = bg;
      } else {
        ctx.fillStyle = '#f8f5ee';
      }
      ctx.fillRect(0, 0, w, h);

      // Engraved double frame border
      ctx.strokeStyle = isDark ? '#d9a13b' : '#b8821d';
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, w - 48, h - 48);
      ctx.strokeStyle = isDark ? 'rgba(111,163,230,0.45)' : 'rgba(29,77,155,0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(36, 36, w - 72, h - 72);

      // Header text
      ctx.textAlign = 'center';
      ctx.fillStyle = isDark ? '#7fb0f0' : '#1e4d9b';
      ctx.font = '600 17px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif';
      ctx.fillText('KAJARAN · ARMENIA', w / 2, 96);

      ctx.fillStyle = isDark ? '#ecc474' : '#8f600f';
      ctx.font = '700 32px "Cinzel", "Noto Sans Armenian", Georgia, serif';
      ctx.fillText('RAFAYEL ATAYAN', w / 2, 146, w - 120);

      // QR Code rendering
      const qrDataUrl = await QRCode.toDataURL(resolved.url, {
        width: 380,
        margin: 2,
        color: {
          dark: isDark ? '#0b162a' : '#0f1c33',
          light: '#ffffff',
        },
      });
      if (!active) return;

      const qrImg = new Image();
      qrImg.onload = () => {
        if (!active) return;
        // Soft card behind QR
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(w / 2 - 200, 195, 400, 400);
        ctx.strokeStyle = isDark ? '#d9a13b' : '#1e4d9b';
        ctx.lineWidth = 2;
        ctx.strokeRect(w / 2 - 200, 195, 400, 400);
        ctx.drawImage(qrImg, w / 2 - 190, 205, 380, 380);

        // Work title & hint
        ctx.fillStyle = isDark ? '#f4f2ed' : '#0f1c33';
        ctx.font = '600 24px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif';
        ctx.fillText(resolved.title, w / 2, 650, w - 120);

        ctx.fillStyle = isDark ? '#a6b0c3' : '#46546e';
        ctx.font = '500 18px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif';
        ctx.fillText(resolved.subtitle, w / 2, 686, w - 120);

        ctx.fillStyle = isDark ? '#ecc474' : '#8f600f';
        ctx.font = '500 16px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif';
        ctx.fillText(t.scanHint, w / 2, 738, w - 120);
      };
      qrImg.src = qrDataUrl;
    }
    draw();
    return () => {
      active = false;
    };
  }, [target, plaqueTheme, lang]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `qr-plaque-${target}.png`;
    link.click();
  };

  return (
    <section id="qr-plaque" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15">
      <div className="mb-10 max-w-2xl">
        <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
          {t.heading}
        </h2>
        <p className="mt-3 text-[15px] text-[#a6b0c3] leading-relaxed">{t.sub}</p>
      </div>

      <div className="rounded-2xl border border-[#6fa3e6]/22 bg-[#0d172a]/90 p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-8 items-center">
        <div className="space-y-5">
          <label className="flex flex-col gap-1.5 text-xs text-[#a6b0c3]">
            <span>{t.targetLbl}</span>
            <select
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="h-11 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-sm text-[#f4f2ed]"
            >
              <option value="home">{t.homeOpt}</option>
              <option value="contact">{t.contactOpt}</option>
              {WORKS.filter((w) => w.category === 'mural').map((w) => (
                <option key={w.id} value={`work-${w.id}`}>
                  {w[lang].shortLabel}
                </option>
              ))}
            </select>
          </label>

          <div>
            <p className="text-xs text-[#a6b0c3] mb-2">{t.styleLbl}</p>
            <div className="inline-flex p-1 rounded-xl bg-[#080f1e] border border-[#6fa3e6]/20 w-full">
              <button
                type="button"
                onClick={() => setPlaqueTheme('lapis')}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  plaqueTheme === 'lapis'
                    ? 'bg-[#2d62b5] text-[#f4f2ed]'
                    : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
                }`}
              >
                {t.darkOpt}
              </button>
              <button
                type="button"
                onClick={() => setPlaqueTheme('light')}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  plaqueTheme === 'light'
                    ? 'bg-[#d9a13b] text-[#070b14]'
                    : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
                }`}
              >
                {t.lightOpt}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            className="w-full inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-[#d9a13b] text-[#070b14] text-sm font-semibold hover:bg-[#ecc474] transition-colors"
          >
            <Download className="w-4 h-4" />
            {t.download}
          </button>
        </div>

        <div className="flex justify-center">
          <canvas
            ref={canvasRef}
            className="w-full max-w-[300px] h-auto rounded-xl border border-[#d9a13b]/40 shadow-2xl"
          />
        </div>
      </div>
    </section>
  );
};
