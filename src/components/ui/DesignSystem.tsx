import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ChevronDown, Inbox, Loader2 } from 'lucide-react';
import type { DivisionTheme } from '../../styles/designTokens';

const BADGE_CLASSES: Record<DivisionTheme, string> = {
  corporate: 'bg-[#E9E5FF] text-[#6246EA] border-[#D6CEFF]',
  cybershield: 'bg-[#D1FAE5] text-[#064E3B] border-[#A7F3D0]',
  aiChiefs: 'bg-[#F3E8FF] text-[#4C1D95] border-[#DDD6FE]',
  hiresmart: 'bg-[#DBEAFE] text-[#1E3A8A] border-[#BFDBFE]',
};

const BUTTON_CLASSES: Record<DivisionTheme, string> = {
  corporate: 'bg-[#6246EA] hover:bg-[#5237D6] text-white shadow-sm',
  cybershield: 'bg-[#064E3B] hover:bg-[#053E2F] text-white shadow-sm',
  aiChiefs: 'bg-[#4C1D95] hover:bg-[#3E167A] text-white shadow-sm',
  hiresmart: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm',
};

export const ProductBadge: React.FC<{
  theme?: DivisionTheme;
  children: React.ReactNode;
  className?: string;
}> = ({ theme = 'corporate', children, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider ${BADGE_CLASSES[theme]} ${className}`}
  >
    {children}
  </span>
);

export const SectionHeading: React.FC<{
  label?: string;
  theme?: DivisionTheme;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
}> = ({ label, theme = 'corporate', title, subtitle, align = 'left' }) => (
  <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
    {label && <ProductBadge theme={theme}>{label}</ProductBadge>}
    <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
      {title}
    </h2>
    {subtitle && (
      <p className="mt-3 text-base sm:text-lg leading-relaxed text-slate-600">{subtitle}</p>
    )}
  </div>
);

export const BrandButton: React.FC<{
  theme?: DivisionTheme;
  variant?: 'primary' | 'outline';
  to?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  children: React.ReactNode;
  className?: string;
}> = ({
  theme = 'corporate',
  variant = 'primary',
  to,
  onClick,
  type = 'button',
  children,
  className = '',
}) => {
  const base =
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#6246EA]';
  const style =
    variant === 'primary'
      ? BUTTON_CLASSES[theme]
      : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50';

  if (to) {
    return (
      <Link to={to} className={`${base} ${style} ${className}`}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} className={`${base} ${style} ${className}`}>
      {children}
    </button>
  );
};

export const ImageContainer: React.FC<{
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}> = ({ src, alt, className = '', eager = false }) => (
  <div className={`overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm ${className}`}>
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className="h-full w-full object-cover"
    />
  </div>
);

export interface FaqItem {
  q: string;
  a: string;
}

export const FaqAccordion: React.FC<{ items: FaqItem[] }> = ({ items }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return (
    <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-sm sm:text-base font-bold text-slate-900 hover:bg-slate-50 transition"
            >
              <span>{item.q}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                  isOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-sm leading-relaxed text-slate-600">{item.a}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const LoadingState: React.FC<{ label?: string }> = ({ label = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center gap-2 py-12 text-slate-500">
    <Loader2 className="h-6 w-6 animate-spin text-[#6246EA]" aria-hidden="true" />
    <p className="text-sm font-medium">{label}</p>
  </div>
);

export const EmptyState: React.FC<{ title: string; subtitle?: string }> = ({ title, subtitle }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-10 text-center">
    <Inbox className="h-8 w-8 text-slate-400" aria-hidden="true" />
    <p className="mt-3 text-sm font-bold text-slate-800">{title}</p>
    {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
  </div>
);

export const ErrorState: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
    <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
    <span>{message}</span>
  </div>
);
