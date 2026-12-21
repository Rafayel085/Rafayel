import React, { useEffect, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { Lang } from '../data/portfolioData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export interface BookingSlotData {
  id: string;
  monthKey: string;
  label: string;
  status: 'available' | 'limited' | 'booked';
  note?: string;
}

const DEFAULT_SLOTS: Record<Lang, BookingSlotData[]> = {
  hy: [
    { id: 'def-1', monthKey: '2026-12', label: 'Դեկտեմբեր 2026', status: 'limited', note: 'Նախագծերի քննարկում և հարցումներ' },
    { id: 'def-2', monthKey: '2027-01', label: 'Հունվար 2027', status: 'booked', note: 'Ժամանակավորապես զբաղված է' },
    { id: 'def-3', monthKey: '2027-02', label: 'Փետրվար 2027', status: 'booked', note: 'Ժամանակավորապես զբաղված է' },
    { id: 'def-4', monthKey: '2027-03', label: 'Մարտ 2027', status: 'booked', note: 'Ժամանակավորապես զբաղված է' },
    { id: 'def-5', monthKey: '2027-04', label: 'Ապրիլ 2027', status: 'booked', note: 'Ժամանակավորապես զբաղված է' },
    { id: 'def-6', monthKey: '2027-05', label: 'Մայիս 2027', status: 'booked', note: 'Ժամանակավորապես զբաղված է' },
  ],
  en: [
    { id: 'def-1', monthKey: '2026-12', label: 'December 2026', status: 'limited', note: 'Inquiries & project planning' },
    { id: 'def-2', monthKey: '2027-01', label: 'January 2027', status: 'booked', note: 'Temporarily unavailable' },
    { id: 'def-3', monthKey: '2027-02', label: 'February 2027', status: 'booked', note: 'Temporarily unavailable' },
    { id: 'def-4', monthKey: '2027-03', label: 'March 2027', status: 'booked', note: 'Temporarily unavailable' },
    { id: 'def-5', monthKey: '2027-04', label: 'April 2027', status: 'booked', note: 'Temporarily unavailable' },
    { id: 'def-6', monthKey: '2027-05', label: 'May 2027', status: 'booked', note: 'Temporarily unavailable' },
  ],
  ru: [
    { id: 'def-1', monthKey: '2026-12', label: 'Декабрь 2026', status: 'limited', note: 'Обсуждение и планирование' },
    { id: 'def-2', monthKey: '2027-01', label: 'Январь 2027', status: 'booked', note: 'Временно недоступно' },
    { id: 'def-3', monthKey: '2027-02', label: 'Февраль 2027', status: 'booked', note: 'Временно недоступно' },
    { id: 'def-4', monthKey: '2027-03', label: 'Март 2027', status: 'booked', note: 'Временно недоступно' },
    { id: 'def-5', monthKey: '2027-04', label: 'Апрель 2027', status: 'booked', note: 'Временно недоступно' },
    { id: 'def-6', monthKey: '2027-05', label: 'Май 2027', status: 'booked', note: 'Временно недоступно' },
  ],
};

const COPY = {
  hy: {
    heading: 'Ժամանակացույց և ամրագրում',
    sub: 'Տեսեք առաջիկա ամիսների կարգավիճակը։ Նոր պատվերների ժամանակացույցը թարմացվում է ըստ հասանելիության։',
    reserve: 'Հարցնել',
    status: { available: 'Ազատ է', limited: 'Սահմանափակ', booked: 'Զբաղված' },
    preset: (lbl: string) => `Ցանկանում եմ քննարկել պատվեր՝ ${lbl}։ `,
  },
  en: {
    heading: 'Schedule & Availability',
    sub: 'Preview the current status for upcoming months. Dates are updated directly as availability changes.',
    reserve: 'Inquire',
    status: { available: 'Available', limited: 'Limited', booked: 'Unavailable' },
    preset: (lbl: string) => `I would like to inquire about a commission for ${lbl}. `,
  },
  ru: {
    heading: 'График и доступность',
    sub: 'Актуальный статус ближайших месяцев. Даты обновляются по мере доступности.',
    reserve: 'Спросить',
    status: { available: 'Свободно', limited: 'Ограничено', booked: 'Занято' },
    preset: (lbl: string) => `Хочу уточнить заказ на ${lbl}. `,
  },
} as const;

interface BookingCalendarProps {
  lang: Lang;
  onReserve: (type: string, text: string) => void;
  refreshToken: number;
}

export const BookingCalendar: React.FC<BookingCalendarProps> = ({
  lang,
  onReserve,
  refreshToken,
}) => {
  const t = COPY[lang];
  const [slots, setSlots] = useState<BookingSlotData[]>(DEFAULT_SLOTS[lang]);
  const [usingDb, setUsingDb] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const q = query(collection(db, 'bookings'), orderBy('monthKey', 'asc'), limit(12));
        const snap = await getDocs(q);
        if (!active) return;
        if (!snap.empty) {
          setUsingDb(true);
          setSlots(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingSlotData, 'id'>) }))
          );
        } else {
          setUsingDb(false);
          setSlots(DEFAULT_SLOTS[lang]);
        }
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.LIST, 'bookings');
        } catch {
          if (active && !usingDb) setSlots(DEFAULT_SLOTS[lang]);
        }
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [refreshToken, lang]);

  return (
    <section
      id="calendar"
      className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15"
    >
      <div className="mb-10 max-w-2xl">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
          {t.heading}
        </h2>
        <p className="mt-3 text-[15px] text-[#a6b0c3] leading-relaxed">{t.sub}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {slots.map((slot) => {
          const isBooked = slot.status === 'booked';
          const isLimited = slot.status === 'limited';
          return (
            <article
              key={slot.id}
              className="flex flex-col rounded-2xl border border-[#6fa3e6]/18 bg-[#0d172a]/90 p-5 gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[#7fb0f0]">
                  <CalendarDays className="w-3.5 h-3.5" />
                  {slot.monthKey}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    isBooked
                      ? 'text-red-300'
                      : isLimited
                      ? 'text-[#ecc474]'
                      : 'text-emerald-300'
                  }`}
                >
                  {t.status[slot.status]}
                </span>
              </div>
              <h3 className="text-base font-semibold text-[#f4f2ed]">{slot.label}</h3>
              {slot.note && <p className="text-xs text-[#a6b0c3] leading-relaxed">{slot.note}</p>}
              {!isBooked && (
                <button
                  type="button"
                  onClick={() => onReserve('mural', t.preset(slot.label))}
                  className="mt-auto self-start inline-flex items-center h-8 px-3.5 rounded-lg border border-[#d9a13b]/45 text-xs font-medium text-[#ecc474] hover:bg-[#d9a13b] hover:text-[#070b14] transition-colors"
                >
                  {t.reserve}
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};
