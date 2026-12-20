import React, { useState } from 'react';
import { CheckCircle2, Search } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { Lang } from '../data/portfolioData';
import { db, handleFirestoreError, OperationType, sanitizeId } from '../lib/firebase';

export type OrderStage = 'received' | 'sketch' | 'painting' | 'ready';

export interface TrackedOrderData {
  code: string;
  title: string;
  type: 'mural' | 'portrait' | 'shop';
  status: OrderStage;
  eta?: string;
  note?: string;
}

const STAGES: OrderStage[] = ['received', 'sketch', 'painting', 'ready'];

const COPY = {
  hy: {
    heading: 'Պատվերի կարգավիճակի ստուգում',
    sub: 'Մուտքագրեք ձեզ տրամադրված պատվերի կոդը (օրինակ՝ RA-101)՝ աշխատանքի ընթացիկ փուլը տեսնելու համար։',
    placeholder: 'Օրինակ՝ RA-101',
    checkBtn: 'Ստուգել',
    checking: 'Որոնվում է...',
    notFound: 'Այդ կոդով պատվեր չի գտնվել։ Ստուգեք կոդը կամ գրեք ինձ կապի ձևով։',
    eta: 'Մոտավոր պատրաստման ժամկետ',
    note: 'Նշում',
    stageLabels: {
      received: 'Ստացված',
      sketch: 'Էսքիզ',
      painting: 'Ընթացքում է',
      ready: 'Պատրաստ / Առաքված',
    },
    typeLabels: { mural: 'Որմնանկար', portrait: 'Դիմանկար', shop: 'Պատրաստի գործ' },
  },
  en: {
    heading: 'Order Status Tracker',
    sub: 'Enter your assigned order code (e.g., RA-101) to view the live production stage of your commission.',
    placeholder: 'e.g., RA-101',
    checkBtn: 'Track Order',
    checking: 'Checking...',
    notFound: 'No order found for that code. Double-check the code or contact me below.',
    eta: 'Estimated completion',
    note: 'Artist note',
    stageLabels: {
      received: 'Received',
      sketch: 'Sketch Stage',
      painting: 'In Progress',
      ready: 'Ready / Delivered',
    },
    typeLabels: { mural: 'Mural', portrait: 'Portrait', shop: 'Original / Print' },
  },
  ru: {
    heading: 'Проверка статуса заказа',
    sub: 'Введите выданный вам код заказа (например, RA-101), чтобы увидеть текущий этап работы.',
    placeholder: 'Например, RA-101',
    checkBtn: 'Проверить',
    checking: 'Поиск...',
    notFound: 'Заказ с таким кодом не найден. Проверьте код или свяжитесь со мной ниже.',
    eta: 'Ориентировочная готовность',
    note: 'Комментарий',
    stageLabels: {
      received: 'Получен',
      sketch: 'Эскиз',
      painting: 'В работе',
      ready: 'Готов / Доставлен',
    },
    typeLabels: { mural: 'Мурал', portrait: 'Портрет', shop: 'Готовая работа' },
  },
} as const;

export const OrderTracker: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = COPY[lang];
  const [codeInput, setCodeInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackedOrderData | null>(null);
  const [notFound, setNotFound] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeId(codeInput.toUpperCase());
    if (!cleaned || cleaned.length < 3) {
      setNotFound(true);
      setResult(null);
      return;
    }
    setLoading(true);
    setNotFound(false);
    setResult(null);

    try {
      const snap = await getDoc(doc(db, 'orders', cleaned));
      if (snap.exists()) {
        const d = snap.data() as TrackedOrderData;
        setResult(d);
      } else {
        setNotFound(true);
      }
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.GET, `orders/${cleaned}`);
      } catch {
        setNotFound(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const activeStageIdx = result ? STAGES.indexOf(result.status) : -1;

  return (
    <section
      id="order-tracker"
      className="scroll-mt-24 py-14 md:py-18 border-t border-[#6fa3e6]/15"
    >
      <div className="rounded-2xl border border-[#6fa3e6]/22 bg-[#0d172a]/90 p-6 sm:p-8 max-w-4xl mx-auto">
        <div className="max-w-2xl mb-6">
          <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
            {t.heading}
          </h2>
          <p className="mt-2.5 text-sm sm:text-[15px] text-[#a6b0c3] leading-relaxed">{t.sub}</p>
        </div>

        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            maxLength={24}
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            placeholder={t.placeholder}
            className="flex-1 h-11 px-4 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-sm text-[#f4f2ed] uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal placeholder:text-[#7a879e] focus:outline-none focus:border-[#d9a13b]"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-lg bg-[#d9a13b] text-[#070b14] text-sm font-semibold hover:bg-[#ecc474] disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            <Search className="w-4 h-4" />
            {loading ? t.checking : t.checkBtn}
          </button>
        </form>

        {notFound && (
          <p className="mt-4 text-xs text-[#ecc474] bg-[#d9a13b]/10 border border-[#d9a13b]/30 rounded-lg px-4 py-3">
            {t.notFound}
          </p>
        )}

        {result && (
          <div className="mt-6 pt-6 border-t border-[#6fa3e6]/16 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#7fb0f0] tracking-wider">
                  {result.code} · {t.typeLabels[result.type]}
                </p>
                <h3 className="text-lg font-semibold text-[#f4f2ed] mt-1">{result.title}</h3>
              </div>
              {result.eta && (
                <span className="text-xs text-[#ecc474] tabular-nums">
                  {t.eta}: <strong>{result.eta}</strong>
                </span>
              )}
            </div>

            {/* 4-Stage Progress Track */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {STAGES.map((stage, idx) => {
                const done = idx <= activeStageIdx;
                const current = idx === activeStageIdx;
                return (
                  <div
                    key={stage}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      current
                        ? 'border-[#d9a13b] bg-[#d9a13b]/16'
                        : done
                        ? 'border-[#2d62b5]/60 bg-[#2d62b5]/18'
                        : 'border-[#6fa3e6]/14 bg-[#080f1e]/60 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          done ? 'text-[#ecc474]' : 'text-[#6fa3e6]/40'
                        }`}
                      />
                      <span className="text-xs font-semibold text-[#f4f2ed]">
                        {t.stageLabels[stage]}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {result.note && (
              <p className="text-xs text-[#a6b0c3] leading-relaxed bg-[#080f1e]/70 border border-[#6fa3e6]/14 rounded-lg px-4 py-3">
                <strong className="text-[#f4f2ed]">{t.note}:</strong> {result.note}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
