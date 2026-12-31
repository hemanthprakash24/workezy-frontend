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
    subtitle: 'Digital safety, scam checks & family/device guidance',
    to: '/cybershield',
    icon: ShieldCheck,
    cardClass:
      'border-emerald-400/35 bg-gradient-to-br from-[#071D18] to-[#064E3B] text-white hover:border-emerald-300',
    iconClass: 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30',
  },
  {
    id: 'ai-boardroom',
    name: 'AI Boardroom',
    subtitle: 'AI CEO & AI Chief Sales Officer plans and workspaces',
    to: '/ai-chiefs',
    icon: Bot,
    cardClass:
      'border-amber-300/35 bg-gradient-to-br from-[#1A1033] to-[#4C1D95] text-white hover:border-amber-300',
    iconClass: 'bg-amber-400/20 text-amber-200 border border-amber-300/30',
  },
  {
    id: 'hiring',
    name: 'Hiring',
    subtitle: 'Candidate job portal & HireSmart (Recruiter) ATS',
    to: '/hiring',
    icon: Briefcase,
    cardClass:
      'border-sky-300/35 bg-gradient-to-br from-[#0F1B3D] to-[#1E3A8A] text-white hover:border-sky-300',
    iconClass: 'bg-sky-400/20 text-sky-200 border border-sky-300/30',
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
      setStatusError('You appear to be offline. Reconnect to load live workspaces or checkout.');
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
      className="min-h-screen bg-[#0B1026] text-white flex flex-col justify-between"
      style={{
        paddingTop: 'max(1rem, env(safe-area-inset-top))',
        paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))',
        paddingLeft: 'max(1rem, env(safe-area-inset-left))',
        paddingRight: 'max(1rem, env(safe-area-inset-right))',
      }}
    >
      <SeoHead
        title="Workezzy App | Cyber THaD, AI Boardroom & Hiring"
        description="Workezzy installed app launcher for Cyber THaD, AI Boardroom, and Hiring."
        canonicalPath="/app"
        robots="noindex, nofollow"
      />

      {/* Minimal App Shell Header */}
      <header className="mx-auto w-full max-w-2xl flex items-center justify-center py-2">
        <img src="/workezzy-logo.png?v=3e5424f2" alt="Workezzy" className="h-10 w-auto rounded-lg bg-white px-3 py-1 object-contain" />
      </header>

      {/* Main Three-Card App Launcher */}
      <main className="mx-auto w-full max-w-2xl flex-1 flex flex-col justify-center py-6">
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

        <div className="mb-5 text-center">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
            Choose a Workezzy Product
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">
            Tap a product to open its workspace or review plans.
          </p>
        </div>

        <nav aria-label="Workezzy app products" className="grid grid-cols-1 gap-4">
          {APP_CARDS.map((card) => {
            const Icon = card.icon;
            const target = card.to;
            return (
              <Link
                key={card.id}
                to={target}
                className={`group flex min-h-[96px] items-center justify-between gap-4 rounded-3xl border p-5 shadow-lg transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${card.cardClass}`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span
                    className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${card.iconClass}`}
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-lg font-extrabold tracking-tight text-white">
                      {card.name}
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-200 leading-snug">
                      {card.subtitle}
                    </span>
                  </div>
                </div>
                <ArrowRight
                  className="h-5 w-5 shrink-0 text-white/80 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </nav>
      </main>

      <div className="mx-auto w-full max-w-2xl text-center text-[11px] text-slate-400">
        Workezzy App · Independent product access
      </div>
    </div>
  );
};

export default AppLauncherPage;
