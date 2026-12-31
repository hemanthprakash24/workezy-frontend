import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Briefcase,
  RefreshCw,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

const APP_CARDS = [
  {
    id: 'cybershield',
    name: 'Cyber THaD',
    to: '/cybershield',
    icon: ShieldCheck,
    cardClass:
      'border-emerald-400/40 bg-gradient-to-br from-[#071D18] via-[#063A2E] to-[#064E3B] hover:border-emerald-300 shadow-emerald-950/50',
    iconClass: 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35',
  },
  {
    id: 'ai-boardroom',
    name: 'AI Boardroom',
    to: '/ai-chiefs',
    icon: Bot,
    cardClass:
      'border-amber-300/40 bg-gradient-to-br from-[#1A1033] via-[#34166B] to-[#4C1D95] hover:border-amber-300 shadow-purple-950/50',
    iconClass: 'bg-amber-400/20 text-amber-200 border border-amber-300/35',
  },
  {
    id: 'hiring',
    name: 'Hiring',
    to: '/hiring',
    icon: Briefcase,
    cardClass:
      'border-sky-300/40 bg-gradient-to-br from-[#0F1B3D] via-[#162C68] to-[#1E3A8A] hover:border-sky-300 shadow-blue-950/50',
    iconClass: 'bg-sky-400/20 text-sky-200 border border-sky-300/35',
  },
] as const;

export const AppLauncherPage: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [statusError, setStatusError] = useState<string | null>(null);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      setStatusError(null);
    };
    const onOffline = () => {
      setIsOnline(false);
      setStatusError('You appear to be offline. Reconnect to open live workspaces.');
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return (
    <div
      className="min-h-screen bg-[#0B1026] text-white flex flex-col justify-between relative overflow-hidden"
      style={{
        paddingTop: 'max(1.5rem, env(safe-area-inset-top))',
        paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
        paddingLeft: 'max(1.25rem, env(safe-area-inset-left))',
        paddingRight: 'max(1.25rem, env(safe-area-inset-right))',
      }}
    >
      <SeoHead
        title="Workezzy App | Cyber THaD, AI Boardroom & Hiring"
        description="Workezzy installed app launcher for Cyber THaD, AI Boardroom, and Hiring."
        canonicalPath="/app"
        robots="noindex, nofollow"
      />

      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl"
      />

      {/* Centered Brand Logo Header */}
      <header className="relative z-10 mx-auto w-full max-w-md flex flex-col items-center pt-4">
        <div className="rounded-2xl bg-white px-5 py-2.5 shadow-xl shadow-black/30">
          <img
            src="/workezzy-logo.png?v=3e5424f2"
            alt="Workezzy"
            className="h-9 w-auto object-contain"
          />
        </div>
        <h1 className="mt-5 text-xl font-extrabold tracking-tight text-white">
          Welcome to Workezzy
        </h1>
        <p className="mt-1 text-xs font-medium text-slate-300">
          Choose a product to get started
        </p>
      </header>

      {/* Main Three-Card App Launcher (Name + Icon + Arrow only) */}
      <main className="relative z-10 mx-auto w-full max-w-md flex-1 flex flex-col justify-center py-8">
        {(!isOnline || statusError) && (
          <div
            role="alert"
            className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-500/15 px-4 py-3 text-xs text-amber-100"
          >
            <div className="flex items-center gap-2.5">
              <WifiOff className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              <span>{statusError || 'Offline mode: live data requires an internet connection.'}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                if (typeof navigator !== 'undefined' && navigator.onLine) {
                  setIsOnline(true);
                  setStatusError(null);
                } else {
                  setStatusError('Still offline. Check your connection and try again.');
                }
              }}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg bg-amber-400/20 px-2.5 py-1 font-bold text-amber-100 hover:bg-amber-400/30 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Retry
            </button>
          </div>
        )}

        <nav aria-label="Workezzy app products" className="grid grid-cols-1 gap-4">
          {APP_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.id}
                to={card.to}
                className={`group flex min-h-[88px] items-center justify-between gap-4 rounded-3xl border px-5 py-4 shadow-xl transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${card.cardClass}`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span
                    className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${card.iconClass}`}
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="truncate text-xl font-extrabold tracking-tight text-white">
                    {card.name}
                  </span>
                </div>
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-transform duration-200 group-hover:translate-x-1">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </nav>
      </main>

      <div className="relative z-10 mx-auto w-full max-w-md text-center text-[11px] font-medium text-slate-400">
        Workezzy
      </div>
    </div>
  );
};

export default AppLauncherPage;
