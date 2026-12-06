import React, { useState } from 'react';

const LOCATIONS: Array<{ label: string; aliases?: string[] }> = [
  { label: 'Bengaluru', aliases: ['bangalore', 'blr'] },
  { label: 'Chennai', aliases: ['madras', 'maa'] },
  { label: 'Hyderabad', aliases: ['hyd'] },
  { label: 'Pune', aliases: ['pnq'] },
  { label: 'Mumbai', aliases: ['bombay', 'bom'] },
  { label: 'Delhi NCR', aliases: ['new delhi', 'delhi', 'ncr'] },
  { label: 'Noida' },
  { label: 'Gurugram', aliases: ['gurgaon'] },
  { label: 'Kolkata', aliases: ['calcutta'] },
  { label: 'Ahmedabad' },
  { label: 'Kochi', aliases: ['cochin'] },
  { label: 'Coimbatore' },
  { label: 'Jaipur' },
  { label: 'Chandigarh' },
  { label: 'Indore' },
  { label: 'Thiruvananthapuram', aliases: ['trivandrum'] },
  { label: 'Visakhapatnam', aliases: ['vizag'] },
  { label: 'Vadodara', aliases: ['baroda'] },
  { label: 'Nagpur' },
  { label: 'Bhubaneswar' },
  { label: 'Surat' },
  { label: 'Mysuru', aliases: ['mysore'] },
  { label: 'Madurai' },
  { label: 'Vijayawada' },
  { label: 'Lucknow' },
  { label: 'Bhopal' },
  { label: 'Patna' },
  { label: 'Guwahati' },
  { label: 'Remote', aliases: ['wfh', 'work from home'] },
  { label: 'Pan India', aliases: ['anywhere in india'] },
  { label: 'Hybrid' },
  { label: 'USA', aliases: ['united states'] },
  { label: 'UK', aliases: ['united kingdom', 'london'] },
  { label: 'Singapore' },
  { label: 'Dubai / UAE', aliases: ['uae', 'dubai'] },
];

interface LocationComboboxProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
}

export const LocationCombobox: React.FC<LocationComboboxProps> = ({
  value,
  onChange,
  placeholder = 'Type to search or select location...',
  className = 'w-full rounded-xl border border-slate-300 bg-white p-2 text-sm',
}) => {
  const [open, setOpen] = useState(false);
  const query = (value || '').trim().toLowerCase();

  const matches = LOCATIONS.filter((loc) => {
    if (!query) return true;
    if (loc.label.toLowerCase().includes(query)) return true;
    return (loc.aliases || []).some((a) => a.includes(query));
  });

  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 180)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        placeholder={placeholder}
        className={className}
        autoComplete="off"
      />
      {open && matches.length > 0 && (
        <div className="absolute z-30 mt-1 max-h-52 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg text-xs">
          {matches.map((loc) => (
            <button
              key={loc.label}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onChange(loc.label);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between px-3 py-1.5 text-left text-slate-700 hover:bg-indigo-50 hover:text-indigo-900"
            >
              <span>{loc.label}</span>
              {value.trim().toLowerCase() === loc.label.toLowerCase() && (
                <span className="text-[10px] font-bold text-indigo-600">Selected</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
