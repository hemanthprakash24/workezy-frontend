import React from 'react';

interface HireSmartBrandProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  showPoweredBy?: boolean;
  inverted?: boolean;
  className?: string;
}

export const HireSmartBrand: React.FC<HireSmartBrandProps> = ({
  size = 'md',
  showTagline = false,
  showPoweredBy = false,
  inverted = false,
  className = '',
}) => {
  const titleSize =
    size === 'lg' ? 'text-3xl sm:text-4xl' : size === 'sm' ? 'text-base' : 'text-xl';
  const markSize =
    size === 'lg' ? 'h-10 w-10 text-base' : size === 'sm' ? 'h-7 w-7 text-xs' : 'h-8 w-8 text-sm';

  return (
    <div className={`inline-flex flex-col ${className}`}>
      <div className="inline-flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className={`inline-flex ${markSize} items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] via-[#2563EB] to-[#8B5CF6] font-extrabold tracking-tight text-white shadow-sm ring-1 ring-inset ring-white/20`}
        >
          HS
        </span>
        <span className={`${titleSize} font-extrabold tracking-tight ${inverted ? 'text-white' : 'text-[#0F172A]'}`}>
          Hire
          <span className="bg-gradient-to-r from-[#4F46E5] via-[#2563EB] to-[#8B5CF6] bg-clip-text text-transparent">
            Smart
          </span>
        </span>
      </div>

      {showTagline && (
        <p className={`mt-1 text-xs font-medium tracking-wide ${inverted ? 'text-slate-300' : 'text-[#64748B]'}`}>
          Intelligence behind every hire.
        </p>
      )}

      {showPoweredBy && (
        <span
          className={`mt-1 text-[11px] font-semibold uppercase tracking-wider ${
            inverted ? 'text-indigo-300' : 'text-indigo-600'
          }`}
        >
          Powered by Workezzy
        </span>
      )}
    </div>
  );
};
