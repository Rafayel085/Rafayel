import React from 'react';
import { Lang } from '../data/portfolioData';

export interface PaymentWallet {
  id: string;
  name: string;
  group: 'am' | 'intl';
  easy?: boolean;
  url: string;
  noteHy: string;
  noteEn: string;
  noteRu: string;
  cardBg?: string;
  brand: React.ReactNode;
}

export const PAYMENT_WALLETS: PaymentWallet[] = [
  // Armenian Wallets & Banks (Priority #1 — real logos provided by Rafayel)
  {
    id: 'idram',
    name: 'Idram',
    group: 'am',
    easy: true,
    url: 'https://banking.idram.am/',
    noteHy: 'Ամենահարմարը ՀՀ-ում · QR',
    noteEn: 'Fastest in Armenia · QR',
    noteRu: 'Самый удобный в РА · QR',
    brand: (
      <img
        src="/assets/aistudio/dbd179b53c845365bd78e80648327042_8b578a62.png"
        alt="Idram"
        className="h-7 w-full object-contain scale-[1.18]"
      />
    ),
  },
  {
    id: 'ameriabank',
    name: 'Ameriabank',
    group: 'am',
    easy: true,
    url: 'https://online.ameriabank.am/',
    noteHy: 'Բանկային փոխանցում / քարտ',
    noteEn: 'Bank transfer / Card',
    noteRu: 'Банковский перевод / карта',
    brand: (
      <div className="flex items-center justify-center gap-1.5 w-full">
        <img
          src="/assets/aistudio/download_dcd6006d.png"
          alt="Ameriabank"
          className="h-7 w-7 rounded-md object-cover shrink-0"
        />
        <span className="text-[11px] font-extrabold tracking-tight text-[#3E8E22] whitespace-nowrap">
          Ameriabank
        </span>
      </div>
    ),
  },
  {
    id: 'telcell',
    name: 'Telcell Wallet',
    group: 'am',
    easy: true,
    url: 'https://telcell.am/',
    noteHy: 'Արագ էլ․ դրամապանակ',
    noteEn: 'Instant mobile wallet',
    noteRu: 'Быстрый кошелёк',
    brand: (
      <div className="flex items-center justify-center gap-1.5 w-full">
        <img
          src="/assets/aistudio/unnamed_25574507.png"
          alt="Telcell Wallet"
          className="h-7 w-7 rounded-md object-cover shrink-0"
        />
        <span className="text-[12px] font-extrabold tracking-tight text-[#FF5F3F] whitespace-nowrap">
          Telcell
        </span>
      </div>
    ),
  },
  {
    id: 'easypay',
    name: 'EasyPay',
    group: 'am',
    easy: true,
    url: 'https://www.easypay.am/',
    noteHy: 'EasyWallet / տերմինալ',
    noteEn: 'EasyWallet / terminal',
    noteRu: 'EasyWallet / терминал',
    cardBg: 'bg-[#f6f6f6]',
    brand: (
      <img
        src="/assets/aistudio/images_021f0010.png"
        alt="EasyPay"
        className="h-7 w-full object-contain scale-[1.32]"
      />
    ),
  },
  {
    id: 'idbank',
    name: 'IDBank',
    group: 'am',
    url: 'https://idbank.am/',
    noteHy: 'Idram & IDBank',
    noteEn: 'Idram & IDBank',
    noteRu: 'Idram и IDBank',
    brand: (
      <img
        src="/assets/aistudio/images__2__b1f4cb86.png"
        alt="IDBank"
        className="h-6 w-full object-contain"
      />
    ),
  },
  {
    id: 'evocabank',
    name: 'Evocabank',
    group: 'am',
    url: 'https://www.evoca.am/',
    noteHy: 'EvocaTOUCH / քարտ',
    noteEn: 'EvocaTOUCH / card',
    noteRu: 'EvocaTOUCH / карта',
    brand: (
      <img
        src="/assets/aistudio/images__3__58c7cf35.png"
        alt="Evocabank"
        className="h-8 w-full object-contain"
      />
    ),
  },
  {
    id: 'acba',
    name: 'Acba Bank',
    group: 'am',
    url: 'https://www.acba.am/',
    noteHy: 'acba digital / քարտ',
    noteEn: 'acba digital / card',
    noteRu: 'acba digital / карта',
    brand: (
      <img
        src="/assets/aistudio/images__4__bd5f11fc.png"
        alt="Acba Bank"
        className="h-7 w-full object-contain scale-[1.12]"
      />
    ),
  },
  {
    id: 'fastshift',
    name: 'FastShift',
    group: 'am',
    url: 'https://fastshift.am/',
    noteHy: 'Էլեկտրոնային դրամապանակ',
    noteEn: 'Digital wallet',
    noteRu: 'Цифровой кошелёк',
    brand: (
      <div className="flex items-center justify-center gap-1.5 w-full">
        <img
          src="/assets/aistudio/images__9__16d3f101.jpg"
          alt="FastShift"
          className="h-7 w-7 rounded-md object-cover shrink-0"
        />
        <span className="text-[11px] font-extrabold tracking-tight text-[#7E22CE] whitespace-nowrap">
          FastShift
        </span>
      </div>
    ),
  },
  {
    id: 'inecobank',
    name: 'Inecobank',
    group: 'am',
    url: 'https://www.inecobank.am/',
    noteHy: 'InecoMobile / փոխանցում',
    noteEn: 'InecoMobile / transfer',
    noteRu: 'InecoMobile / перевод',
    brand: (
      <div className="relative w-[108px] h-[24px] overflow-hidden shrink-0">
        <img
          src="/assets/aistudio/images__8__fc8bcf18.jpg"
          alt="Inecobank"
          className="absolute w-[146%] max-w-none -left-[10%] -top-[165%]"
        />
      </div>
    ),
  },
  {
    id: 'ardshinbank',
    name: 'Ardshinbank',
    group: 'am',
    url: 'https://www.ardshinbank.am/',
    noteHy: 'Բանկային փոխանցում',
    noteEn: 'Bank transfer',
    noteRu: 'Банковский перевод',
    brand: (
      <div className="flex items-center justify-center gap-1.5 w-full">
        <img
          src="/assets/aistudio/images_32f1a8ca.jpg"
          alt="Ardshinbank"
          className="h-7 w-7 rounded-md object-cover shrink-0"
        />
        <span className="text-[10.5px] font-extrabold tracking-tight text-[#0D3E8F] whitespace-nowrap">
          Ardshinbank
        </span>
      </div>
    ),
  },
  {
    id: 'arca',
    name: 'ArCa',
    group: 'am',
    url: 'https://arca.am/',
    noteHy: 'ՀՀ ազգային քարտ',
    noteEn: 'Armenian national card',
    noteRu: 'Национальная карта РА',
    brand: (
      <img
        src="/assets/aistudio/ArCa_Logo_47efdb26.png"
        alt="ArCa"
        className="h-5 w-full object-contain"
      />
    ),
  },

  // International Payment Systems (iconic brand marks)
  {
    id: 'paypal',
    name: 'PayPal',
    group: 'intl',
    easy: true,
    url: 'https://www.paypal.com/donate/?hosted_button_id=LXPCSFPZCFPHC',
    noteHy: 'Ամենահարմարը աշխարհով մեկ',
    noteEn: 'Easiest globally',
    noteRu: 'Удобно по всему миру',
    brand: (
      <svg viewBox="0 0 112 28" className="h-5 w-auto" aria-label="PayPal">
        <path
          d="M11.7 5.2h6.8c3.6 0 5.5 1.8 4.9 5.3-.7 3.8-3.4 5.7-7.4 5.7h-2.1c-.5 0-.9.3-1 .8l-.9 5.5c-.1.4-.4.7-.8.7H7.4c-.5 0-.8-.4-.7-.9L9.8 6.8c.2-.9.9-1.6 1.9-1.6z"
          fill="#003087"
        />
        <path
          d="M15.8 9.2h5.9c2.9 0 4.5 1.5 4 4.5-.6 3.2-2.9 4.8-6.3 4.8h-1.8c-.4 0-.8.3-.9.7l-.8 4.6c-.1.3-.3.6-.7.6h-3.1c-.4 0-.7-.3-.6-.8l2.5-12.9c.2-.8.9-1.5 1.8-1.5z"
          fill="#0079C1"
        />
        <text x="31" y="20" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontStyle="italic" fontSize="16.5" fill="#003087">
          Pay
          <tspan fill="#0079C1">Pal</tspan>
        </text>
      </svg>
    ),
  },
  {
    id: 'visa',
    name: 'Visa',
    group: 'intl',
    easy: true,
    url: 'https://www.paypal.com/donate/?hosted_button_id=LXPCSFPZCFPHC',
    noteHy: 'Միջազգային քարտեր',
    noteEn: 'Global debit / credit',
    noteRu: 'Международные карты',
    brand: (
      <svg viewBox="0 0 86 28" className="h-5 w-auto" aria-label="Visa">
        <path d="M31.7 21.8h-4.6l2.9-16.4h4.6l-2.9 16.4zM23.5 5.4l-4.4 11.2-.5-2.4-1.6-7.4c-.2-.9-.9-1.4-1.9-1.4H8.6l-.1.4c1.6.4 3.4 1 4.5 1.7l3.7 14.3h4.8l7.3-16.4h-5.3zm36.2 16.4h4.2L60.2 5.4h-3.7c-1 0-1.9.6-2.2 1.4L47.5 21.8h4.8l1-2.6h5.9l.5 2.6zm-5.1-6.2l2.4-6.4 1.4 6.4h-3.8zM47.1 9.4l.7-3.6c-1.2-.5-2.7-.8-4.5-.8-4.6 0-7.9 2.4-7.9 5.9 0 2.6 2.3 4 4.1 4.8 1.8.8 2.4 1.4 2.4 2.1 0 1.2-1.4 1.7-2.7 1.7-1.8 0-2.9-.3-4.5-.9l-.6-.3-.7 3.9c1.2.5 3.3.9 5.4.9 5 0 8.2-2.4 8.3-6.1 0-2-1.2-3.6-3.9-4.9-1.6-.8-2.6-1.3-2.6-2.1 0-.7.8-1.5 2.6-1.5 1.5 0 2.6.3 3.4.6l.5.3z" fill="#1A1F71" />
      </svg>
    ),
  },
  {
    id: 'mastercard',
    name: 'Mastercard',
    group: 'intl',
    easy: true,
    url: 'https://www.paypal.com/donate/?hosted_button_id=LXPCSFPZCFPHC',
    noteHy: 'Միջազգային քարտեր',
    noteEn: 'Global debit / credit',
    noteRu: 'Международные карты',
    brand: (
      <svg viewBox="0 0 120 28" className="h-5 w-auto" aria-label="Mastercard">
        <circle cx="17" cy="14" r="10.2" fill="#EB001B" />
        <circle cx="30" cy="14" r="10.2" fill="#F79E1B" />
        <path
          d="M23.5 6.2a10.2 10.2 0 0 1 0 15.6 10.2 10.2 0 0 1 0-15.6z"
          fill="#FF5F00"
        />
        <text x="45" y="18.8" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="12.5" fill="#111827">
          mastercard
        </text>
      </svg>
    ),
  },
  {
    id: 'applepay',
    name: 'Apple Pay',
    group: 'intl',
    url: 'https://www.paypal.com/donate/?hosted_button_id=LXPCSFPZCFPHC',
    noteHy: 'iPhone / Mac վճարում',
    noteEn: 'Express iOS / Mac pay',
    noteRu: 'Оплата iPhone / Mac',
    brand: (
      <svg viewBox="0 0 88 28" className="h-5 w-auto" aria-label="Apple Pay">
        <path
          d="M21.9 10.1c-.1.1-2.1 1.2-2.1 3.7 0 2.9 2.5 3.9 2.6 4-.1.1-.4 1.4-1.3 2.7-.8 1.2-1.7 2.4-3 2.4-1.3 0-1.6-.8-3.1-.8-1.5 0-2 .8-3.2.8-1.3 0-2.2-1.3-3-2.5-1.6-2.4-2.9-6.6-1.2-9.5.8-1.4 2.3-2.3 3.9-2.4 1.2 0 2.4.8 3.2.8.8 0 2.2-1 3.7-.9.6 0 2.4.2 3.3 1.7zm-4.1-2.8c.7-.8 1.1-1.9 1-3-.9 0-2.1.6-2.8 1.4-.6.7-1.1 1.8-1 2.9 1.1.1 2.1-.5 2.8-1.3z"
          fill="#000"
        />
        <text x="29" y="20.5" fontFamily="-apple-system, BlinkMacSystemFont, Arial, sans-serif" fontWeight="600" fontSize="17" fill="#000">
          Pay
        </text>
      </svg>
    ),
  },
  {
    id: 'googlepay',
    name: 'Google Pay',
    group: 'intl',
    url: 'https://www.paypal.com/donate/?hosted_button_id=LXPCSFPZCFPHC',
    noteHy: 'Android / Chrome վճարում',
    noteEn: 'Express Google Wallet',
    noteRu: 'Быстрая оплата Google',
    brand: (
      <svg viewBox="0 0 88 28" className="h-5 w-auto" aria-label="Google Pay">
        <path d="M26.2 14.3c0-.7-.1-1.3-.2-1.9H17v3.6h5.2c-.2 1.2-.9 2.2-1.9 2.9v2.4h3c1.8-1.7 2.9-4.1 2.9-7z" fill="#4285F4" />
        <path d="M17 23.6c2.6 0 4.8-.9 6.3-2.3l-3-2.4c-.9.6-2 1-3.3 1-2.5 0-4.7-1.7-5.5-4H8.4v2.5c1.6 3.1 4.8 5.2 8.6 5.2z" fill="#34A853" />
        <path d="M11.5 15.9c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9V9.6H8.4C7.8 10.9 7.4 12.4 7.4 14s.4 3.1 1 4.4l3.1-2.5z" fill="#FBBC05" />
        <path d="M17 8.1c1.4 0 2.7.5 3.7 1.4l2.7-2.7C21.7 5.2 19.6 4.4 17 4.4c-3.8 0-7 2.1-8.6 5.2l3.1 2.5c.8-2.3 3-4 5.5-4z" fill="#EA4335" />
        <text x="31" y="20" fontFamily="Arial, Helvetica, sans-serif" fontWeight="600" fontSize="16" fill="#5F6368">
          Pay
        </text>
      </svg>
    ),
  },
  {
    id: 'stripe',
    name: 'Stripe',
    group: 'intl',
    url: 'https://stripe.com/',
    noteHy: 'Օնլայն քարտային հղում',
    noteEn: 'Hosted card checkout',
    noteRu: 'Онлайн-оплата картой',
    brand: (
      <svg viewBox="0 0 82 28" className="h-5 w-auto" aria-label="Stripe">
        <text x="8" y="21" fontFamily="Arial, Helvetica, sans-serif" fontWeight="900" fontSize="20" letterSpacing="-0.5" fill="#635BFF">
          stripe
        </text>
      </svg>
    ),
  },
  {
    id: 'revolut',
    name: 'Revolut',
    group: 'intl',
    url: 'https://www.revolut.com/',
    noteHy: 'Եվրոպա / արագ փոխանցում',
    noteEn: 'EU & UK instant transfer',
    noteRu: 'Быстрый перевод ЕС/UK',
    brand: (
      <svg viewBox="0 0 92 28" className="h-5 w-auto" aria-label="Revolut">
        <text x="8" y="20.5" fontFamily="Arial, Helvetica, sans-serif" fontWeight="900" fontSize="18" letterSpacing="-0.6" fill="#111111">
          Revolut
        </text>
      </svg>
    ),
  },
  {
    id: 'wise',
    name: 'Wise',
    group: 'intl',
    url: 'https://wise.com/',
    noteHy: 'Միջազգային ցածր միջնորդավճար',
    noteEn: 'Low-fee global wire',
    noteRu: 'Международный перевод',
    brand: (
      <svg viewBox="0 0 90 28" className="h-5 w-auto" aria-label="Wise">
        <rect x="4" y="4" width="20" height="20" rx="5" fill="#9FE870" />
        <path d="M10.2 19.2l3.1-5.5L9.8 9.2h9.4l-4.5 10h-4.5z" fill="#163300" />
        <text x="29" y="20" fontFamily="Arial, Helvetica, sans-serif" fontWeight="900" fontSize="16" fill="#163300">
          WISE
        </text>
      </svg>
    ),
  },
  {
    id: 'swift',
    name: 'SWIFT Wire',
    group: 'intl',
    url: 'https://online.ameriabank.am/',
    noteHy: 'Միջբանկային փոխանցում',
    noteEn: 'International bank wire',
    noteRu: 'Международный счёт',
    brand: (
      <svg viewBox="0 0 96 28" className="h-5 w-auto" aria-label="SWIFT">
        <circle cx="13" cy="14" r="9" fill="#0F172A" />
        <ellipse cx="13" cy="14" rx="4" ry="8.5" fill="none" stroke="#60A5FA" strokeWidth="1.2" />
        <line x1="4.5" y1="14" x2="21.5" y2="14" stroke="#60A5FA" strokeWidth="1.2" />
        <text x="27" y="18.5" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="13.5" fill="#0F172A">
          SWIFT
        </text>
      </svg>
    ),
  },
];

export const CompactPaymentStrip: React.FC<{ lang: Lang }> = ({ lang }) => {
  const featuredIds = ['idram', 'ameriabank', 'telcell', 'arca', 'paypal', 'visa', 'mastercard'];
  const featured = PAYMENT_WALLETS.filter((w) => featuredIds.includes(w.id));
  return (
    <div className="space-y-2">
      <p className="text-[11px] text-[#8f9cb5]">
        {lang === 'hy'
          ? 'Հիմնական հարմար տարբերակներ․'
          : lang === 'ru'
          ? 'Основные способы:'
          : 'Popular methods:'}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {featured.map((w) => (
          <span
            key={w.id}
            title={w.name}
            className={`inline-flex items-center justify-center h-8 px-2 rounded-md border border-[#6fa3e6]/25 shadow-sm overflow-hidden ${
              w.cardBg || 'bg-white'
            }`}
          >
            <span className="scale-[0.82] origin-center flex items-center">{w.brand}</span>
          </span>
        ))}
      </div>
    </div>
  );
};
