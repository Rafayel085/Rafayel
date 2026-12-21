import React, { useRef, useState } from 'react';
import { Briefcase, Camera, Compass, Send, Truck, X } from 'lucide-react';
import { Lang } from '../data/portfolioData';
import { Currency, formatMoney } from '../lib/currency';

interface DiscoveryStudioProps {
  lang: Lang;
  currency: Currency;
  onSendPreset: (type: string, message: string) => void;
  onAttachWallSuggestion: (photoDataUrl: string | null, note: string) => void;
}

type ActiveTab = 'quiz' | 'packages' | 'delivery' | 'wall';

const PACKAGES = [
  {
    id: 'entry',
    priceAmd: 180000,
    area: '4–8 m²',
    days: '2–3',
    hy: {
      title: 'Մուտքի / սրճարանի շեշտ',
      desc: 'Փոքր, հիշվող կոմպոզիցիա մուտքի, բարի կամ սպասասրահի պատի վրա։',
      items: ['Անհատական էսքիզ', 'Դիմացկուն ակրիլային ներկեր', 'Արագ ավարտ՝ մինչև 3 օր'],
    },
    en: {
      title: 'Café Entryway Accent',
      desc: 'A crisp signature piece for a welcoming doorway, bar corner, or waiting area.',
      items: ['Custom concept sketch', 'Durable interior acrylics', 'Fast turnaround (2–3 days)'],
    },
    ru: {
      title: 'Акцент для входа / кафе',
      desc: 'Компактная запоминающаяся роспись для входной зоны, бара или зала ожидания.',
      items: ['Индивидуальный эскиз', 'Стойкий акрил', 'Быстро — до 3 дней'],
    },
  },
  {
    id: 'photo',
    priceAmd: 360000,
    area: '10–20 m²',
    days: '4–6',
    hy: {
      title: 'Ֆոտո-պատ և բրենդային զոնա',
      desc: 'Տպավորիչ պատ, որտեղ հյուրերը լուսանկարվում ու կիսվում են սոցցանցերում։',
      items: ['2 էսքիզի տարբերակ', 'Բարձր մանրամասնություն + լոգոյի ինտեգրում', 'Պաշտպանիչ լաքապատում'],
    },
    en: {
      title: 'Signature Photo-Zone Wall',
      desc: 'An eye-catching feature wall built to attract guest photos and social shares.',
      items: ['2 sketch concepts', 'High detail + subtle brand tie-in', 'Protective clear coat'],
    },
    ru: {
      title: 'Фотозона для бизнеса',
      desc: 'Эффектная стена, рядом с которой гости охотно фотографируются для соцсетей.',
      items: ['2 варианта эскиза', 'Высокая детализация + бренд', 'Защитное покрытие'],
    },
  },
  {
    id: 'facade',
    priceAmd: 720000,
    area: '25–55 m²',
    days: '7–14',
    hy: {
      title: 'Բացօթյա ֆասադ և մեծ պատ',
      desc: 'Ամբողջական փողոցային որմնանկար բիզնեսի, շենքի կամ համայնքային տարածքի համար։',
      items: ['Պատի նախապատրաստում և գրունտ', 'UV/եղանակակայուն ներկեր', 'QR ցուցանակ կայքի հղումով'],
    },
    en: {
      title: 'Full Exterior Facade Mural',
      desc: 'Large-scale weatherproof street mural for storefronts, buildings, or public spaces.',
      items: ['Surface prep & priming', 'UV & weather-resistant pigments', 'Printed QR story plaque'],
    },
    ru: {
      title: 'Полноценный фасадный мурал',
      desc: 'Крупная уличная роспись для бизнеса, зданий и общественных пространств.',
      items: ['Грунтовка и подготовка', 'UV-стойкие фасадные краски', 'QR-табличка рядом с работой'],
    },
  },
] as const;

