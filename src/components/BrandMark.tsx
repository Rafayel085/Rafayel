import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'w-9 h-9' }) => (
  <svg
    className={className}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Rafayel Atayan monogram"
  >
    <defs>
      <linearGradient id="raBrassGrad" x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F8F3E6" />
        <stop offset="55%" stopColor="#E9BF6C" />
        <stop offset="100%" stopColor="#C98E2B" />
      </linearGradient>
    </defs>
    <path
      d="M 45 8 C 36 22, 27 38, 22 50 C 19 56, 11 55, 11 48 C 11 42, 19 42, 27 46"
      stroke="url(#raBrassGrad)"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 45 8 C 40 24, 35 38, 34 52"
      stroke="url(#raBrassGrad)"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 25 23 C 35 25, 52 21, 52 29 C 52 36, 41 37, 35 35 C 40 43, 45 53, 51 51 C 56 49, 55 41, 49 42 C 45 43, 44 48, 47 51"
      stroke="url(#raBrassGrad)"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
