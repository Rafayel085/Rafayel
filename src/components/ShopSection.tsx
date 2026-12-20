import React, { useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { Lang } from '../data/portfolioData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Currency, formatMoney } from '../lib/currency';
import { ArtworkImage } from './ArtworkImage';

export interface ShopItemData {
  id: string;
  title: string;
  kind: 'original' | 'print';
  priceAmd: number;
  size?: string;
  medium?: string;
  availability: 'available' | 'reserved' | 'sold';
  imageUrl?: string;
  description?: string;
}

const BASELINE_ITEMS: Record<Lang, ShopItemData[]> = {
  hy: [
    {
      id: 'base-1',
      title: 'Զանգեզուրի լեռներ · Ստորագրված պրինտ',
      kind: 'print',
      priceAmd: 18000,
      size: '30 × 40 սմ',
      medium: 'Թանգարանային տպագրություն (300 գր)',
      availability: 'available',
      imageUrl: '/src/assets/images/hero_mural_clean_1797767604284.jpg',
      description: 'Սահմանափակ տպաքանակ՝ անձնական ստորագրությամբ և համարակալմամբ։',
    },
    {
      id: 'base-2',
      title: 'Կետագրության դիմանկար · Օրիգինալ',
      kind: 'original',
      priceAmd: 45000,
      size: '21 × 30 սմ (A4)',
      medium: 'Թանաք և գրաֆիտ թղթի վրա',
      availability: 'available',
      imageUrl: 'images/4.jpg',
      description: 'Ձեռքի մանրակրկիտ կետագրությամբ արված եզակի օրիգինալ աշխատանք։',
    },
  ],
  en: [
    {
      id: 'base-1',
      title: 'Zangezur Peaks · Signed Fine-Art Print',
      kind: 'print',
      priceAmd: 18000,
      size: '30 × 40 cm',
      medium: 'Archival Cotton Print (300gsm)',
      availability: 'available',
      imageUrl: '/src/assets/images/hero_mural_clean_1797767604284.jpg',
      description: 'Limited numbered edition, hand-signed by Rafayel Atayan.',
    },
    {
      id: 'base-2',
      title: 'Stippled Portrait Study · Original',
      kind: 'original',
      priceAmd: 45000,
      size: '21 × 30 cm (A4)',
      medium: 'Ink & Graphite on Paper',
      availability: 'available',
      imageUrl: 'images/4.jpg',
      description: 'One-of-a-kind hand-stippled original artwork ready for framing.',
    },
  ],
  ru: [
    {
      id: 'base-1',
      title: 'Горы Зангезура · Подписной принт',
      kind: 'print',
      priceAmd: 18000,
      size: '30 × 40 см',
      medium: 'Архивная печать (300 г/м²)',
      availability: 'available',
      imageUrl: '/src/assets/images/hero_mural_clean_1797767604284.jpg',
      description: 'Ограниченный номерной тираж с личной подписью художника.',
    },
    {
      id: 'base-2',
      title: 'Точечный портрет · Оригинал',
      kind: 'original',
      priceAmd: 45000,
      size: '21 × 30 см (A4)',
      medium: 'Тушь и графит на бумаге',
      availability: 'available',
      imageUrl: 'images/4.jpg',
      description: 'Единственный экземпляр, ручная точечная графика.',
    },
  ],
};

const COPY = {
  hy: {
    heading: 'Թղթի վրա գործեր և պրինտներ',
    sub: 'Ձեռք բերեք թղթի վրա ստեղծված օրիգինալ գրաֆիկական աշխատանքներ (սև մատիտ, stippling) կամ ստորագրված տպագիր օրինակներ՝ առաքմամբ ամբողջ Հայաստանում։ Կտավի վրա դեռ չեմ նկարում՝ աշխատում եմ պատերի և թղթի վրա։',
    buyBtn: 'Պատվիրել / Գնել',
    kind: { original: 'Օրիգինալ (թղթի վրա)', print: 'Ստորագրված պրինտ' },
    avail: { available: 'Առկա է', reserved: 'Ամրագրված է', sold: 'Վաճառված է' },
    preset: (title: string, priceLabel: string) =>
      `Ցանկանում եմ ձեռք բերել «${title}» (${priceLabel})։ `,
  },
  en: {
    heading: 'Works on Paper & Prints',
    sub: 'Collect ready-to-ship original drawings on paper (graphite & stippling) or limited hand-signed fine-art prints with delivery across Armenia. I work on walls and paper — not canvas yet.',
    buyBtn: 'Inquire to Buy',
    kind: { original: 'Original on Paper', print: 'Signed Print' },
    avail: { available: 'Available', reserved: 'Reserved', sold: 'Sold' },
    preset: (title: string, priceLabel: string) =>
      `I would like to purchase "${title}" (${priceLabel}). `,
  },
  ru: {
    heading: 'Работы на бумаге и принты',
    sub: 'Приобретите оригинальные рисунки на бумаге (карандаш, stippling) или лимитированные подписные принты с доставкой по всей Армении. На холсте пока не пишу — работаю на стенах и бумаге.',
    buyBtn: 'Купить / Заказать',
    kind: { original: 'Оригинал на бумаге', print: 'Подписной принт' },
    avail: { available: 'В наличии', reserved: 'В резерве', sold: 'Продано' },
    preset: (title: string, priceLabel: string) =>
      `Хочу приобрести работу «${title}» (${priceLabel}). `,
  },
} as const;

interface ShopSectionProps {
  lang: Lang;
  currency: Currency;
  onOrderItem: (type: string, text: string) => void;
  refreshToken: number;
}

export const ShopSection: React.FC<ShopSectionProps> = ({ lang, currency, onOrderItem, refreshToken }) => {
  const t = COPY[lang];
  const [items, setItems] = useState<ShopItemData[]>(BASELINE_ITEMS[lang]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const q = query(collection(db, 'shopItems'), orderBy('createdAt', 'desc'), limit(24));
        const snap = await getDocs(q);
        if (!active) return;
        if (!snap.empty) {
          setItems(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ShopItemData, 'id'>) }))
          );
        } else {
          setItems(BASELINE_ITEMS[lang]);
        }
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.LIST, 'shopItems');
        } catch {
          if (active) setItems(BASELINE_ITEMS[lang]);
        }
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [refreshToken, lang]);

  return (
    <section id="shop" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15">
      <div className="mb-10 max-w-2xl">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
          {t.heading}
        </h2>
        <p className="mt-3 text-[15px] text-[#a6b0c3] leading-relaxed">{t.sub}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => {
          const sold = item.availability === 'sold';
          return (
            <article
              key={item.id}
              className="flex flex-col rounded-2xl overflow-hidden border border-[#6fa3e6]/18 bg-[#0d172a]/90"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#080f1d] relative">
                <ArtworkImage
                  src={item.imageUrl || '/src/assets/images/hero_mural_clean_1797767604284.jpg'}
                  fallbackSrc="/src/assets/images/hero_mural_clean_1797767604284.jpg"
                  alt={item.title}
                  label={item.title}
                  className="w-full h-full object-cover"
                  variant={item.kind === 'original' ? 'drawing' : 'mural'}
                />
                <span
                  className={`arch-keep-light absolute top-3 right-3 px-2.5 py-1 rounded-md text-[11px] font-semibold backdrop-blur-sm ${
                    sold
                      ? 'bg-black/75 text-red-300'
                      : item.availability === 'reserved'
                      ? 'bg-black/75 text-[#ecc474]'
                      : 'bg-[#08101f]/85 text-emerald-300'
                  }`}
                >
                  {t.avail[item.availability]}
                </span>
              </div>

              <div className="p-5 flex flex-col flex-1 gap-2">
                <p className="text-xs text-[#7fb0f0]">
                  {t.kind[item.kind]}
                  {item.size ? ` · ${item.size}` : ''}
                </p>
                <h3 className="text-base font-semibold text-[#f4f2ed]">{item.title}</h3>
                {item.medium && <p className="text-xs text-[#a6b0c3]">{item.medium}</p>}
                {item.description && (
                  <p className="text-xs text-[#a6b0c3] leading-relaxed mt-1">{item.description}</p>
                )}
                <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[#6fa3e6]/14">
                  <div>
                    <span className="text-base font-semibold text-[#ecc474] tabular-nums block">
                      {formatMoney(item.priceAmd, currency)}
                    </span>
                    {currency !== 'AMD' && (
                      <span className="text-[10px] text-[#8f9cb5] tabular-nums">
                        ≈ {item.priceAmd.toLocaleString()} ֏
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={sold}
                    onClick={() => {
                      const label = formatMoney(item.priceAmd, currency);
                      const full =
                        currency !== 'AMD' ? `${label} / ${item.priceAmd.toLocaleString()} ֏` : label;
                      onOrderItem('general', t.preset(item.title, full));
                    }}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#d9a13b] text-[#070b14] text-xs font-semibold hover:bg-[#ecc474] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    {t.buyBtn}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
