export type Currency = 'AMD' | 'USD' | 'EUR';

// Approximate reference exchange rates for quick international estimates
export const AMD_PER_UNIT: Record<Currency, number> = {
  AMD: 1,
  USD: 390,
  EUR: 425,
};

export const CURRENCY_SYMBOL: Record<Currency, string> = {
  AMD: '֏',
  USD: '$',
  EUR: '€',
};

export function convertFromAmd(amdAmount: number, currency: Currency): number {
  if (currency === 'AMD') return Math.round(amdAmount);
  const raw = amdAmount / AMD_PER_UNIT[currency];
  return raw >= 100 ? Math.round(raw / 5) * 5 : Math.max(1, Math.round(raw));
}

export function formatMoney(amdAmount: number, currency: Currency): string {
  const val = convertFromAmd(amdAmount, currency);
  if (currency === 'AMD') return `${val.toLocaleString('en-US')} ֏`;
  if (currency === 'USD') return `$${val.toLocaleString('en-US')}`;
  return `€${val.toLocaleString('en-US')}`;
}
