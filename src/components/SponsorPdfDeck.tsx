import React, { useState } from 'react';
import { FileDown } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { CONTACT, Lang, WORKS } from '../data/portfolioData';

const COPY = {
  hy: {
    heading: 'Հովանավորչական PDF պորտֆոլիո',
    sub: 'Մուտքագրեք ընկերության կամ համայնքի անունը և մեկ սեղմումով ներբեռնեք պատրաստի, տպելու հարմար 2-էջանոց ներկայացման PDF ֆայլ (հայերեն, անգլերեն կամ ռուսերեն)։',
    orgLbl: 'Կազմակերպության կամ համայնքի անունը',
    orgPh: 'Օրինակ՝ Համայնք / Կազմակերպություն / Հիմնադրամ',
    btn: 'Ներբեռնել PDF պորտֆոլիո',
    generating: 'Պատրաստվում է PDF...',
    page1Title: 'ՀՈՎԱՆԱՎՈՐՉԱԿԱՆ ԱՌԱՋԱՐԿ',
    page1Sub: 'Հանրային արվեստ և որմնանկարչություն · Հայաստան և աշխարհով մեկ',
    preparedFor: 'Պատրաստված է՝',
    statsLine: '14 տարեկանից՝ կետագրություն (2023) · 16՝ առաջին որմնանկար (2024) · 17՝ մեծ որմնանկարներ (2026)',
    page2Title: 'ԸՆՏՐՎԱԾ ԱՇԽԱՏԱՆՔՆԵՐ ԵՎ ԿԱՊ',
  },
  en: {
    heading: 'Sponsor PDF Portfolio Deck',
    sub: 'Enter a company or municipality name to download a crisp 2-page presentation PDF ready for sponsorships and municipal proposals.',
    orgLbl: 'Organization or Municipality Name',
    orgPh: 'e.g., Municipality / Company / Foundation',
    btn: 'Download PDF Portfolio',
    generating: 'Generating PDF...',
    page1Title: 'SPONSORSHIP & MURAL DECK',
    page1Sub: 'Public Art & Monumental Murals · Armenia & Worldwide',
    preparedFor: 'Prepared for:',
    statsLine: 'Age 14: Stippling & Graphite (2023) · Age 16: First Mural (2024) · Age 17: Monumental Walls (2026)',
    page2Title: 'SELECTED WORKS & CONTACT',
  },
  ru: {
    heading: 'PDF-портфолио для спонсоров',
    sub: 'Укажите название компании или муниципалитета и в один клик скачайте готовый к печати 2-страничный PDF-файл презентации.',
    orgLbl: 'Название компании или организации',
    orgPh: 'Например: Муниципалитет / Компания / Фонд',
    btn: 'Скачать PDF-портфолио',
    generating: 'Создаётся PDF...',
    page1Title: 'ПРЕДЛОЖЕНИЕ О ПАРТНЁРСТВЕ',
    page1Sub: 'Паблик-арт и монументальные муралы · Армения и по всему миру',
    preparedFor: 'Подготовлено для:',
    statsLine: '14 лет: графика и пуантилизм (2023) · 16: первый мурал (2024) · 17: крупные росписи (2026)',
    page2Title: 'ИЗБРАННЫЕ РАБОТЫ И КОНТАКТЫ',
  },
} as const;

