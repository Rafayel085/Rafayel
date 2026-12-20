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
    { id: 'def-1', monthKey: '2026-12', label: 'Դեկտեմբեր 2026', status: 'limited', note: '1–2 դիմանկարի տեղ' },
    { id: 'def-2', monthKey: '2027-01', label: 'Հունվար 2027', status: 'available', note: 'Բաց դիմանկարների և ինտերիերի համար' },
    { id: 'def-3', monthKey: '2027-02', label: 'Փետրվար 2027', status: 'available', note: 'Բաց նախագծերի պլանավորման համար' },
    { id: 'def-4', monthKey: '2027-03', label: 'Մարտ 2027', status: 'limited', note: 'Ամրագրված է 1 ֆասադային պատ' },
    { id: 'def-5', monthKey: '2027-04', label: 'Ապրիլ 2027', status: 'available', note: 'Գարնանային բացօթյա որմնանկարներ' },
    { id: 'def-6', monthKey: '2027-05', label: 'Մայիս 2027', status: 'available', note: 'Ազատ ամսաթվեր' },
  ],
  en: [
    { id: 'def-1', monthKey: '2026-12', label: 'December 2026', status: 'limited', note: '1–2 portrait slots left' },
    { id: 'def-2', monthKey: '2027-01', label: 'January 2027', status: 'available', note: 'Open for portraits & indoor walls' },
    { id: 'def-3', monthKey: '2027-02', label: 'February 2027', status: 'available', note: 'Open for design & scheduling' },
    { id: 'def-4', monthKey: '2027-03', label: 'March 2027', status: 'limited', note: '1 facade project scheduled' },
    { id: 'def-5', monthKey: '2027-04', label: 'April 2027', status: 'available', note: 'Spring outdoor mural season' },
    { id: 'def-6', monthKey: '2027-05', label: 'May 2027', status: 'available', note: 'Open dates' },
  ],
  ru: [
    { id: 'def-1', monthKey: '2026-12', label: 'Декабрь 2026', status: 'limited', note: '1–2 места на портрет' },
    { id: 'def-2', monthKey: '2027-01', label: 'Январь 2027', status: 'available', note: 'Свободно для портретов и интерьеров' },
    { id: 'def-3', monthKey: '2027-02', label: 'Февраль 2027', status: 'available', note: 'Открыто для планирования проектов' },
    { id: 'def-4', monthKey: '2027-03', label: 'Март 2027', status: 'limited', note: 'Забронирован 1 фасад' },
    { id: 'def-5', monthKey: '2027-04', label: 'Апрель 2027', status: 'available', note: 'Весенний сезон уличных муралов' },
    { id: 'def-6', monthKey: '2027-05', label: 'Май 2027', status: 'available', note: 'Свободные даты' },
  ],
};

const COPY = {
  hy: {
    heading: 'Ազատ օրերի օրացույց',
    sub: 'Տեսեք առաջիկա ամիսների զբաղվածությունը և սեղմեք ազատ ամսվա վրա՝ պատվերը նախապես ամրագրելու համար։',
    reserve: 'Ամրագրել',
    status: { available: 'Ազատ է', limited: 'Սահմանափակ', booked: 'Զբաղված' },
    preset: (lbl: string) => `Ցանկանում եմ ամրագրել պատվեր՝ ${lbl}։ `,
  },
  en: {
    heading: 'Availability Calendar',
    sub: 'Preview open months for murals and portrait commissions, then click any open slot to hold your dates.',
    reserve: 'Book Slot',
    status: { available: 'Available', limited: 'Limited', booked: 'Booked' },
    preset: (lbl: string) => `I would like to reserve a commission slot for ${lbl}. `,
  },
  ru: {
    heading: 'Календарь свободных дат',
    sub: 'Смотрите загрузку на ближайшие месяцы и нажмите на свободный слот, чтобы заранее забронировать заказ.',
    reserve: 'Забронировать',
    status: { available: 'Свободно', limited: 'Ограничено', booked: 'Занято' },
    preset: (lbl: string) => `Хочу забронировать заказ на ${lbl}. `,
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
        <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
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