const DELIVERY_ZONES = [
  { id: 'kajaran', costAmd: 0, days: '1', hy: 'Քաջարան', en: 'Kajaran', ru: 'Каджаран', noteHy: 'Անվճար հանձնում ձեռքից ձեռք', noteEn: 'Free local hand delivery', noteRu: 'Бесплатная передача лично' },
  { id: 'kapan', costAmd: 1500, days: '1–2', hy: 'Կապան', en: 'Kapan', ru: 'Капан', noteHy: 'Արագ առաքում կամ անձամբ փոխանցում', noteEn: 'Fast courier or handoff', noteRu: 'Быстрая передача / курьер' },
  { id: 'goris', costAmd: 2500, days: '2–3', hy: 'Գորիս / Սիսիան', en: 'Goris / Sisian', ru: 'Горис / Сисиан', noteHy: 'Պաշտպանիչ փաթեթավորմամբ', noteEn: 'Protective rigid packaging', noteRu: 'В защитной упаковке' },
  { id: 'yerevan', costAmd: 3000, days: '2–4', hy: 'Երևան', en: 'Yerevan', ru: 'Ереван', noteHy: 'Ամուր տուբուսով՝ առաքմամբ', noteEn: 'Protected tube courier', noteRu: 'В прочном тубусе' },
  { id: 'regions', costAmd: 3500, days: '3–5', hy: 'ՀՀ այլ մարզեր', en: 'Other Armenia Regions', ru: 'Другие регионы Армении', noteHy: 'Հայփոստ կամ տրանսպորտային առաքում', noteEn: 'HayPost or regional courier', noteRu: 'Почта или доставка' },
  { id: 'world', costAmd: 16000, days: '10–21', hy: 'Արտասահման (Եվրոպա, ԱՄՆ, ՌԴ)', en: 'Worldwide (EU, US, RU)', ru: 'Международная (ЕС, США, РФ)', noteHy: 'Ավիաառաքում պաշտպանիչ տուբուսով և հետևման կոդով', noteEn: 'Tracked air shipping in rigid tube', noteRu: 'Авиадоставка в тубусе с трек-кодом' },
] as const;