export const SponsorPdfDeck: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = COPY[lang];
  const [orgName, setOrgName] = useState('');
  const [busy, setBusy] = useState(false);

  const handleDownloadPdf = async () => {
    setBusy(true);
    try {
      await document.fonts?.ready;
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [794, 1123] });
      const W = 794;
      const H = 1123;

      // Page 1 Canvas (guarantees razor-sharp Armenian, Russian & English typography)
      const c1 = document.createElement('canvas');
      c1.width = W * 2;
      c1.height = H * 2;
      const ctx1 = c1.getContext('2d')!;
      ctx1.scale(2, 2);

      const bg1 = ctx1.createLinearGradient(0, 0, W, H);
      bg1.addColorStop(0, '#0f2140');
      bg1.addColorStop(0.55, '#081224');
      bg1.addColorStop(1, '#050b16');
      ctx1.fillStyle = bg1;
      ctx1.fillRect(0, 0, W, H);

      ctx1.strokeStyle = '#d9a13b';
      ctx1.lineWidth = 3;
      ctx1.strokeRect(36, 36, W - 72, H - 72);

      ctx1.fillStyle = '#7fb0f0';
      ctx1.font = '600 16px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif';
      ctx1.fillText(t.page1Title, 72, 112);

      ctx1.fillStyle = '#ecc474';
      ctx1.font = '700 46px "Cinzel", "Noto Sans Armenian", Georgia, serif';
      ctx1.fillText('RAFAYEL ATAYAN', 72, 174);

      ctx1.fillStyle = '#d6dce8';
      ctx1.font = '500 20px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif';
      ctx1.fillText(t.page1Sub, 72, 214, W - 144);

      // Embed hero artwork if loaded
      try {
        const hero = new Image();
        hero.crossOrigin = 'anonymous';
        await new Promise<void>((res, rej) => {
          hero.onload = () => res();
          hero.onerror = () => rej(new Error('hero'));
          hero.src = '/src/assets/images/hero_mural_clean_1797767604284.jpg';
        });
        ctx1.save();
        ctx1.strokeStyle = '#d9a13b';
        ctx1.lineWidth = 2;
        ctx1.drawImage(hero, 72, 260, W - 144, 510);
        ctx1.strokeRect(72, 260, W - 144, 510);
        ctx1.restore();
      } catch {
        // skip hero embed safely
      }

      if (orgName.trim()) {
        ctx1.fillStyle = '#7fb0f0';
        ctx1.font = '500 16px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif';
        ctx1.fillText(t.preparedFor, 72, 835);
        ctx1.fillStyle = '#f4f2ed';
        ctx1.font = '700 28px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif';
        ctx1.fillText(orgName.trim().slice(0, 60), 72, 875, W - 144);
      }

      ctx1.fillStyle = '#ecc474';
      ctx1.font = '500 15px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif';
      ctx1.fillText(t.statsLine, 72, 955, W - 144);

      ctx1.fillStyle = '#a6b0c3';
      ctx1.font = '500 14px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif';
      ctx1.fillText(`atayanart.com  ·  ${CONTACT.email}`, 72, 1045);

      pdf.addImage(c1.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, W, H);

      // Page 2 Canvas — Selected Works & Contact
      pdf.addPage([W, H], 'portrait');
      const c2 = document.createElement('canvas');
      c2.width = W * 2;
      c2.height = H * 2;
      const ctx2 = c2.getContext('2d')!;
      ctx2.scale(2, 2);

      ctx2.fillStyle = '#f6f3ec';
      ctx2.fillRect(0, 0, W, H);
      ctx2.strokeStyle = '#1e4d9b';
      ctx2.lineWidth = 2;
      ctx2.strokeRect(36, 36, W - 72, H - 72);

      ctx2.fillStyle = '#1e4d9b';
      ctx2.font = '700 24px "Cinzel", "Noto Sans Armenian", Georgia, serif';
      ctx2.fillText(t.page2Title, 72, 98, W - 144);

      let y = 152;
      for (const work of WORKS.slice(0, 6)) {
        const d = work[lang];
        ctx2.fillStyle = '#946511';
        ctx2.font = '600 13px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif';
        ctx2.fillText(`${d.metaLeft} · ${d.streetLabel}`, 72, y, W - 144);
        ctx2.fillStyle = '#0f1c33';
        ctx2.font = '700 19px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif';
        ctx2.fillText(d.title, 72, y + 26, W - 144);
        ctx2.fillStyle = '#46546e';
        ctx2.font = '400 13px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif';
        ctx2.fillText(d.specs.join(' · '), 72, y + 48, W - 144);
        ctx2.strokeStyle = 'rgba(29,77,155,0.18)';
        ctx2.beginPath();
        ctx2.moveTo(72, y + 66);
        ctx2.lineTo(W - 72, y + 66);
        ctx2.stroke();
        y += 108;
      }

      ctx2.fillStyle = '#0f1c33';
      ctx2.font = '700 18px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif';
      ctx2.fillText('Rafayel Atayan · Armenia & Worldwide', 72, 920);
      ctx2.fillStyle = '#1e4d9b';
      ctx2.font = '500 15px "Plus Jakarta Sans", "Noto Sans Armenian", sans-serif';
      ctx2.fillText(`Email: ${CONTACT.email}   ·   Telegram: @${CONTACT.tgUser}`, 72, 954);
      ctx2.fillText(`Instagram: instagram.com/${CONTACT.tgUser}   ·   atayanart.com`, 72, 982);

      pdf.addImage(c2.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, W, H);
      pdf.save('Rafayel-Atayan-Sponsor-Portfolio.pdf');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="sponsor-pdf" className="scroll-mt-24 py-14 md:py-18 border-t border-[#6fa3e6]/15">
      <div className="rounded-2xl border border-[#d9a13b]/35 bg-gradient-to-r from-[#0d172a]/95 via-[#112242]/90 to-[#0d172a]/95 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
            {t.heading}
          </h2>
          <p className="text-sm sm:text-[15px] text-[#a6b0c3] leading-relaxed">{t.sub}</p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 w-full lg:w-auto lg:min-w-[440px]">
          <label className="flex-1 flex flex-col gap-1.5 text-xs text-[#a6b0c3]">
            <span>{t.orgLbl}</span>
            <input
              type="text"
              maxLength={80}
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder={t.orgPh}
              className="h-11 px-3.5 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-sm text-[#f4f2ed] placeholder:text-[#7a879e]"
            />
          </label>
          <button
            type="button"
            disabled={busy}
            onClick={handleDownloadPdf}
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-[#d9a13b] text-[#070b14] text-sm font-semibold hover:bg-[#ecc474] disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            <FileDown className="w-4 h-4" />
            {busy ? t.generating : t.btn}
          </button>
        </div>
      </div>
    </section>
  );
};
