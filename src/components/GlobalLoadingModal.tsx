import React, { useEffect, useState } from 'react';

export type LoadingModalContext = 'resume' | 'jobs' | 'profile' | 'default';

interface GlobalLoadingModalProps {
  isOpen?: boolean;
  title?: string;
  subtitle?: string;
  context?: LoadingModalContext;
}

const MICRO_COPY: Record<LoadingModalContext, string[]> = {
  resume: [
    "Translating 'team player' into real project evidence...",
    "Separating actual coding from 'changed the Wi-Fi password'...",
    'Scanning for hidden superpowers and 3-category skills...',
    'Teaching our AI to read between your bullet points...',
    'Cross-checking experience (no buzzwords were harmed)...',
  ],
  jobs: [
    'Hunting down recruiters who actually reply...',
    'Matching your real projects with companies that deserve them...',
    "Filtering out '10 years experience for an entry-level role'...",
    'Aligning your skill evidence with top open roles...',
  ],
  profile: [
    'Organizing your verified project evidence...',
    'Polishing your career timeline and skill proof...',
    'Checking your readiness score against live requirements...',
    'Almost ready—good things take a second...',
  ],
  default: [
    'Brewing fresh career insights...',
    'Polishing the pixels and crunching the data...',
    'Teaching our AI recruiter to type faster...',
    'Almost ready—good things take a second...',
  ],
};

export const GlobalLoadingModal: React.FC<GlobalLoadingModalProps> = ({
  isOpen = true,
  title = 'Working on it...',
  subtitle,
  context = 'default',
}) => {
  const messages = MICRO_COPY[context] || MICRO_COPY.default;
  const [msgIndex, setMsgIndex] = useState(0);
  const [progress, setProgress] = useState(14);

  useEffect(() => {
    if (!isOpen) return;
    setMsgIndex(0);
    setProgress(14);

    const msgTimer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % messages.length);
    }, 2400);

    const progTimer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 92) return 92;
        const step = prev < 50 ? 6 : prev < 75 ? 3 : 1;
        return Math.min(92, prev + step);
      });
    }, 350);

    return () => {
      clearInterval(msgTimer);
      clearInterval(progTimer);
    };
  }, [isOpen, context, messages.length]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-busy="true"
      aria-label={title}
    >
      <style>{`
        @keyframes scan {
          0%, 100% { top: 8%; opacity: 0.9; }
          50% { top: 86%; opacity: 1; }
        }
        @keyframes docFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
      `}</style>

      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl border border-slate-100 text-center">
        {/* Workezzy Brand Logo */}
        <div className="mb-5 flex justify-center">
          <div className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-3.5 py-1.5 shadow-sm">
            <img
              src="/workezzy-logo.png"
              alt="Workezzy"
              className="h-7 w-auto object-contain"
            />
          </div>
        </div>

        {/* Floating Dark-Navy Mini-Document with Laser Scanner */}
        <div className="mx-auto mb-6 flex justify-center">
          <div
            className="relative w-28 h-36 rounded-xl bg-slate-900 p-3.5 shadow-xl border border-indigo-500/30 overflow-hidden flex flex-col justify-between"
            style={{ animation: 'docFloat 3s ease-in-out infinite' }}
          >
            {/* Header row inside mini-document */}
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 rounded-md bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center shrink-0">
                <span className="text-[10px] font-black text-white">W</span>
              </div>
              <div className="flex-1 space-y-1">
                <div className="h-1.5 w-12 rounded-full bg-slate-600 animate-pulse" />
                <div className="h-1 w-8 rounded-full bg-slate-700" />
              </div>
            </div>

            {/* Animated placeholder content lines */}
            <div className="space-y-2 my-2">
              <div className="h-1.5 w-full rounded-full bg-slate-700/90 animate-pulse" />
              <div className="h-1.5 w-5/6 rounded-full bg-slate-700/80 animate-pulse" />
              <div className="h-1.5 w-4/6 rounded-full bg-indigo-400/40 animate-pulse" />
              <div className="h-1.5 w-full rounded-full bg-slate-700/80 animate-pulse" />
              <div className="h-1.5 w-3/4 rounded-full bg-emerald-400/40 animate-pulse" />
            </div>

            {/* Footer pill inside mini-document */}
            <div className="flex items-center justify-between">
              <div className="h-2 w-9 rounded-full bg-emerald-500/30 border border-emerald-400/40" />
              <div className="h-2 w-7 rounded-full bg-indigo-500/30 border border-indigo-400/40" />
            </div>

            {/* Glowing Emerald-to-Indigo Laser Scanner Bar */}
            <div
              className="pointer-events-none absolute left-1 right-1 h-1 rounded-full bg-gradient-to-r from-emerald-400 via-indigo-400 to-emerald-400 shadow-[0_0_12px_3px_rgba(16,185,129,0.75)]"
              style={{ animation: 'scan 1.9s ease-in-out infinite' }}
            />
          </div>
        </div>

        {/* Main Title */}
        <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">{title}</h3>

        {/* Rotating Context-Aware Micro-Copy */}
        <p
          key={msgIndex}
          className="mt-2 min-h-[2.5rem] text-xs font-medium text-indigo-700 leading-relaxed transition-opacity duration-300"
        >
          {subtitle || messages[msgIndex]}
        </p>

        {/* Animated Gradient Progress Bar */}
        <div className="mt-4">
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[10px] font-semibold text-slate-400">
            <span>Workezzy Intelligence</span>
            <span>{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlobalLoadingModal;
