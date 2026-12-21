import { CONTACT, Lang } from '../data/portfolioData';

export type QueueTone = 'open' | 'limited' | 'full';

export interface SiteSettings {
  queueTone: QueueTone;
  queueHy: string;
  queueEn: string;
  queueRu: string;
  promoCode: string;
  promoPercent: number;
  privateMode?: boolean;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  queueTone: 'limited',
  queueHy: 'Պատվերներ և հարցումներ՝ ըստ պայմանավորվածության · Աշխարհով մեկ',
  queueEn: 'Commissions & inquiries by arrangement · Worldwide',
  queueRu: 'Заказы и запросы по договорённости · По всему миру',
  promoCode: '',
  promoPercent: 0,
  privateMode: false,
};

const BUILTIN_PROMOS: Record<string, number> = {
  ATAYAN10: 10,
};

export function resolvePromoPercent(rawCode: string, settings?: SiteSettings | null): number {
  const code = rawCode.trim().toUpperCase();
  if (!code) return 0;
  if (
    settings &&
    settings.promoCode &&
    settings.promoCode.trim().toUpperCase() === code &&
    settings.promoPercent > 0
  ) {
    return Math.min(40, Math.max(1, Math.round(settings.promoPercent)));
  }
  return BUILTIN_PROMOS[code] ?? 0;
}

export function getQueueLabel(settings: SiteSettings, lang: Lang): string {
  if (lang === 'en') return settings.queueEn || DEFAULT_SITE_SETTINGS.queueEn;
  if (lang === 'ru') return settings.queueRu || DEFAULT_SITE_SETTINGS.queueRu;
  return settings.queueHy || DEFAULT_SITE_SETTINGS.queueHy;
}

export function downloadArtistVCard(): void {
  const vcf = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:Atayan;Rafayel;;;',
    'FN:Rafayel Atayan',
    'ORG:AtayanArt',
    'TITLE:Muralist & Portrait Artist',
    `EMAIL;TYPE=INTERNET:${CONTACT.email}`,
    `URL:${CONTACT.siteUrl}`,
    `NOTE:Armenia & Worldwide | Instagram: @${CONTACT.tgUser} | Telegram: @${CONTACT.tgUser}`,
    'END:VCARD',
  ].join('\r\n');

  const blob = new Blob([vcf], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Rafayel-Atayan.vcf';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
