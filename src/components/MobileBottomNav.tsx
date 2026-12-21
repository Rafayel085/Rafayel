import React from 'react';
import { Calculator, Image, MapPin, Send } from 'lucide-react';
import { Lang } from '../data/portfolioData';

interface MobileBottomNavProps {
  lang: Lang;
}

const LABELS = {
  hy: {
    works: 'Աշխատանքներ',
    map: 'Քարտեզ',
    calc: 'Հաշվիչ',
    order: 'Պատվեր',
  },
  en: {
    works: 'Works',
    map: 'Map',
    calc: 'Calc',
    order: 'Order',
  },
  ru: {
    works: 'Работы',
    map: 'Карта',
    calc: 'Расчёт',
    order: 'Заказ',
  },
} as const;

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ lang }) => {
  const t = LABELS[lang];
  const items = [
    { href: '#works', label: t.works, Icon: Image },
    { href: '#map', label: t.map, Icon: MapPin },
    { href: '#calculator', label: t.calc, Icon: Calculator },
    { href: '#contact', label: t.order, Icon: Send, primary: true },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="print:hidden lg:hidden fixed bottom-0 inset-x-0 z-40 h-[62px] px-2 pb-[env(safe-area-inset-bottom)] border-t border-[#ecc474]/30 bg-[#081020]/94 backdrop-blur-md shadow-[0_-10px_30px_-10px_rgba(0,0,0,0.65)]"
    >
      <div className="h-full max-w-md mx-auto grid grid-cols-4 items-center gap-1">
        {items.map(({ href, label, Icon, primary }) => (
          <a
            key={href}
            href={href}
            className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[10px] font-medium transition-colors ${
              primary
                ? 'text-[#ecc474] bg-[#d9a13b]/15 border border-[#ecc474]/35'
                : 'text-[#b7c2d6] hover:text-[#ecc474]'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="truncate max-w-full leading-none">{label}</span>
          </a>
        ))}
      </div>
    </nav>
  );
};
