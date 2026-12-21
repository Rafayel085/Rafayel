import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  CreditCard,
  ExternalLink,
  FileText,
  Gift,
  Handshake,
  History,
  Send,
  ShieldCheck,
  Users,
  Video,
  Wrench,
  X,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { CONTACT, Lang, PAYMENT_DETAILS } from '../data/portfolioData';
import { Currency, formatMoney } from '../lib/currency';
import { PAYMENT_WALLETS } from './PaymentLogos';

interface ClientHubSectionProps {
  lang: Lang;
  currency: Currency;
  onSendPreset: (type: string, message: string) => void;
}

type HubTab = 'payments' | 'consult' | 'business' | 'gift' | 'history';
type PolicyKind = 'privacy' | 'terms' | 'refund' | null;

export const ClientHubSection: React.FC<ClientHubSectionProps> = ({
  lang,
  currency,
  onSendPreset,
}) => {
  const [tab, setTab] = useState<HubTab>('payments');
  const [payMethod, setPayMethod] = useState<string>('idram');
  const [walletGroup, setWalletGroup] = useState<'am' | 'intl'>('am');
  const [showAllAm, setShowAllAm] = useState(false);
  const [openedHint, setOpenedHint] = useState<string | null>(null);
  const [projectAmountAmd, setProjectAmountAmd] = useState(240000);
  const [months, setMonths] = useState(3);
  const [clientName, setClientName] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyDetail = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedId(key);
    setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 1800);
  };

  // Consultation / site visit
  const [consultKind, setConsultKind] = useState<'video' | 'site'>('video');
  const [consultDate, setConsultDate] = useState('');

  // Gift card balance & referral
  const [giftCode, setGiftCode] = useState('');
  const [giftResult, setGiftResult] = useState<string | null>(null);
  const [partnerName, setPartnerName] = useState('');

  // Policies modal
  const [policy, setPolicy] = useState<PolicyKind>(null);

  useEffect(() => {
    const onOpenPolicy = (ev: Event) => {
      const detail = (ev as CustomEvent<PolicyKind>).detail;
      if (detail === 'privacy' || detail === 'terms' || detail === 'refund') {
        setPolicy(detail);
      }
    };
    window.addEventListener('ra-open-policy', onOpenPolicy);
    return () => window.removeEventListener('ra-open-policy', onOpenPolicy);
  }, []);

  // Local client order history
  const [savedOrders] = useState<Array<{ id: string; title: string; date: string; status: string }>>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('ra_client_history') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const installmentAmd = Math.ceil(projectAmountAmd / months);
  const amWallets = PAYMENT_WALLETS.filter((w) => w.group === 'am');
  const intlWallets = PAYMENT_WALLETS.filter((w) => w.group === 'intl');
  const primaryAmIds = ['idram', 'ameriabank', 'telcell', 'easypay', 'arca', 'idbank'];
  const visibleAmWallets = showAllAm
    ? amWallets
    : amWallets.filter((w) => primaryAmIds.includes(w.id));
  const hiddenAmCount = amWallets.length - primaryAmIds.length;
  const displayedWallets = walletGroup === 'am' ? visibleAmWallets : intlWallets;
  const selectedWallet = PAYMENT_WALLETS.find((w) => w.id === payMethod) || PAYMENT_WALLETS[0];

  const selectedAccount = (() => {
    if (selectedWallet.id === 'idram' || selectedWallet.id === 'idbank') {
      return { label: 'Idram ID', value: PAYMENT_DETAILS.idramId };
    }
    if (['paypal', 'visa', 'mastercard', 'applepay', 'googlepay'].includes(selectedWallet.id)) {
      return { label: 'PayPal ID', value: PAYMENT_DETAILS.paypalId };
    }
    if (selectedWallet.id === 'swift') {
      return { label: 'Ameriabank USD', value: PAYMENT_DETAILS.ameriaUsd };
    }
    return { label: 'Ameriabank AMD', value: PAYMENT_DETAILS.ameriaAmd };
  })();

  const handleLaunchPayment = () => {
    navigator.clipboard?.writeText(selectedAccount.value).catch(() => {});
    setOpenedHint(
      lang === 'hy'
        ? `${selectedAccount.label}-ը պատճենվեց (${selectedAccount.value})։ Բացվում է ${selectedWallet.name}-ը։`
        : lang === 'ru'
        ? `${selectedAccount.label} скопирован (${selectedAccount.value}). Открывается ${selectedWallet.name}.`
        : `${selectedAccount.label} copied (${selectedAccount.value}). Opening ${selectedWallet.name}.`
    );
    setTimeout(() => setOpenedHint(null), 5000);
  };

  const downloadInvoicePdf = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('RAFAYEL ATAYAN — COMMISSION INVOICE', 18, 24);
    doc.setFontSize(11);
    doc.text(`Date: ${new Date().toISOString().slice(0, 10)}`, 18, 36);
    doc.text(`Client: ${clientName.trim() || 'Client'}`, 18, 44);
    doc.text(`Project: ${projectTitle.trim() || 'Mural / Portrait Commission'}`, 18, 52);
    const walletName = PAYMENT_WALLETS.find((w) => w.id === payMethod)?.name || payMethod.toUpperCase();
    doc.text(`Payment Method Preference: ${walletName}`, 18, 60);
    doc.text(`Total Estimate: ${formatMoney(projectAmountAmd, currency)} (${projectAmountAmd.toLocaleString()} AMD)`, 18, 70);
    doc.text(`Installment Plan (${months}x): ${formatMoney(installmentAmd, currency)} per payment`, 18, 78);
    doc.text(`Contact: ${CONTACT.email} | ${CONTACT.siteUrl}`, 18, 94);
    doc.text(`Idram ID: ${PAYMENT_DETAILS.idramId} | PayPal ID: ${PAYMENT_DETAILS.paypalId}`, 18, 106);
    doc.text(`Ameriabank AMD: ${PAYMENT_DETAILS.ameriaAmd} | USD: ${PAYMENT_DETAILS.ameriaUsd}`, 18, 115);
    doc.text(`Recipient: ${PAYMENT_DETAILS.recipientName}`, 18, 124);
    doc.save('atayanart-invoice.pdf');
  };

  const downloadContractPdf = () => {
    const doc = new jsPDF();
    doc.setFontSize(17);
    doc.text('ART COMMISSION AGREEMENT (DRAFT)', 18, 24);
    doc.setFontSize(11);
    const lines = [
      `Artist: Rafayel Atayan (atayanart.com | ${CONTACT.email})`,
      `Client: ${clientName.trim() || '___________________________'}`,
      `Artwork / Scope: ${projectTitle.trim() || 'Mural / Portrait on Paper'}`,
      `Agreed Estimate: ${projectAmountAmd.toLocaleString()} AMD (${formatMoney(projectAmountAmd, currency)})`,
      '',
      '1. Scope: Custom mural on prepared wall or pencil/stippling portrait on paper.',
      '2. Deposit: A 30% booking deposit secures project dates.',
      '3. Sketch Proofing: Client reviews concept sketches prior to final execution.',
      '4. Schedule: Exact completion dates are agreed individually before starting.',
      '5. Worldwide Collaboration: Available globally for portraits and custom mural projects.',
      '6. Cancellation: Deposit covers completed sketch work if canceled after approval.',
      '',
      'Artist Signature: ____________________   Client Signature: ____________________',
    ];
    let y = 40;
    for (const line of lines) {
      doc.text(line, 18, y);
      y += 9;
    }
    doc.save('atayanart-contract.pdf');
  };

  const handleCheckGift = () => {
    const c = giftCode.trim().toUpperCase();
    if (!c) return;
    setGiftResult(
      lang === 'hy'
        ? `Կոդը՝ ${c}։ Իրական մնացորդը հաստատվում է էլ․ փոստով (${CONTACT.email}) կամ նամակով՝ անվտանգության համար։`
        : lang === 'ru'
        ? `Код: ${c}. Точный остаток подтверждается по почте (${CONTACT.email}) для безопасности.`
        : `Code ${c}: Exact balance is verified manually via ${CONTACT.email} for security.`
    );
  };

  const referralCode = partnerName.trim()
    ? `ATAYAN-${partnerName.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'PARTNER'}`
    : '';

  const tabs: Array<{ id: HubTab; label: string; Icon: React.FC<{ className?: string }> }> = [
    { id: 'payments', label: lang === 'hy' ? 'Վճարում և PDF' : lang === 'ru' ? 'Оплата и PDF' : 'Payments & PDF', Icon: CreditCard },
    { id: 'consult', label: lang === 'hy' ? 'Այց / տեսազանգ' : lang === 'ru' ? 'Визит / звонок' : 'Consult', Icon: Video },
    { id: 'business', label: lang === 'hy' ? 'Խմբային / սպասարկում' : lang === 'ru' ? 'Групповые / уход' : 'Groups & Care', Icon: Users },
    { id: 'gift', label: lang === 'hy' ? 'Նվեր-քարտ և գործընկեր' : lang === 'ru' ? 'Сертификат и код' : 'Gift & Referral', Icon: Gift },
    { id: 'history', label: lang === 'hy' ? 'Իմ պատվերները' : lang === 'ru' ? 'Мои заказы' : 'My History', Icon: History },
  ];

  return (
    <section id="client-hub" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
            {lang === 'hy'
              ? 'Վճարումներ, պայմանագիր և հաճախորդի կենտրոն'
              : lang === 'ru'
              ? 'Оплата, договор и центр клиента'
              : 'Payments, Contracts & Client Hub'}
          </h2>
          <p className="mt-2 text-sm text-[#a6b0c3] leading-relaxed">
            {lang === 'hy'
              ? 'Պատրաստ եմ համագործակցել ամբողջ աշխարհում՝ որմնանկարների և դիմանկարների անհատական պատվերներով։'
              : lang === 'ru'
              ? 'Открыт к сотрудничеству по всему миру — муралы и портреты на заказ.'
              : 'Available for mural and portrait commissions worldwide.'}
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
        {tab === 'payments' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 items-start">
            <div className="space-y-5 text-xs">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#080f1e] border border-[#6fa3e6]/22">
                    <button
                      type="button"
                      onClick={() => {
                        setWalletGroup('am');
                        if (!amWallets.some((w) => w.id === payMethod)) {
                          setPayMethod('idram');
                        }
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        walletGroup === 'am'
                          ? 'bg-[#d9a13b] text-[#070b14]'
                          : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
                      }`}
                    >
                      {lang === 'hy'
                        ? `Հայկական (${amWallets.length})`
                        : lang === 'ru'
                        ? `Армянские (${amWallets.length})`
                        : `Armenian (${amWallets.length})`}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setWalletGroup('intl');
                        if (!intlWallets.some((w) => w.id === payMethod)) {
                          setPayMethod('paypal');
                        }
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        walletGroup === 'intl'
                          ? 'bg-[#2d62b5] text-[#f4f2ed]'
                          : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
                      }`}
                    >
                      {lang === 'hy'
                        ? `Միջազգային (${intlWallets.length})`
                        : lang === 'ru'
                        ? `Международные (${intlWallets.length})`
                        : `International (${intlWallets.length})`}
                    </button>
                  </div>

                  {walletGroup === 'am' && hiddenAmCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowAllAm((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#7fb0f0] hover:text-[#ecc474] transition-colors"
                    >
                      <span>
                        {showAllAm
                          ? lang === 'hy'
                            ? 'Թաքցնել մյուսները'
                            : lang === 'ru'
                            ? 'Скрыть остальные'
                            : 'Show fewer'
                          : lang === 'hy'
                          ? `Մյուս բանկերը (+${hiddenAmCount})`
                          : lang === 'ru'
                          ? `Другие банки (+${hiddenAmCount})`
                          : `More banks (+${hiddenAmCount})`}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showAllAm ? 'rotate-180' : ''}`} />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {displayedWallets.map((m) => {
                    const active = payMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPayMethod(m.id)}
                        aria-pressed={active}
                        className={`group flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border transition-all ${
                          active
                            ? 'border-[#d9a13b] bg-[#d9a13b]/20 shadow-[0_0_0_1px_rgba(217,161,59,0.5)]'
                            : 'border-[#6fa3e6]/22 bg-[#080f1e]/75 hover:border-[#d9a13b]/55'
                        }`}
                      >
                        <div
                          className={`w-full h-11 rounded-lg px-2.5 flex items-center justify-center shadow-sm overflow-hidden ${
                            m.cardBg || 'bg-white'
                          }`}
                        >
                          {m.brand}
                        </div>
                        <span className="text-[10.5px] text-[#a6b0c3] leading-tight text-center line-clamp-2">
                          {lang === 'hy' ? m.noteHy : lang === 'ru' ? m.noteRu : m.noteEn}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="text-[11px] text-[#ecc474]/90 leading-relaxed">
                  {lang === 'hy'
                    ? 'Ընտրեք դրամապանակը և սեղմեք «Բացել և վճարել»՝ համակարգն անմիջապես բացելու համար, կամ պատճենեք տվյալները ստորև։'
                    : lang === 'ru'
                    ? 'Выберите способ и нажмите «Открыть и оплатить», чтобы перейти в платёжную систему, или скопируйте реквизиты ниже.'
                    : 'Choose a wallet and click "Open & Pay" to launch the payment platform directly, or copy the account details below.'}
                </p>

                <div className="rounded-xl border border-[#d9a13b]/35 bg-[#080f1e]/90 p-4 space-y-2.5">
                  <p className="text-[11px] font-semibold text-[#ecc474]">
                    {lang === 'hy'
                      ? `Ուղիղ վճարման տվյալներ · ${PAYMENT_DETAILS.recipientName}`
                      : lang === 'ru'
                      ? `Прямые реквизиты · ${PAYMENT_DETAILS.recipientName}`
                      : `Direct Payment Details · ${PAYMENT_DETAILS.recipientName}`}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { key: 'idram', label: 'Idram ID', value: PAYMENT_DETAILS.idramId },
                      { key: 'paypal', label: 'PayPal ID', value: PAYMENT_DETAILS.paypalId },
                      { key: 'ameria-amd', label: 'Ameriabank (AMD ֏)', value: PAYMENT_DETAILS.ameriaAmd },
                      { key: 'ameria-usd', label: 'Ameriabank (USD $)', value: PAYMENT_DETAILS.ameriaUsd },
                    ].map((row) => (
                      <div
                        key={row.key}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[#6fa3e6]/22 bg-[#0d172a]"
                      >
                        <div className="min-w-0">
                          <span className="block text-[10px] text-[#8f9cb5]">{row.label}</span>
                          <span className="block text-xs font-semibold text-[#f4f2ed] tabular-nums truncate">
                            {row.value}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyDetail(row.key, row.value)}
                          aria-label={`Copy ${row.label}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-[#6fa3e6]/25 text-[#ecc474] hover:border-[#d9a13b] shrink-0 transition-colors"
                        >
                          {copiedId === row.key ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder={lang === 'hy' ? 'Ձեր անունը (PDF-ի համար)' : lang === 'ru' ? 'Ваше имя (для PDF)' : 'Client name (for PDF)'}
                  className="h-10 px-3.5 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/24 text-xs text-[#f4f2ed] focus:outline-none focus:border-[#d9a13b]"
                />
                <input
                  type="text"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder={lang === 'hy' ? 'Նախագծի անուն / չափս' : lang === 'ru' ? 'Название / размер' : 'Project title / size'}
                  className="h-10 px-3.5 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/24 text-xs text-[#f4f2ed] focus:outline-none focus:border-[#d9a13b]"
                />
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={downloadInvoicePdf}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-[#6fa3e6]/30 text-[#7fb0f0] hover:border-[#d9a13b] hover:text-[#ecc474] transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  {lang === 'hy' ? 'Հաշիվ-ապրանքագիր (PDF)' : lang === 'ru' ? 'Счёт PDF' : 'Invoice PDF'}
                </button>
                <button
                  type="button"
                  onClick={downloadContractPdf}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-[#6fa3e6]/30 text-[#d6dce8] hover:border-[#d9a13b] hover:text-[#ecc474] transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {lang === 'hy' ? 'Պայմանագիր (PDF)' : lang === 'ru' ? 'Договор PDF' : 'Contract PDF'}
                </button>
              </div>
            </div>

            {/* Direct Payment Launch & Installment Plan Calculator */}
            <div className="rounded-xl border border-[#ecc474]/30 bg-[#080f1e]/85 p-5 space-y-4 text-xs">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#6fa3e6]/16">
                <div className="min-w-0">
                  <span className="block text-[10px] uppercase tracking-wider text-[#8f9cb5]">
                    {lang === 'hy' ? 'Ընտրված համակարգ' : lang === 'ru' ? 'Выбрано' : 'Selected method'}
                  </span>
                  <span className="block text-sm font-semibold text-[#f4f2ed] truncate">
                    {selectedWallet.name}
                  </span>
                </div>
                <div
                  className={`h-9 w-24 rounded-lg px-2 flex items-center justify-center shrink-0 overflow-hidden shadow-sm ${
                    selectedWallet.cardBg || 'bg-white'
                  }`}
                >
                  {selectedWallet.brand}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[#6fa3e6]/20 bg-[#0d172a]">
                <div className="min-w-0">
                  <span className="block text-[10px] text-[#8f9cb5]">{selectedAccount.label}</span>
                  <span className="block text-xs font-semibold text-[#ecc474] tabular-nums truncate">
                    {selectedAccount.value}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => copyDetail('selected', selectedAccount.value)}
                  aria-label="Copy account"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-[#6fa3e6]/25 text-[#ecc474] hover:border-[#d9a13b] shrink-0 transition-colors"
                >
                  {copiedId === 'selected' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              <p className="font-semibold text-[#ecc474] pt-1">
                {lang === 'hy' ? 'Մաս-մաս վճարման հաշվիչ' : lang === 'ru' ? 'Расчёт рассрочки' : 'Installment Calculator'}
              </p>
              <label className="block space-y-1.5 text-[#a6b0c3]">
                <span className="flex justify-between">
                  <span>{lang === 'hy' ? 'Պատվերի արժեք' : lang === 'ru' ? 'Сумма заказа' : 'Total Amount'}</span>
                  <span className="text-[#f4f2ed] font-semibold tabular-nums">
                    {formatMoney(projectAmountAmd, currency)}
                  </span>
                </span>
                <input
                  type="range"
                  min={40000}
                  max={1200000}
                  step={10000}
                  value={projectAmountAmd}
                  onChange={(e) => setProjectAmountAmd(Number(e.target.value))}
                  className="w-full accent-[#d9a13b]"
                />
              </label>
              <div className="flex gap-2">
                {[2, 3, 4, 6].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setMonths(n)}
                    className={`flex-1 py-1.5 rounded-lg border font-semibold tabular-nums ${
                      months === n
                        ? 'border-[#d9a13b] bg-[#d9a13b]/20 text-[#ecc474]'
                        : 'border-[#6fa3e6]/20 text-[#a6b0c3]'
                    }`}
                  >
                    {n}×
                  </button>
                ))}
              </div>
              <div className="pt-2 border-t border-[#6fa3e6]/16 flex items-baseline justify-between">
                <span className="text-[#a6b0c3]">
                  {lang === 'hy' ? 'Մեկ վճարում' : lang === 'ru' ? 'Один платёж' : 'Per payment'}
                </span>
                <span className="text-xl font-semibold text-[#ecc474] tabular-nums">
                  {formatMoney(installmentAmd, currency)}
                </span>
              </div>

              <a
                href={selectedWallet.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleLaunchPayment}
                className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#d9a13b] text-[#070b14] font-semibold hover:bg-[#ecc474] transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>
                  {lang === 'hy'
                    ? `Բացել ${selectedWallet.name} և վճարել`
                    : lang === 'ru'
                    ? `Открыть ${selectedWallet.name} и оплатить`
                    : `Open ${selectedWallet.name} & Pay`}
                </span>
              </a>

              {openedHint && (
                <p className="text-[11px] text-[#7fb0f0] leading-snug text-center">{openedHint}</p>
              )}

              <button
                type="button"
                onClick={() =>
                  onSendPreset(
                    'general',
                    `${lang === 'hy' ? 'Վճարման նշում / կտրոն' : lang === 'ru' ? 'Подтверждение оплаты' : 'Payment confirmation'}: ${selectedWallet.name} (${formatMoney(projectAmountAmd, currency)}, ${months}×${formatMoney(installmentAmd, currency)}) — `
                  )
                }
                className="w-full inline-flex items-center justify-center gap-1.5 h-8 rounded-lg border border-[#6fa3e6]/25 text-[11px] text-[#a6b0c3] hover:text-[#ecc474] hover:border-[#d9a13b]/50 transition-colors"
              >
                <Send className="w-3 h-3" />
                {lang === 'hy' ? 'Ուղարկել վճարման կտրոնը / նշում' : lang === 'ru' ? 'Отправить чек / заметку' : 'Send payment note / receipt'}
              </button>
            </div>
          </div>
        )}

        {tab === 'consult' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="space-y-3">
              <p className="text-sm text-[#f4f2ed] font-semibold">
                {lang === 'hy' ? 'Չափագրման այց կամ տեսազանգ' : lang === 'ru' ? 'Замер или видеозвонок' : 'Site Measurement or Video Call'}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConsultKind('video')}
                  className={`flex-1 py-2.5 px-3 rounded-lg border font-medium ${
                    consultKind === 'video' ? 'border-[#d9a13b] bg-[#d9a13b]/18 text-[#f4f2ed]' : 'border-[#6fa3e6]/22 text-[#a6b0c3]'
                  }`}
                >
                  {lang === 'hy' ? 'Տեսազանգ (աշխարհով մեկ)' : lang === 'ru' ? 'Видеозвонок (мир)' : 'Video Call (Global)'}
                </button>
                <button
                  type="button"
                  onClick={() => setConsultKind('site')}
                  className={`flex-1 py-2.5 px-3 rounded-lg border font-medium ${
                    consultKind === 'site' ? 'border-[#d9a13b] bg-[#d9a13b]/18 text-[#f4f2ed]' : 'border-[#6fa3e6]/22 text-[#a6b0c3]'
                  }`}
                >
                  {lang === 'hy' ? 'Այց տեղում (Հայաստան)' : lang === 'ru' ? 'Выезд на место (Армения)' : 'On-site Visit (Armenia)'}
                </button>
              </div>
              <input
                type="date"
                value={consultDate}
                onChange={(e) => setConsultDate(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/24 text-[#f4f2ed]"
              />
              <button
                type="button"
                onClick={() =>
                  onSendPreset(
                    'general',
                    `${consultKind === 'video' ? 'Video consultation' : 'On-site measurement visit'} ${consultDate ? `(${consultDate})` : ''} — `
                  )
                }
                className="inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-lg bg-[#d9a13b] text-[#fff8eb] font-semibold"
              >
                <Send className="w-3.5 h-3.5" />
                {lang === 'hy' ? 'Ամրագրել խորհրդատվություն' : lang === 'ru' ? 'Записаться' : 'Book Consultation'}
              </button>
            </div>
            <div className="rounded-xl border border-[#6fa3e6]/20 bg-[#080f1e]/80 p-5 space-y-2 text-[#a6b0c3] leading-relaxed">
              <p className="text-[#ecc474] font-semibold">
                {lang === 'hy' ? 'Կարգավիճակ և ժամեր' : lang === 'ru' ? 'Статус и график' : 'Studio Availability'}
              </p>
              <p>
                {lang === 'hy'
                  ? 'Աշխատանքային ժամեր՝ Երկ–Շբթ, 10:00–20:00 (Երևանի ժամանակով)։ Ընդունվում են պատվերներ ամբողջ աշխարհից։'
                  : lang === 'ru'
                  ? 'График: Пн–Сб, 10:00–20:00 (GMT+4). Принимаются заказы со всего мира.'
                  : 'Hours: Mon–Sat, 10:00–20:00 (GMT+4). Accepting commissions worldwide.'}
              </p>
            </div>
          </div>
        )}

        {tab === 'business' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            <div className="rounded-xl border border-[#6fa3e6]/20 bg-[#080f1e]/80 p-5 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-[#ecc474] font-semibold">
                <Users className="w-4 h-4" />
                <span>{lang === 'hy' ? 'Խմբային պատվերներ' : lang === 'ru' ? 'Групповые заказы' : 'Group & Institutional Orders'}</span>
              </div>
              <p className="text-[#a6b0c3] leading-relaxed">
                {lang === 'hy'
                  ? 'Դպրոցների, մանկապարտեզների, հիմնադրամների և ընկերությունների համար՝ մի քանի պատ կամ դիմանկարների շարք մեկ պայմանագրով։'
                  : lang === 'ru'
                  ? 'Для школ, фондов и компаний: несколько стен или серия портретов по одному договору.'
                  : 'Multi-wall projects or portrait series for schools, nonprofits, and companies worldwide.'}
              </p>
              <button
                type="button"
                onClick={() => onSendPreset('sponsor', 'Group / institutional commission inquiry — ')}
                className="mt-auto inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-[#d9a13b] text-[#fff8eb] font-semibold"
              >
                <Send className="w-3.5 h-3.5" />
                {lang === 'hy' ? 'Քննարկել խմբային պատվեր' : lang === 'ru' ? 'Обсудить заказ' : 'Inquire for Group'}
              </button>
            </div>
            <div className="rounded-xl border border-[#6fa3e6]/20 bg-[#080f1e]/80 p-5 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-[#7fb0f0] font-semibold">
                <Wrench className="w-4 h-4" />
                <span>{lang === 'hy' ? 'Տարեկան խնամք և թարմացում' : lang === 'ru' ? 'Годовое обслуживание' : 'Annual Wall Care Plan'}</span>
              </div>
              <p className="text-[#a6b0c3] leading-relaxed">
                {lang === 'hy'
                  ? 'Բացօթյա որմնանկարների ամենամյա ստուգում, մաքրում և UV պաշտպանիչ շերտի թարմացում։'
                  : lang === 'ru'
                  ? 'Ежегодный осмотр уличных муралов, ретушь и обновление UV-лака.'
                  : 'Annual exterior inspection, touch-up restoration, and fresh UV-protective clear coat.'}
              </p>
              <button
                type="button"
                onClick={() => onSendPreset('mural', 'Annual mural maintenance & UV refresh plan — ')}
                className="mt-auto inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg border border-[#6fa3e6]/30 text-[#d6dce8] hover:border-[#d9a13b] font-semibold"
              >
                <Send className="w-3.5 h-3.5" />
                {lang === 'hy' ? 'Պահանջել ծրագիրը' : lang === 'ru' ? 'Запросить план' : 'Request Care Plan'}
              </button>
            </div>
          </div>
        )}

        {tab === 'gift' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="space-y-3">
              <p className="text-[#ecc474] font-semibold">
                {lang === 'hy' ? 'Նվեր-քարտի մնացորդի ստուգում' : lang === 'ru' ? 'Проверка баланса карты' : 'Gift Card Balance Check'}
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={giftCode}
                  onChange={(e) => setGiftCode(e.target.value)}
                  placeholder="ATAYAN-GIFT-001"
                  className="flex-1 h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/24 uppercase text-[#f4f2ed]"
                />
                <button
                  type="button"
                  onClick={handleCheckGift}
                  className="h-9 px-4 rounded-lg bg-[#2d62b5] text-[#f4f2ed] font-semibold"
                >
                  {lang === 'hy' ? 'Ստուգել' : lang === 'ru' ? 'Проверить' : 'Check'}
                </button>
              </div>
              {giftResult && <p className="text-[#a6b0c3] leading-relaxed">{giftResult}</p>}
            </div>
            <div className="space-y-3">
              <p className="text-[#7fb0f0] font-semibold flex items-center gap-1.5">
                <Handshake className="w-4 h-4" />
                <span>{lang === 'hy' ? 'Գործընկերային կոդ (Referral)' : lang === 'ru' ? 'Партнёрский код' : 'Partner Referral Code'}</span>
              </p>
              <input
                type="text"
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                placeholder={lang === 'hy' ? 'Ձեր անունը կամ բիզնեսը' : lang === 'ru' ? 'Ваше имя / бренд' : 'Your name or brand'}
                className="w-full h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/24 text-[#f4f2ed]"
              />
              {referralCode && (
                <p className="text-[#ecc474] font-semibold tabular-nums">
                  {referralCode} — {lang === 'hy' ? 'կարող եք փոխանցել Ձեր հաճախորդներին' : lang === 'ru' ? 'для ваших клиентов' : 'ready to share with referrals'}
                </p>
              )}
            </div>
          </div>
        )}

        {tab === 'history' && (
          <div className="space-y-3 text-xs">
            {savedOrders.length === 0 ? (
              <p className="text-[#a6b0c3] py-6 text-center">
                {lang === 'hy'
                  ? 'Այս սարքի վրա դեռ պահպանված պատվերների պատմություն չկա։ Ձեր ուղարկած հարցումները կերևան այստեղ։'
                  : lang === 'ru'
                  ? 'На этом устройстве пока нет истории заказов.'
                  : 'No saved commission requests on this device yet.'}
              </p>
            ) : (
              savedOrders.map((o) => (
                <div key={o.id} className="flex items-center justify-between gap-3 py-2.5 border-b border-[#6fa3e6]/14">
                  <div>
                    <p className="font-semibold text-[#f4f2ed]">{o.title}</p>
                    <p className="text-[#8f9cb5]">{o.date}</p>
                  </div>
                  <span className="text-[#ecc474]">{o.status}</span>
                </div>
              ))
            )}
          </div>
        )}

        {/* Quiet Legal Policy Links */}
        <div className="mt-6 pt-4 border-t border-[#6fa3e6]/14 flex flex-wrap items-center gap-4 text-[11px] text-[#8f9cb5]">
          <button type="button" onClick={() => setPolicy('privacy')} className="hover:text-[#ecc474]">
            {lang === 'hy' ? 'Գաղտնիության քաղաքականություն' : lang === 'ru' ? 'Политика конфиденциальности' : 'Privacy Policy'}
          </button>
          <button type="button" onClick={() => setPolicy('terms')} className="hover:text-[#ecc474]">
            {lang === 'hy' ? 'Օգտագործման պայմաններ' : lang === 'ru' ? 'Условия использования' : 'Terms'}
          </button>
          <button type="button" onClick={() => setPolicy('refund')} className="hover:text-[#ecc474]">
            {lang === 'hy' ? 'Չեղարկում և վերադարձ' : lang === 'ru' ? 'Отмена и возврат' : 'Cancellation & Refunds'}
          </button>
        </div>
      </div>

      {policy && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPolicy(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[#6fa3e6]/30 bg-[#0d172a] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#f4f2ed]">
                {policy === 'privacy'
                  ? lang === 'hy' ? 'Գաղտնիության քաղաքականություն' : lang === 'ru' ? 'Конфиденциальность' : 'Privacy Policy'
                  : policy === 'terms'
                  ? lang === 'hy' ? 'Օգտագործման պայմաններ' : lang === 'ru' ? 'Условия' : 'Terms of Service'
                  : lang === 'hy' ? 'Չեղարկում և վերադարձ' : lang === 'ru' ? 'Отмена и возврат' : 'Cancellation & Refunds'}
              </h3>
              <button type="button" onClick={() => setPolicy(null)} className="w-8 h-8 rounded-full border border-[#6fa3e6]/25 flex items-center justify-center text-[#f4f2ed]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#a6b0c3] leading-relaxed">
              {policy === 'privacy'
                ? lang === 'hy'
                  ? 'Ձեր տվյալները (անուն, էլ․ փոստ, լուսանկարներ) օգտագործվում են բացառապես պատվերը պատրաստելու և Ձեզ պատասխանելու համար։ Կայքը չի վաճառում տվյալներ երրորդ անձանց։'
                  : 'Your submitted photos, email, and notes are used solely to respond to and complete your commission. Data is never sold to third parties.'
                : policy === 'terms'
                ? lang === 'hy'
                  ? 'Բոլոր աշխատանքների հեղինակային իրավունքները պատկանում են Ռաֆայել Աթայանին։ Համագործակցությունը հասանելի է ամբողջ աշխարհում։'
                  : 'All artwork rights remain with Rafayel Atayan. Commissions and creative collaborations are welcome worldwide.'
                : lang === 'hy'
                ? 'Մինչև էսքիզի հաստատումը չեղարկելու դեպքում վերադարձը քննարկվում է անհատապես։ Հաստատված և սկսված աշխատանքի համար կանխավճարը ծածկում է նյութերն ու աշխատաժամանակը։'
                : 'Cancellations prior to sketch approval are handled fairly on a case-by-case basis. Once work begins on approved sketches, the deposit covers materials and studio time.'}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
