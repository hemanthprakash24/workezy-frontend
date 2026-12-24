import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

interface PasswordInputProps {
  id?: string;
  name?: string;
  autoComplete?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  dark?: boolean;
  minLength?: number;
}

export const PasswordInput: React.FC<PasswordInputProps> = ({
  id,
  name,
  autoComplete,
  value,
  onChange,
  placeholder = 'Enter your password',
  required = true,
  dark = false,
  minLength,
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Lock className={`absolute left-3.5 top-3 h-4 w-4 ${dark ? 'text-slate-500' : 'text-slate-400'}`} />
      <input
        id={id}
        name={name}
        autoComplete={autoComplete}
        type={visible ? 'text' : 'password'}
        required={required}
        minLength={minLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={
          dark
            ? 'w-full rounded-xl border border-slate-800 bg-slate-900 py-2.5 pl-10 pr-10 text-xs text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500'
            : 'w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-xs text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500'
        }
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className={`absolute right-3 top-2.5 p-0.5 rounded transition cursor-pointer ${
          dark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-400 hover:text-slate-700'
        }`}
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
};
