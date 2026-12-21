import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, Copy, Mail, Send, UserPlus, X } from 'lucide-react';
import {
  buildSponsorLetter,
  CONTACT,
  Lang,
  QUICK_TAGS,
  SPONSOR_EXAMPLE_NAME,
  UI_TEXT,
} from '../data/portfolioData';
import { downloadArtistVCard, resolvePromoPercent, SiteSettings } from '../lib/promoAndVcard';

interface ContactSectionProps {
  lang: Lang;
  presetTopic: string;
  presetMessage: string;
  onChangeTopic: (val: string) => void;
  onChangeMessage: (val: string) => void;
  attachedMockupUrl: string | null;
  attachmentLabel?: string;
  onClearMockup: () => void;
  siteSettings?: SiteSettings | null;
  messageInputRef: React.RefObject<HTMLTextAreaElement | null>;
}

const ORDER_STATUS_TEXT = {
  hy: {
    sending: 'Ուղարկվում է Telegram...',
    sentOk: 'Պատվերը հաջողությամբ ուղարկվեց անմիջապես Telegram։ Շուտով կապ կհաստատեմ։',
    notConfigured:
      'Telegram բոտը դեռ կարգավորված չէ սերվերի գաղտնիքներում (TELEGRAM_BOT_TOKEN և TELEGRAM_CHAT_ID)։ Կարող եք հիմա ուղարկել WhatsApp, Telegram կամ էլ․ փոստով։',
    rateLimited: 'Չափից շատ հարցումներ։ Խնդրում ենք փորձել մի քանի րոպեից։',
    sendError: 'Ուղարկումը չհաջողվեց։ Օգտագործեք WhatsApp, Telegram կամ էլ․ փոստի կոճակը։',
    mockupAttached: 'Կցված է պատի նախադիտում',
    removeMockup: 'Հեռացնել',
    openEmailBtn: 'Բացել էլ․ փոստով',
  },
  en: {
    sending: 'Sending to Telegram...',
    sentOk: 'Your inquiry was delivered straight to Telegram. I will reply soon.',
    notConfigured:
      'Telegram bot secrets (TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID) are not configured on the server yet. Use WhatsApp, Telegram, or Email below.',
    rateLimited: 'Too many requests. Please try again in a few minutes.',
    sendError: 'Could not deliver right now. Please use WhatsApp, Telegram, or Email below.',
    mockupAttached: 'Wall mockup attached',
    removeMockup: 'Remove',
    openEmailBtn: 'Open Email App',
  },
  ru: {
    sending: 'Отправляется в Telegram...',
    sentOk: 'Заявка успешно отправлена прямо в Telegram. Скоро отвечу.',
    notConfigured:
      'Токены Telegram-бота (TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID) ещё не добавлены на сервере. Вы можете написать в WhatsApp, Telegram или на почту ниже.',
    rateLimited: 'Слишком много запросов. Пожалуйста, попробуйте через несколько минут.',
    sendError: 'Не удалось отправить. Используйте кнопки WhatsApp, Telegram или почты ниже.',
    mockupAttached: 'Прикреплено превью стены',
    removeMockup: 'Убрать',
    openEmailBtn: 'Открыть почту',
  },
} as const;

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  lang,
  presetTopic,
  presetMessage,
  onChangeTopic,
  onChangeMessage,
  attachedMockupUrl,
  attachmentLabel,
  onClearMockup,
  siteSettings,
  messageInputRef,
}) => {
  const t = UI_TEXT[lang];
  const st = ORDER_STATUS_TEXT[lang];
  const quickTags = QUICK_TAGS[lang];

  const [name, setName] = useState(() => {
    try { return localStorage.getItem('ra_draft_name') || ''; } catch { return ''; }
  });
  const [contact, setContact] = useState(() => {
    try { return localStorage.getItem('ra_draft_contact') || ''; } catch { return ''; }
  });
  const [city, setCity] = useState(() => {
    try { return localStorage.getItem('ra_draft_city') || ''; } catch { return ''; }
  });
  const [promoCode, setPromoCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ kind: 'idle' | 'ok' | 'warn' | 'err'; text: string }>({
    kind: 'idle',
    text: '',
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  React.useEffect(() => {
    try {
      localStorage.setItem('ra_draft_name', name);
      localStorage.setItem('ra_draft_contact', contact);
      localStorage.setItem('ra_draft_city', city);
    } catch {
      // ignore storage quota errors
    }
  }, [name, contact, city]);

  const [sponsorOpen, setSponsorOpen] = useState(false);
  const [spOrg, setSpOrg] = useState('');
  const [spTheme, setSpTheme] = useState('culture');
  const [spZone, setSpZone] = useState('sidewalk');

  const themeLabels: Record<string, string> = {
    culture: t.optSpThemeCulture,
    mining: t.optSpThemeMining,
    urban: t.optSpThemeUrban,
    municipal: t.optSpThemeMunicipal,
  };

  const zoneLabels: Record<string, string> = {
    sidewalk: t.optSpZoneSidewalk,
    garages: t.optSpZoneGarages,
    both: t.optSpZoneBoth,
  };

  const topicLabels: Record<string, string> = {
    mural: t.optMural,
    portrait: t.optPortrait,
    sponsor: t.optSponsor,
    general: t.optGeneral,
  };

  const sponsorPreview = useMemo(
    () => buildSponsorLetter(lang, spOrg, themeLabels[spTheme], zoneLabels[spZone]),
    [lang, spOrg, spTheme, spZone, t]
  );

  const promoPct = useMemo(
    () => resolvePromoPercent(promoCode, siteSettings),
    [promoCode, siteSettings]
  );

  const composeInquiry = () => {
    const lines: string[] = [];
    if (name.trim()) lines.push(`Name: ${name.trim()}`);
    if (contact.trim()) lines.push(`Contact: ${contact.trim()}`);
    if (city.trim()) lines.push(`Location: ${city.trim()}`);
    lines.push(`Topic: ${topicLabels[presetTopic] || t.optMural}`);
    if (promoPct > 0) lines.push(`Promo Code: ${promoCode.trim().toUpperCase()} (-${promoPct}%)`);
    if (presetMessage.trim()) lines.push(`Message: ${presetMessage.trim()}`);
    return lines.join('\n');
  };

  const handleCopy = async (key: string, text: string) => {
    const ok = await copyText(text);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1600);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ kind: 'idle', text: st.sending });

    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          contact: contact.trim(),
          city: city.trim(),
          topic: presetTopic,
          message:
            promoPct > 0
              ? `[PROMO ${promoCode.trim().toUpperCase()} -${promoPct}%] ${presetMessage.trim()}`
              : presetMessage.trim(),
          mockupDataUrl: attachedMockupUrl || undefined,
        }),
      });

      if (res.ok) {
        setStatus({ kind: 'ok', text: st.sentOk });
        setName('');
        setContact('');
        setCity('');
        setPromoCode('');
        onChangeMessage('');
        onClearMockup();
      } else {
        const payload = await res.json().catch(() => ({}));
        if (payload?.error === 'telegram_not_configured') {
          setStatus({ kind: 'warn', text: st.notConfigured });
        } else if (res.status === 429) {
          setStatus({ kind: 'err', text: st.rateLimited });
        } else {
          setStatus({ kind: 'err', text: st.sendError });
        }
      }
    } catch {
      setStatus({ kind: 'err', text: st.sendError });
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent(
    'Art Inquiry — Rafayel Atayan'
  )}&body=${encodeURIComponent(composeInquiry())}`;

  const waHref = useMemo(() => {
    const greeting =
      lang === 'en'
        ? "Hello, I'm writing from your website."
        : lang === 'ru'
        ? 'Здравствуйте, пишу с вашего сайта.'
        : 'Բարև, գրում եմ ձեր կայքից։';
    const text = presetMessage.trim() ? composeInquiry() : greeting;
    return `https://wa.me/${CONTACT.waPhone}?text=${encodeURIComponent(text)}`;
  }, [lang, name, contact, city, presetTopic, presetMessage]);

  return (
    <section id="contact" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15">
      <div className="rounded-2xl border border-[#6fa3e6]/22 bg-[#0d172a]/92 p-6 sm:p-8 lg:p-10 shadow-[0_24px_60px_-25px_rgba(0,0,0,0.75)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f3f1ec]">
              {t.contactTitle}
            </h2>
            <p className="mt-3 text-[15px] text-[#a6a29a] leading-relaxed">{t.contactDesc}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !sponsorOpen;
              setSponsorOpen(next);
              if (next) onChangeTopic('sponsor');
            }}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-[#d9a13b]/45 text-xs font-medium text-[#e9bf6c] hover:bg-[#d9a13b]/10 transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            {t.toggleSponsor}
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${sponsorOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Sponsorship Letter Builder */}
        {sponsorOpen && (
          <div className="mb-8 pb-8 border-b border-white/[0.08] space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-[#f3f1ec]">{t.sponsorPanelTitle}</h3>
              <button
                type="button"
                onClick={() => setSponsorOpen(false)}
                aria-label="Close template"
                className="p-1.5 text-[#a6a29a] hover:text-[#f3f1ec]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5 text-xs text-[#a6a29a]">
                <span>{t.lblSpOrg}</span>
                <input
                  type="text"
                  value={spOrg}
                  onChange={(e) => setSpOrg(e.target.value)}
                  placeholder={t.spOrgPlaceholder}
                  className="h-10 px-3 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-sm text-[#f3f1ec] placeholder:text-[#76736c] focus:outline-none focus:border-[#d9a13b]"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs text-[#a6a29a]">
                <span>{t.lblSpTheme}</span>
                <select
                  value={spTheme}
                  onChange={(e) => setSpTheme(e.target.value)}
                  className="h-10 px-3 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-sm text-[#f3f1ec] focus:outline-none focus:border-[#d9a13b]"
                >
                  <option value="culture">{t.optSpThemeCulture}</option>
                  <option value="mining">{t.optSpThemeMining}</option>
                  <option value="urban">{t.optSpThemeUrban}</option>
                  <option value="municipal">{t.optSpThemeMunicipal}</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5 text-xs text-[#a6a29a]">
                <span>{t.lblSpZone}</span>
                <select
                  value={spZone}
                  onChange={(e) => setSpZone(e.target.value)}
                  className="h-10 px-3 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-sm text-[#f3f1ec] focus:outline-none focus:border-[#d9a13b]"
                >
                  <option value="sidewalk">{t.optSpZoneSidewalk}</option>
                  <option value="garages">{t.optSpZoneGarages}</option>
                  <option value="both">{t.optSpZoneBoth}</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setSpOrg(SPONSOR_EXAMPLE_NAME[lang]);
                  setSpTheme('culture');
                  setSpZone('both');
                  onChangeTopic('sponsor');
                }}
                className="h-9 px-3.5 rounded-lg border border-white/[0.12] text-xs font-medium text-[#f3f1ec] hover:border-[#d9a13b]/50 transition-colors"
              >
                {t.zcmcExample}
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeTopic('sponsor');
                  onChangeMessage(sponsorPreview);
                  messageInputRef.current?.focus();
                }}
                className="h-9 px-4 rounded-lg bg-[#d9a13b] text-[#0b0b0d] text-xs font-medium hover:bg-[#e9bf6c] transition-colors"
              >
                {t.applySponsor}
              </button>
              <button
                type="button"
                onClick={() => handleCopy('sponsor', sponsorPreview)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-white/[0.12] text-xs font-medium text-[#f3f1ec] hover:border-[#d9a13b]/50 transition-colors"
              >
                {copiedKey === 'sponsor' ? <Check className="w-3.5 h-3.5 text-[#d9a13b]" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey === 'sponsor' ? t.copied : t.copyText}
              </button>
            </div>

            <div>
              <p className="text-xs text-[#858179] mb-2">{t.sponsorPreviewLabel}</p>
              <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#d4d0c7] bg-[#0b0b0d] border border-white/[0.08] rounded-xl p-4 max-h-56 overflow-y-auto">
                {sponsorPreview}
              </pre>
            </div>
          </div>
        )}

        {/* Quick Topic Selector */}
        <div className="mb-6">
          <p className="text-xs text-[#d9a13b] mb-3">{t.quickStepHint}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {quickTags.map((qt) => (
              <button
                key={qt.label}
                type="button"
                onClick={() => {
                  onChangeTopic(qt.type);
                  onChangeMessage(qt.text);
                  if (qt.type === 'sponsor') setSponsorOpen(true);
                  messageInputRef.current?.focus();
                }}
                className="p-3.5 rounded-xl border border-white/[0.09] bg-[#0b0b0d]/60 hover:border-[#d9a13b]/55 text-left transition-colors"
              >
                <div className="text-sm font-medium text-[#f3f1ec]">{qt.label}</div>
                <div className="text-xs text-[#858179] mt-0.5">{qt.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5 text-xs text-[#a6a29a]">
            <span>{t.lblName}</span>
            <input
              type="text"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.phName}
              className="h-11 px-3.5 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-sm text-[#f3f1ec] placeholder:text-[#76736c] focus:outline-none focus:border-[#d9a13b]"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs text-[#a6a29a]">
            <span>{t.lblContact}</span>
            <input
              type="text"
              required
              maxLength={160}
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder={t.phContact}
              className="h-11 px-3.5 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-sm text-[#f3f1ec] placeholder:text-[#76736c] focus:outline-none focus:border-[#d9a13b]"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs text-[#a6a29a]">
            <span>{t.lblCity}</span>
            <input
              type="text"
              maxLength={120}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={t.phCity}
              className="h-11 px-3.5 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-sm text-[#f3f1ec] placeholder:text-[#76736c] focus:outline-none focus:border-[#d9a13b]"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs text-[#a6a29a]">
            <span>{t.lblType}</span>
            <select
              value={presetTopic}
              onChange={(e) => onChangeTopic(e.target.value)}
              className="h-11 px-3 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-sm text-[#f3f1ec] focus:outline-none focus:border-[#d9a13b]"
            >
              <option value="mural">{t.optMural}</option>
              <option value="portrait">{t.optPortrait}</option>
              <option value="sponsor">{t.optSponsor}</option>
              <option value="general">{t.optGeneral}</option>
            </select>
          </label>

          <label className="md:col-span-2 flex flex-col gap-1.5 text-xs text-[#a6a29a]">
            <span>{t.lblMsg}</span>
            <textarea
              ref={messageInputRef}
              maxLength={3000}
              value={presetMessage}
              onChange={(e) => onChangeMessage(e.target.value)}
              placeholder={t.phMsg}
              rows={5}
              className="px-3.5 py-3 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-sm text-[#f3f1ec] placeholder:text-[#76736c] focus:outline-none focus:border-[#d9a13b] resize-y"
            />
          </label>

          <label className="md:col-span-2 flex flex-col gap-1.5 text-xs text-[#a6a29a]">
            <span>
              {lang === 'hy'
                ? 'Պրոմո-կոդ / զեղչի կոդ (ըստ ցանկության)'
                : lang === 'ru'
                ? 'Промокод (необязательно)'
                : 'Promo code (optional)'}
            </span>
            <div className="flex items-center gap-2 max-w-xs">
              <input
                type="text"
                maxLength={24}
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="ATAYAN10"
                className="flex-1 h-10 px-3 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-xs uppercase text-[#f3f1ec] focus:outline-none focus:border-[#d9a13b]"
              />
              {promoCode.trim() && (
                <span
                  className={`text-xs font-medium whitespace-nowrap ${
                    promoPct > 0 ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {promoPct > 0
                    ? `-${promoPct}%`
                    : lang === 'hy'
                    ? 'Սխալ'
                    : lang === 'ru'
                    ? 'Нет'
                    : 'Invalid'}
                </span>
              )}
            </div>
          </label>

          {/* Attached Wall Mockup Preview */}
          {attachedMockupUrl && (
            <div className="md:col-span-2 flex items-center gap-4 p-3 rounded-xl border border-[#d9a13b]/40 bg-[#080f1e]/85">
              <img
                src={attachedMockupUrl}
                alt={attachmentLabel || st.mockupAttached}
                className="w-24 h-16 object-cover rounded-lg border border-[#6fa3e6]/25 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-[#ecc474]">
                  {attachmentLabel || st.mockupAttached}
                </p>
              </div>
              <button
                type="button"
                onClick={onClearMockup}
                className="inline-flex items-center gap-1 h-8 px-3 rounded-md border border-white/[0.12] text-xs text-[#a6a29a] hover:text-[#f3f1ec]"
              >
                <X className="w-3.5 h-3.5" />
                {st.removeMockup}
              </button>
            </div>
          )}

          <div className="md:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 h-11 px-6 rounded-lg bg-[#d9a13b] text-[#0b0b0d] text-sm font-semibold hover:bg-[#e9bf6c] disabled:opacity-60 transition-colors"
              >
                <Send className="w-4 h-4" />
                {submitting ? st.sending : t.submitBtn}
              </button>
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-1.5 h-11 px-4 rounded-lg border border-white/[0.12] text-sm font-medium text-[#f3f1ec] hover:border-[#d9a13b]/50 transition-colors"
              >
                <Mail className="w-4 h-4" />
                {st.openEmailBtn}
              </a>
              <button
                type="button"
                onClick={() => handleCopy('msg', composeInquiry())}
                className="inline-flex items-center gap-1.5 h-11 px-4 rounded-lg border border-white/[0.12] text-sm font-medium text-[#f3f1ec] hover:border-[#d9a13b]/50 transition-colors"
              >
                {copiedKey === 'msg' ? <Check className="w-4 h-4 text-[#d9a13b]" /> : <Copy className="w-4 h-4" />}
                {copiedKey === 'msg' ? t.copied : t.copyMsgBtn}
              </button>
              <button
                type="button"
                onClick={downloadArtistVCard}
                className="inline-flex items-center gap-1.5 h-11 px-4 rounded-lg border border-[#6fa3e6]/30 text-sm font-medium text-[#ecc474] hover:border-[#d9a13b]/60 transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                {lang === 'hy' ? 'Պահպանել կոնտակտը' : lang === 'ru' ? 'Сохранить контакт' : 'Save Contact'}
              </button>
            </div>
          </div>

          {status.text && (
            <div
              role="status"
              className={`md:col-span-2 text-xs leading-relaxed px-4 py-3 rounded-lg border ${
                status.kind === 'ok'
                  ? 'border-[#5e7c6d]/60 bg-[#5e7c6d]/15 text-[#d7efe3]'
                  : status.kind === 'warn'
                  ? 'border-[#d9a13b]/50 bg-[#d9a13b]/10 text-[#f3dfae]'
                  : status.kind === 'err'
                  ? 'border-red-400/40 bg-red-500/10 text-red-200'
                  : 'border-white/[0.1] bg-white/[0.04] text-[#c7c3ba]'
              }`}
            >
              {status.text}
            </div>
          )}
        </form>

        {/* Direct Social & Email Links */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-8 mt-8 border-t border-white/[0.08]">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center h-10 px-5 rounded-lg bg-[#d9a13b] text-[#0b0b0d] text-sm font-medium hover:bg-[#e9bf6c] transition-colors"
          >
            WhatsApp
          </a>
          <a
            href={`https://t.me/${CONTACT.tgUser}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center h-10 px-5 rounded-lg bg-[#d9a13b]/15 border border-[#d9a13b]/45 text-[#e9bf6c] text-sm font-medium hover:bg-[#d9a13b]/25 transition-colors"
          >
            Telegram
          </a>
          <a
            href={CONTACT.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center h-10 px-4 rounded-lg border border-white/[0.12] text-sm font-medium text-[#f3f1ec] hover:border-[#d9a13b]/50 transition-colors"
          >
            Instagram
          </a>
          <a
            href={CONTACT.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center h-10 px-4 rounded-lg border border-white/[0.12] text-sm font-medium text-[#f3f1ec] hover:border-[#d9a13b]/50 transition-colors"
          >
            Facebook
          </a>
          <a
            href={`mailto:${CONTACT.email}`}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg border border-white/[0.12] text-sm font-medium text-[#f3f1ec] hover:border-[#d9a13b]/50 transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            {t.emailBtn}
          </a>
          <button
            type="button"
            onClick={() => handleCopy('email', CONTACT.email)}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg border border-white/[0.12] text-sm font-medium text-[#ecc474] hover:border-[#d9a13b]/50 transition-colors"
          >
            {copiedKey === 'email' ? <Check className="w-3.5 h-3.5 text-[#34d399]" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedKey === 'email'
              ? t.copied
              : lang === 'hy'
              ? 'Պատճենել էլ․ փոստը'
              : lang === 'ru'
              ? 'Копировать email'
              : 'Copy Email'}
          </button>
          <button
            type="button"
            onClick={() => handleCopy('site', `${window.location.origin}${window.location.pathname}`)}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg border border-white/[0.12] text-sm font-medium text-[#a6a29a] hover:text-[#f3f1ec] hover:border-[#d9a13b]/50 transition-colors"
          >
            {copiedKey === 'site' ? <Check className="w-3.5 h-3.5 text-[#d9a13b]" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedKey === 'site' ? t.copied : t.copySiteLink}
          </button>
        </div>
      </div>
    </section>
  );
};
