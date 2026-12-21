import React from 'react';
import { Globe, Send } from 'lucide-react';
import { Lang } from '../data/portfolioData';
import { SiteSettings } from '../lib/promoAndVcard';

interface PromoCountdownStripProps {
  lang: Lang;
  siteSettings: SiteSettings;
}

export const PromoCountdownStrip: React.FC<PromoCountdownStripProps> = ({ lang, siteSettings }) => {
  const hasActivePromo = Boolean(siteSettings.promoCode && siteSettings.promoPercent > 0);

  return (
    <div className="my-6 rounded-2xl border border-[#6fa3e6]/26 bg-[#0d172a]/85 backdrop-blur-md px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start sm:items-center gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-[#2d62b5]/20 border border-[#6fa3e6]/35 flex items-center justify-center shrink-0">
          <Globe className="w-4.5 h-4.5 text-[#ecc474]" />
        </div>
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-[#f4f2ed]">
            {lang === 'hy'
              ? 'Պատրաստ եմ համագործակցել ամբողջ աշխարհում'
              : lang === 'ru'
              ? 'Открыт к сотрудничеству по всему миру'
              : 'Available for collaborations worldwide'}
          </p>
          <p className="text-xs text-[#a6b0c3] inline-flex items-center gap-1.5 flex-wrap">
            <span>
              {lang === 'hy'
                ? 'Որմնանկարներ, դիմանկարներ և հատուկ պատվերներ՝ ոչ միայն Հայաստանում։'
                : lang === 'ru'
                ? 'Муралы, портреты и индивидуальные заказы — не только в Армении.'
                : 'Murals, portraits, and custom commissions — not only in Armenia.'}
            </span>
            {hasActivePromo && (
              <span className="text-[#ecc474] font-medium">
                · {siteSettings.promoCode.toUpperCase()} (-{siteSettings.promoPercent}%)
              </span>
            )}
          </p>
        </div>
      </div>

      <a
        href="#contact"
        className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-[#d9a13b] text-[#070b14] text-xs font-semibold hover:bg-[#ecc474] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
      >
        <Send className="w-3.5 h-3.5" />
        {lang === 'hy' ? 'Կապ հաստատել' : lang === 'ru' ? 'Связаться' : 'Get in Touch'}
      </a>
    </div>
  );
};