export const DiscoveryStudio: React.FC<DiscoveryStudioProps> = ({
  lang,
  currency,
  onSendPreset,
  onAttachWallSuggestion,
}) => {
  const [tab, setTab] = useState<ActiveTab>('quiz');

  // Quiz state
  const [purpose, setPurpose] = useState<'wall' | 'gift' | 'business'>('wall');
  const [style, setStyle] = useState<'color' | 'pencil' | 'bold'>('color');
  const [scale, setScale] = useState<'small' | 'medium' | 'large'>('medium');

  // Delivery state
  const [zoneId, setZoneId] = useState<string>('yerevan');

  // Suggest blank wall state
  const wallFileRef = useRef<HTMLInputElement>(null);
  const [wallAddress, setWallAddress] = useState('');
  const [wallNote, setWallNote] = useState('');
  const [wallPhoto, setWallPhoto] = useState<string | null>(null);

  const quizResult = (() => {
    if (purpose === 'gift' || style === 'pencil') {
      const size = scale === 'large' ? 'A2 (42×59 cm)' : scale === 'small' ? 'A4 (21×30 cm)' : 'A3 (30×42 cm)';
      return {
        type: 'portrait',
        title:
          lang === 'hy'
            ? `Մատիտով կամ Stippling դիմանկար թղթի վրա — ${size}`
            : lang === 'ru'
            ? `Портрет карандашом / Stippling на бумаге — ${size}`
            : `Pencil or Stippling Portrait on Paper — ${size}`,
        desc:
          lang === 'hy'
            ? 'Ամենաանձնական տարբերակը՝ ձեռքով արված գրաֆիկական աշխատանք խիտ թղթի վրա (ոչ կտավ)։ Հարմար է նվերի և սենյակի պատի շրջանակի համար։'
            : lang === 'ru'
            ? 'Самый личный вариант — ручная графика на плотной бумаге (не холст). Идеально для подарка и рамы.'
            : 'Hand-drawn graphite or ink stippling on archival paper (not canvas) — ideal for gifts and framed walls.',
      };
    }
    if (purpose === 'business') {
      return {
        type: 'mural',
        title:
          lang === 'hy'
            ? scale === 'large'
              ? 'Ֆասադային բրենդային որմնանկար (25+ քմ)'
              : 'Բիզնեսի ֆոտո-պատ և մուտքի որմնանկար (6–18 քմ)'
            : lang === 'ru'
            ? scale === 'large'
              ? 'Фасадный брендовый мурал (25+ м²)'
              : 'Фотозона и входной мурал (6–18 м²)'
            : scale === 'large'
            ? 'Full Exterior Branded Facade (25+ m²)'
            : 'Signature Photo-Zone Mural (6–18 m²)',
        desc:
          lang === 'hy'
            ? 'Գրավում է հաճախորդների ուշադրությունը, դարձնում տարածքը ճանաչելի և ստեղծում լուսանկարվելու կետ։'
            : lang === 'ru'
            ? 'Привлекает клиентов, делает бренд узнаваемым и создаёт точку для фотографий.'
            : 'Attracts foot traffic, makes your space instantly recognizable, and drives organic photos.',
      };
    }
    return {
      type: 'mural',
      title:
        lang === 'hy'
          ? scale === 'large'
            ? 'Մեծ բացօթյա որմնանկար (20+ քմ)'
            : 'Ստուդիո / բակային որմնանկար (5–15 քմ)'
          : lang === 'ru'
          ? scale === 'large'
            ? 'Крупный уличный мурал (20+ м²)'
            : 'Дворовой или интерьерный мурал (5–15 м²)'
          : scale === 'large'
          ? 'Large Exterior Street Mural (20+ m²)'
          : 'Courtyard or Interior Mural (5–15 m²)',
      desc:
        lang === 'hy'
          ? 'Եղանակակայուն ներկերով պաշտպանված ստեղծագործություն՝ հարմարեցված պատի լուսավորությանն ու միջավայրին։'
          : lang === 'ru'
          ? 'Стойкая к погоде роспись, подобранная под освещение и архитектуру стены.'
          : 'Weather-sealed mural work tailored to the wall lighting and surrounding architecture.',
    };
  })();

  const activeZone = DELIVERY_ZONES.find((z) => z.id === zoneId) || DELIVERY_ZONES[0];

  const handleWallPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setWallPhoto(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const tabs: Array<{ id: ActiveTab; label: string; Icon: React.FC<{ className?: string }> }> = [
    { id: 'quiz', label: lang === 'hy' ? 'Ոճի թեստ' : lang === 'ru' ? 'Тест стиля' : 'Style Quiz', Icon: Compass },
    { id: 'packages', label: lang === 'hy' ? 'Բիզնես փաթեթներ' : lang === 'ru' ? 'Для бизнеса' : 'Business', Icon: Briefcase },
    { id: 'delivery', label: lang === 'hy' ? 'Առաքում' : lang === 'ru' ? 'Доставка' : 'Delivery', Icon: Truck },
    { id: 'wall', label: lang === 'hy' ? 'Ազատ պատ' : lang === 'ru' ? 'Свободная стена' : 'Suggest Wall', Icon: Camera },
  ];

  return (
    <section id="discovery-studio" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
            {lang === 'hy'
              ? 'Պատվերի օգնական, փաթեթներ և առաքում'
              : lang === 'ru'
              ? 'Подбор стиля, бизнес-пакеты и доставка'
              : 'Style Finder, Business Packages & Delivery'}
          </h2>
          <p className="mt-2.5 text-[15px] text-[#a6b0c3] leading-relaxed">
            {lang === 'hy'
              ? 'Գտեք ճիշտ ձևաչափը 3 հարցով, դիտեք բիզնեսի պատրաստի առաջարկները, ստուգեք դիմանկարի առաքումը կամ առաջարկեք ազատ պատ։'
              : lang === 'ru'
              ? 'Подберите формат за 3 вопроса, изучите пакеты для бизнеса, проверьте доставку портретов или предложите стену.'
              : 'Find the right format in 3 clicks, browse business mural packages, check portrait shipping, or suggest a blank wall.'}
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0d172a] border border-[#6fa3e6]/22 self-start">
          {tabs.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                tab === id ? 'bg-[#2d62b5] text-[#f4f2ed]' : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="luminous-card rounded-2xl border border-[#6fa3e6]/24 bg-[#0d172a]/90 p-5 sm:p-7">
        {tab === 'quiz' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 items-start">
            <div className="space-y-5 text-xs">
              <div>
                <p className="text-[#a6b0c3] mb-2">
                  {lang === 'hy' ? '1. Ինչի՞ համար է աշխատանքը' : lang === 'ru' ? '1. Для чего работа?' : '1. What is this artwork for?'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'wall', l: lang === 'hy' ? 'Տան / բակի պատ' : lang === 'ru' ? 'Стена / двор' : 'Home / Yard Wall' },
                    { id: 'gift', l: lang === 'hy' ? 'Նվեր (դիմանկար)' : lang === 'ru' ? 'Подарок (портрет)' : 'Gift Portrait' },
                    { id: 'business', l: lang === 'hy' ? 'Սրճարան / բիզնես' : lang === 'ru' ? 'Кафе / бизнес' : 'Café / Business' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPurpose(opt.id as typeof purpose)}
                      className={`py-2.5 px-3 rounded-lg border font-medium transition-colors ${
                        purpose === opt.id
                          ? 'border-[#d9a13b] bg-[#d9a13b]/18 text-[#f4f2ed]'
                          : 'border-[#6fa3e6]/20 bg-[#080f1e]/75 text-[#a6b0c3] hover:text-[#f4f2ed]'
                      }`}
                    >
                      {opt.l}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[#a6b0c3] mb-2">
                  {lang === 'hy' ? '2. Նախընտրելի տրամադրություն' : lang === 'ru' ? '2. Предпочтительный стиль' : '2. Preferred mood'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'color', l: lang === 'hy' ? 'Վառ գույներ' : lang === 'ru' ? 'Яркий цвет' : 'Vibrant Color' },
                    { id: 'pencil', l: lang === 'hy' ? 'Մատիտ / սև-սպիտակ' : lang === 'ru' ? 'Карандаш / ч-б' : 'Graphite / B&W' },
                    { id: 'bold', l: lang === 'hy' ? 'Համարձակ փողոցային' : lang === 'ru' ? 'Уличный стиль' : 'Bold Street Art' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setStyle(opt.id as typeof style)}
                      className={`py-2.5 px-3 rounded-lg border font-medium transition-colors ${
                        style === opt.id
                          ? 'border-[#d9a13b] bg-[#d9a13b]/18 text-[#f4f2ed]'
                          : 'border-[#6fa3e6]/20 bg-[#080f1e]/75 text-[#a6b0c3] hover:text-[#f4f2ed]'
                      }`}
                    >
                      {opt.l}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[#a6b0c3] mb-2">
                  {lang === 'hy' ? '3. Մասշտաբ / չափս' : lang === 'ru' ? '3. Масштаб / размер' : '3. Desired scale'}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'small', l: lang === 'hy' ? 'Կոմպակտ' : lang === 'ru' ? 'Компактный' : 'Compact' },
                    { id: 'medium', l: lang === 'hy' ? 'Միջին' : lang === 'ru' ? 'Средний' : 'Medium' },
                    { id: 'large', l: lang === 'hy' ? 'Խոշոր' : lang === 'ru' ? 'Крупный' : 'Large' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setScale(opt.id as typeof scale)}
                      className={`py-2.5 px-3 rounded-lg border font-medium transition-colors ${
                        scale === opt.id
                          ? 'border-[#d9a13b] bg-[#d9a13b]/18 text-[#f4f2ed]'
                          : 'border-[#6fa3e6]/20 bg-[#080f1e]/75 text-[#a6b0c3] hover:text-[#f4f2ed]'
                      }`}
                    >
                      {opt.l}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#ecc474]/35 bg-[#080f1e]/85 p-5 space-y-3">
              <p className="text-[11px] font-semibold text-[#ecc474]">
                {lang === 'hy' ? 'Առաջարկվող տարբերակը' : lang === 'ru' ? 'Рекомендация' : 'Recommended Format'}
              </p>
              <h3 className="font-display text-lg font-semibold text-[#f4f2ed]">{quizResult.title}</h3>
              <p className="text-sm text-[#a6b0c3] leading-relaxed">{quizResult.desc}</p>
              <button
                type="button"
                onClick={() => onSendPreset(quizResult.type, `${quizResult.title} — `)}
                className="mt-2 inline-flex items-center justify-center gap-2 w-full h-10 px-4 rounded-lg bg-[#d9a13b] text-[#fff8eb] text-xs font-semibold transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                {lang === 'hy' ? 'Պատվիրել այս տարբերակով' : lang === 'ru' ? 'Заказать этот вариант' : 'Start This Commission'}
              </button>
            </div>
          </div>
        )}

        {tab === 'packages' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PACKAGES.map((pkg) => {
              const info = pkg[lang];
              return (
                <article
                  key={pkg.id}
                  className="flex flex-col rounded-xl border border-[#6fa3e6]/20 bg-[#080f1e]/80 p-5 gap-3"
                >
                  <div className="flex items-baseline justify-between gap-2 text-xs text-[#7fb0f0]">
                    <span>{pkg.area}</span>
                    <span className="tabular-nums">
                      {pkg.days} {lang === 'hy' ? 'օր' : lang === 'ru' ? 'дн.' : 'days'}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#f4f2ed]">{info.title}</h3>
                  <p className="text-xl font-semibold text-[#ecc474] tabular-nums">
                    {formatMoney(pkg.priceAmd, currency)}+
                  </p>
                  <p className="text-xs text-[#a6b0c3] leading-relaxed">{info.desc}</p>
                  <ul className="space-y-1.5 text-xs text-[#d6dce8] pt-2 border-t border-[#6fa3e6]/14">
                    {info.items.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() =>
                      onSendPreset(
                        'mural',
                        `${info.title} (${pkg.area}, ~${formatMoney(pkg.priceAmd, currency)}+) — `
                      )
                    }
                    className="mt-auto inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-[#d9a13b] text-[#fff8eb] text-xs font-semibold transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {lang === 'hy' ? 'Ընտրել փաթեթը' : lang === 'ru' ? 'Выбрать пакет' : 'Select Package'}
                  </button>
                </article>
              );
            })}
          </div>
        )}

        {tab === 'delivery' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6 items-start">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {DELIVERY_ZONES.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setZoneId(z.id)}
                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-left transition-colors ${
                    zoneId === z.id
                      ? 'border-[#d9a13b] bg-[#d9a13b]/18 text-[#f4f2ed]'
                      : 'border-[#6fa3e6]/20 bg-[#080f1e]/75 text-[#a6b0c3] hover:text-[#f4f2ed]'
                  }`}
                >
                  <span className="font-medium">{z[lang]}</span>
                  <span className="tabular-nums text-[#ecc474] font-semibold">
                    {z.costAmd === 0 ? (lang === 'hy' ? 'Անվճար' : lang === 'ru' ? 'Бесплатно' : 'Free') : formatMoney(z.costAmd, currency)}
                  </span>
                </button>
              ))}
            </div>
            <div className="rounded-xl border border-[#6fa3e6]/24 bg-[#080f1e]/85 p-5 space-y-3">
              <p className="text-xs text-[#7fb0f0]">{activeZone[lang]}</p>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-2xl font-semibold text-[#ecc474] tabular-nums">
                  {activeZone.costAmd === 0
                    ? lang === 'hy'
                      ? 'Անվճար'
                      : lang === 'ru'
                      ? 'Бесплатно'
                      : 'Free'
                    : formatMoney(activeZone.costAmd, currency)}
                </span>
                <span className="text-xs text-[#d6dce8] tabular-nums">
                  {activeZone.days} {lang === 'hy' ? 'աշխ․ օր' : lang === 'ru' ? 'дн.' : 'days'}
                </span>
              </div>
              <p className="text-xs text-[#a6b0c3] leading-relaxed">
                {lang === 'hy' ? activeZone.noteHy : lang === 'ru' ? activeZone.noteRu : activeZone.noteEn}
              </p>
              <button
                type="button"
                onClick={() =>
                  onSendPreset(
                    'portrait',
                    `${lang === 'hy' ? 'Դիմանկար առաքումով՝' : lang === 'ru' ? 'Портрет с доставкой:' : 'Portrait with delivery to'} ${activeZone[lang]} (${activeZone.days}d) — `
                  )
                }
                className="inline-flex items-center justify-center gap-2 w-full h-10 px-4 rounded-lg bg-[#d9a13b] text-[#fff8eb] text-xs font-semibold transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                {lang === 'hy' ? 'Պատվիրել այս առաքմամբ' : lang === 'ru' ? 'Заказать с доставкой' : 'Order with Shipping'}
              </button>
            </div>
          </div>
        )}

        {tab === 'wall' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-6 items-start">
            <div className="space-y-3 text-xs">
              <p className="text-sm text-[#d6dce8] leading-relaxed">
                {lang === 'hy'
                  ? 'Գիտե՞ք որևէ քաղաքում դատարկ պատ, որը արժի կենդանացնել որմնանկարով։ Ուղարկեք հասցեն ու լուսանկարը։'
                  : lang === 'ru'
                  ? 'Знаете пустую стену, которую стоит превратить в мурал? Поделитесь адресом и фотографией.'
                  : 'Know a blank public wall that deserves a mural? Share the location and a quick photo.'}
              </p>
              <input
                type="text"
                maxLength={140}
                value={wallAddress}
                onChange={(e) => setWallAddress(e.target.value)}
                placeholder={lang === 'hy' ? 'Հասցե կամ տեղանք (օր․ Երևան, կամ այլ քաղաք)' : lang === 'ru' ? 'Адрес или ориентир' : 'Street address or landmark'}
                className="w-full h-10 px-3.5 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed] placeholder:text-[#8f9cb5] focus:outline-none focus:border-[#d9a13b]"
              />
              <textarea
                rows={3}
                maxLength={400}
                value={wallNote}
                onChange={(e) => setWallNote(e.target.value)}
                placeholder={lang === 'hy' ? 'Կարճ նկարագրություն կամ գաղափար…' : lang === 'ru' ? 'Короткое описание или идея…' : 'Short note or mural idea…'}
                className="w-full p-3.5 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed] placeholder:text-[#8f9cb5] focus:outline-none focus:border-[#d9a13b] resize-y"
              />
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  ref={wallFileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleWallPhoto}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => wallFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#6fa3e6]/30 text-[#7fb0f0] hover:border-[#d9a13b]/60 hover:text-[#ecc474] transition-colors"
                >
                  <Camera className="w-3.5 h-3.5" />
                  {lang === 'hy' ? 'Ավելացնել պատի նկար' : lang === 'ru' ? 'Прикрепить фото стены' : 'Attach Wall Photo'}
                </button>
                <button
                  type="button"
                  disabled={!wallAddress.trim()}
                  onClick={() => {
                    const msg =
                      lang === 'hy'
                        ? `Առաջարկվող ազատ պատ՝ ${wallAddress.trim()}\n${wallNote.trim() ? `Նկարագրություն՝ ${wallNote.trim()}\n` : ''}`
                        : lang === 'ru'
                        ? `Предложенная стена: ${wallAddress.trim()}\n${wallNote.trim() ? `Описание: ${wallNote.trim()}\n` : ''}`
                        : `Suggested blank wall: ${wallAddress.trim()}\n${wallNote.trim() ? `Notes: ${wallNote.trim()}\n` : ''}`;
                    onAttachWallSuggestion(wallPhoto, msg);
                  }}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#d9a13b] text-[#fff8eb] font-semibold disabled:opacity-50 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  {lang === 'hy' ? 'Ուղարկել առաջարկը' : lang === 'ru' ? 'Отправить предложение' : 'Send Suggestion'}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-dashed border-[#6fa3e6]/28 bg-[#080f1e]/60 aspect-[16/10] flex items-center justify-center overflow-hidden relative">
              {wallPhoto ? (
                <>
                  <img src={wallPhoto} alt="Suggested wall preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setWallPhoto(null)}
                    aria-label="Remove photo"
                    className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-[#081020]/80 border border-white/25 text-white flex items-center justify-center"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <div className="text-center p-4 text-xs text-[#8f9cb5]">
                  <Camera className="w-6 h-6 mx-auto mb-2 opacity-60 text-[#7fb0f0]" />
                  <p>
                    {lang === 'hy'
                      ? 'Այստեղ կերևա առաջարկվող պատի նախադիտումը'
                      : lang === 'ru'
                      ? 'Здесь появится фото стены'
                      : 'Wall photo preview appears here'}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
