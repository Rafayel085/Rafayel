import React, { useEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, Copy, Paintbrush, QrCode, Send, ShieldCheck } from 'lucide-react';
import QRCode from 'qrcode';
import { CONTACT, Lang, PAYMENT_DETAILS, WORKS } from '../data/portfolioData';
import { CompactPaymentStrip } from './PaymentLogos';

interface ClientStudioToolsProps {
  lang: Lang;
  onSendPreset: (type: string, message: string) => void;
}

const DEMO_CODE = 'ATAYAN-DEMO';

export const ClientStudioTools: React.FC<ClientStudioToolsProps> = ({ lang, onSendPreset }) => {
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);

  // Client sketch proofing state
  const [codeInput, setCodeInput] = useState('');
  const [loadedCode, setLoadedCode] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<'A' | 'B'>(() => {
    try {
      return localStorage.getItem('ra_proof_option') === 'B' ? 'B' : 'A';
    } catch {
      return 'A';
    }
  });
  const [approved, setApproved] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ra_proof_approved') === '1';
    } catch {
      return false;
    }
  });
  const [copiedDeposit, setCopiedDeposit] = useState(false);

  useEffect(() => {
    const canvas = qrCanvasRef.current;
    if (!canvas) return;
    QRCode.toCanvas(
      canvas,
      `IDRAM:${PAYMENT_DETAILS.idramId} | ${PAYMENT_DETAILS.recipientName}`,
      {
        width: 112,
        margin: 1,
        color: { dark: '#0b172d', light: '#f6f3ec' },
      },
      () => {}
    );
  }, []);

  const handleLoadProof = () => {
    const c = codeInput.trim().toUpperCase();
    if (!c) return;
    setLoadedCode(c);
  };

  const handleApprove = () => {
    setApproved(true);
    try {
      localStorage.setItem('ra_proof_option', selectedOption);
      localStorage.setItem('ra_proof_approved', '1');
    } catch {
      // ignore storage errors
    }
  };

  const handleCopyDepositNote = () => {
    const note = `Idram ID: ${PAYMENT_DETAILS.idramId} | PayPal ID: ${PAYMENT_DETAILS.paypalId} | Ameriabank AMD: ${PAYMENT_DETAILS.ameriaAmd} | USD: ${PAYMENT_DETAILS.ameriaUsd}`;
    navigator.clipboard?.writeText(note).catch(() => {});
    setCopiedDeposit(true);
    setTimeout(() => setCopiedDeposit(false), 1800);
  };

  return (
    <section id="studio-tools" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15 space-y-6">
      <div className="max-w-2xl">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
          {lang === 'hy'
            ? 'Աշխատանքի ընթացք, էսքիզի հաստատում և ամրագրում'
            : lang === 'ru'
            ? 'Текущая работа, согласование эскиза и предоплата'
            : 'Studio Progress, Sketch Proofing & Deposit'}
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* 1. Work in Progress (Live Studio Card) */}
        <article className="luminous-card rounded-2xl border border-[#6fa3e6]/24 bg-[#0d172a]/90 p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#ecc474]">
            <Paintbrush className="w-4 h-4" />
            <span>
              {lang === 'hy' ? 'Հիմա աշխատում եմ' : lang === 'ru' ? 'Сейчас в работе' : 'Now on the Easel'}
            </span>
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-[#f4f2ed]">
              {lang === 'hy'
                ? 'Դիմանկարների նոր շարք և գրաֆիկա'
                : lang === 'ru'
                ? 'Новая серия портретов (stippling)'
                : 'New Stippling Portrait Series'}
            </h3>
            <p className="mt-1.5 text-xs text-[#a6b0c3] leading-relaxed">
              {lang === 'hy'
                ? 'Աշխատում եմ կետային ստվերանկարման մանրամասների վրա՝ պատրաստ լինելու վերջին փուլում։'
                : lang === 'ru'
                ? 'Проработка финальных светотеней и точечной фактуры на плотной бумаге.'
                : 'Refining fine dot-work shading and contrast details on archival paper.'}
            </p>
          </div>
          <div className="mt-auto space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-[#8f9cb5]">
                {lang === 'hy' ? 'Պատրաստվածություն' : lang === 'ru' ? 'Готовность' : 'Completion'}
              </span>
              <span className="font-semibold text-[#ecc474] tabular-nums">72%</span>
            </div>
            <div className="h-2 rounded-full bg-[#080f1e] overflow-hidden border border-[#6fa3e6]/20">
              <div
                className="h-full rounded-full"
                style={{
                  width: '72%',
                  background: 'linear-gradient(90deg, #d9a13b 0%, #5b93e0 100%)',
                }}
              />
            </div>
            <p className="text-[11px] text-[#7fb0f0]">
              {lang === 'hy' ? 'Փուլ՝ վերջնական մանրամասներ' : lang === 'ru' ? 'Этап: финализация' : 'Stage: Final shading'}
            </p>
          </div>
        </article>

        {/* 2. Client Sketch Proofing Portal */}
        <article className="luminous-card rounded-2xl border border-[#6fa3e6]/24 bg-[#0d172a]/90 p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#7fb0f0]">
            <ShieldCheck className="w-4 h-4" />
            <span>
              {lang === 'hy' ? 'Էսքիզի հաստատում' : lang === 'ru' ? 'Согласование эскиза' : 'Client Sketch Proofing'}
            </span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={24}
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder={DEMO_CODE}
              className="flex-1 h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/24 text-xs uppercase text-[#f4f2ed] focus:outline-none focus:border-[#d9a13b]"
            />
            <button
              type="button"
              onClick={handleLoadProof}
              className="h-9 px-3.5 rounded-lg bg-[#2d62b5] text-[#f4f2ed] text-xs font-semibold whitespace-nowrap"
            >
              {lang === 'hy' ? 'Բացել' : lang === 'ru' ? 'Открыть' : 'Open'}
            </button>
          </div>
          {!loadedCode ? (
            <button
              type="button"
              onClick={() => {
                setCodeInput(DEMO_CODE);
                setLoadedCode(DEMO_CODE);
              }}
              className="text-left text-[11px] text-[#ecc474] hover:underline"
            >
              {lang === 'hy'
                ? `Փորձել օրինակ կոդով՝ ${DEMO_CODE}`
                : lang === 'ru'
                ? `Попробовать демо-код: ${DEMO_CODE}`
                : `Try sample code: ${DEMO_CODE}`}
            </button>
          ) : (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                {(['A', 'B'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setSelectedOption(opt);
                      setApproved(false);
                    }}
                    className={`rounded-lg border p-2 text-left transition-colors ${
                      selectedOption === opt
                        ? 'border-[#d9a13b] bg-[#d9a13b]/16'
                        : 'border-[#6fa3e6]/20 bg-[#080f1e]'
                    }`}
                  >
                    <div className="aspect-[4/3] rounded overflow-hidden mb-1.5 bg-[#060b16]">
                      <img
                        src={opt === 'A' ? WORKS[0].img : WORKS[1].img}
                        alt={`Concept ${opt}`}
                        className="w-full h-full object-cover opacity-90"
                        style={opt === 'B' ? { filter: 'grayscale(0.75) contrast(1.15)' } : undefined}
                      />
                    </div>
                    <span className="font-semibold text-[#f4f2ed]">
                      {lang === 'hy' ? `Տարբերակ ${opt}` : lang === 'ru' ? `Вариант ${opt}` : `Option ${opt}`}
                    </span>
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleApprove}
                  className="flex-1 inline-flex items-center justify-center gap-1 h-9 px-3 rounded-lg bg-[#d9a13b] text-[#fff8eb] font-semibold"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {approved
                    ? lang === 'hy'
                      ? `Հաստատված (${selectedOption})`
                      : lang === 'ru'
                      ? `Утверждено (${selectedOption})`
                      : `Approved (${selectedOption})`
                    : lang === 'hy'
                    ? 'Հաստատել'
                    : lang === 'ru'
                    ? 'Утвердить'
                    : 'Approve'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSendPreset(
                      'general',
                      `${lang === 'hy' ? 'Էսքիզի հաստատում' : lang === 'ru' ? 'Согласование эскиза' : 'Sketch approval'} (${loadedCode}) — ${selectedOption}: `
                    )
                  }
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#6fa3e6]/30 text-[#7fb0f0] hover:border-[#d9a13b]"
                  aria-label="Send decision"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
          <p className="mt-auto text-[11px] text-[#8f9cb5]">
            {lang === 'hy'
              ? 'Պատվերը սկսելուց հետո դուք ստանում եք անհատական կոդ՝ էսքիզները դիտելու համար։'
              : lang === 'ru'
              ? 'После старта заказа вы получите личный код для утверждения эскизов.'
              : 'Clients receive a personal code to compare and approve concept sketches.'}
          </p>
        </article>

        {/* 3. Prepayment / Booking Deposit QR */}
        <article className="luminous-card rounded-2xl border border-[#6fa3e6]/24 bg-[#0d172a]/90 p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#ecc474]">
            <QrCode className="w-4 h-4" />
            <span>
              {lang === 'hy' ? 'Ամրագրման կանխավճար (30%)' : lang === 'ru' ? 'Предоплата брони (30%)' : 'Booking Deposit (30%)'}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <canvas
              ref={qrCanvasRef}
              className="rounded-lg border border-[#ecc474]/40 shrink-0 bg-[#f6f3ec]"
            />
            <div className="space-y-1.5 text-xs text-[#a6b0c3] leading-relaxed">
              <p className="text-[#f4f2ed] font-semibold">Idram ID: {PAYMENT_DETAILS.idramId}</p>
              <p>
                {lang === 'hy'
                  ? '30% կանխավճարով ամրագրում եք աշխատանքի օրերը։ Ուղիղ տվյալները հասանելի են նաև վճարման բաժնում։'
                  : lang === 'ru'
                  ? '30% предоплата закрепляет даты. Полные реквизиты доступны в разделе оплаты.'
                  : 'A 30% deposit locks your dates. Full payment details are available in the Payments tab.'}
              </p>
            </div>
          </div>
          <CompactPaymentStrip lang={lang} />
          <div className="mt-auto flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyDepositNote}
              className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-[#6fa3e6]/30 text-xs font-medium text-[#d6dce8] hover:border-[#d9a13b]"
            >
              {copiedDeposit ? <Check className="w-3.5 h-3.5 text-[#ecc474]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>
                {copiedDeposit
                  ? lang === 'hy'
                    ? 'Պատճենված'
                    : lang === 'ru'
                    ? 'Скопировано'
                    : 'Copied'
                  : lang === 'hy'
                  ? 'Պատճենել տվյալները'
                  : lang === 'ru'
                  ? 'Копировать реквизиты'
                  : 'Copy Details'}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                onSendPreset(
                  'general',
                  lang === 'hy'
                    ? 'Ցանկանում եմ ամրագրել պատվերի օրը 30% կանխավճարով (Idram / Ameriabank / PayPal)։ '
                    : lang === 'ru'
                    ? 'Хочу забронировать дату заказа с предоплатой 30% (Idram / Ameriabank / PayPal). '
                    : 'I would like to lock commission dates with a 30% deposit (Idram / Ameriabank / PayPal). '
                )
              }
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#d9a13b] text-[#fff8eb] text-xs font-semibold"
            >
              <Send className="w-3.5 h-3.5" />
              {lang === 'hy' ? 'Հարցնել' : lang === 'ru' ? 'Запросить' : 'Request'}
            </button>
          </div>
        </article>
      </div>
    </section>
  );
};
