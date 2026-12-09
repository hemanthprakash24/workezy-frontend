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
    "🔍 Mining actual evidence... (filtered out 'good at Googling things')",
    "🎯 Separating real project impact from 'helped a friend once'...",
    "☕ Converting 'Late Night Coffee' into verified skill evidence...",
    '🤖 Teaching our AI to read between your bullet points...',
    '🏆 Unlocking your 3-category skill capsules...',
  ],
  jobs: [
    '🎯 Matching your real projects with companies that deserve them...',
    '🔍 Hunting down recruiters who actually reply...',
    "🛡️ Filtering out '10 years experience for an entry-level role'...",
    '🏆 Aligning your 3-category skill capsules with open roles...',
  ],
  profile: [
    '🔍 Polishing your verified project evidence capsules...',
    '🎯 Calibrating your career readiness & skill density...',
    '🤖 Organizing projects, responsibilities & skill proof...',
    '🏆 Unlocking your achievement showcase...',
  ],
  default: [
    '☕ Brewing fresh career intelligence...',
    '🤖 Teaching our AI recruiter to type faster...',
    '🎯 Polishing the pixels and crunching verified evidence...',
    '🏆 Almost ready — good things take a second...',
  ],
};

export const GlobalLoadingModal: React.FC<GlobalLoadingModalProps> = ({
  isOpen = true,
  title,
  subtitle,
  context = 'default',
}) => {
  const resolvedTitle =
    title || (context === 'resume' || context === 'profile' ? 'Unlocking Your Achievements...' : 'Working on it...');
  const messages = MICRO_COPY[context] || MICRO_COPY.default;
  const [msgIndex, setMsgIndex] = useState(0);
  const [progress, setProgress] = useState(15);

  useEffect(() => {
    if (!isOpen) return;
    setMsgIndex(0);
    setProgress(15);

    const msgTimer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % messages.length);
    }, 2400);

    const progTimer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 94) return 94;
        const step = prev < 50 ? 6 : prev < 78 ? 3 : 1;
        return Math.min(94, prev + step);
      });
    }, 320);

    return () => {
      clearInterval(msgTimer);
      clearInterval(progTimer);
    };
  }, [isOpen, context, messages.length]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080d1e]/92 backdrop-blur-md animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-busy="true"
      aria-label={resolvedTitle}
    >
      <style>{`
        @keyframes capsuleFloatA {
          0%, 100% { transform: translateY(0px) rotate(-3deg); }
          50% { transform: translateY(-7px) rotate(3deg); }
        }
        @keyframes capsuleFloatB {
          0%, 100% { transform: translateY(0px) rotate(2deg); }
          50% { transform: translateY(-9px) rotate(-4deg); }
        }
        @keyframes clawSweep {
          0%, 100% { transform: translate(0px, 0px); }
          25% { transform: translate(-34px, 18px); }
          50% { transform: translate(0px, 26px); }
          75% { transform: translate(34px, 14px); }
        }
        @keyframes gaugeNeedle {
          0%, 100% { transform: rotate(-28deg); }
          50% { transform: rotate(36deg); }
        }
        @keyframes robotBob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes orbPop {
          0%, 40% { transform: translateY(-28px) scale(0.7); opacity: 0; }
          60%, 85% { transform: translateY(0px) scale(1); opacity: 1; }
          100% { transform: translateY(4px) scale(0.85); opacity: 0; }
        }
        @keyframes barberStripes {
          0% { background-position: 0 0; }
          100% { background-position: 28px 0; }
        }
      `}</style>

      <div className="relative w-full max-w-lg rounded-3xl bg-[#0b132b] p-6 sm:p-8 shadow-[0_0_60px_rgba(139,92,246,0.28)] border border-cyan-500/25 text-center overflow-hidden">
        {/* Subtle ambient cyan & violet glows */}
        <div className="pointer-events-none absolute -top-20 -left-20 h-56 w-56 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-violet-500/20 blur-3xl" />

        {/* Official Workezzy Logo with Cyan/Violet Ambient Glow */}
        <div className="relative mb-3 flex justify-center">
          <div className="inline-flex items-center justify-center rounded-xl bg-[#080d1e] px-4 py-1.5 border border-cyan-400/30 shadow-[0_0_24px_rgba(6,182,212,0.35)]">
            <img
              src="/workezzy-logo.png"
              alt="Workezzy"
              className="h-7 w-auto object-contain"
            />
          </div>
        </div>

        {/* AI Skill Capsule Machine Centerpiece + Helper Robot */}
        <div className="relative mx-auto w-full max-w-[360px] mb-2">
          <svg
            viewBox="0 0 360 225"
            className="w-full h-auto drop-shadow-[0_10px_25px_rgba(6,182,212,0.2)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="domeGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.22" />
                <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.2" />
              </linearGradient>
              <linearGradient id="baseGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#1e1b4b" />
                <stop offset="50%" stopColor="#312e81" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <linearGradient id="sphereCyan" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#67e8f9" />
                <stop offset="100%" stopColor="#0891b2" />
              </linearGradient>
              <linearGradient id="sphereViolet" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#c4b5fd" />
                <stop offset="100%" stopColor="#7c3aed" />
              </linearGradient>
              <linearGradient id="sphereEmerald" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#6ee7b7" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>
            </defs>

            {/* Sparkles & Confetti Ribbons around dome */}
            <g opacity="0.85">
              <path d="M42 42 L48 34 L54 42 L48 50 Z" fill="#06b6d4" />
              <circle cx="290" cy="36" r="3" fill="#10b981" />
              <rect x="28" y="88" width="8" height="3" rx="1.5" fill="#8b5cf6" transform="rotate(-25 28 88)" />
              <rect x="278" y="76" width="9" height="3" rx="1.5" fill="#06b6d4" transform="rotate(30 278 76)" />
              <circle cx="66" cy="24" r="2.5" fill="#c4b5fd" />
            </g>

            {/* Glass Dome */}
            <path
              d="M 70 135 L 70 72 A 85 70 0 0 1 240 72 L 240 135 Z"
              fill="url(#domeGrad)"
              stroke="#22d3ee"
              strokeWidth="2.5"
            />
            {/* Glass highlight */}
            <path
              d="M 86 68 A 70 55 0 0 1 130 24"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.4"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* Mechanical Robotic Claw sweeping inside dome */}
            <g style={{ animation: 'clawSweep 4.2s ease-in-out infinite', transformOrigin: '155px 18px' }}>
              <line x1="155" y1="12" x2="155" y2="38" stroke="#94a3b8" strokeWidth="3" />
              <rect x="147" y="34" width="16" height="8" rx="3" fill="#06b6d4" />
              <path d="M148 42 L139 54 L145 58" fill="none" stroke="#e2e8f0" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M162 42 L171 54 L165 58" fill="none" stroke="#e2e8f0" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="155" cy="54" r="6" fill="url(#sphereEmerald)" />
            </g>

            {/* Floating 3D-styled Glossy Skill Capsules inside dome */}
            <g style={{ animation: 'capsuleFloatA 2.8s ease-in-out infinite' }}>
              <circle cx="105" cy="94" r="18" fill="url(#sphereCyan)" stroke="#ecfeff" strokeWidth="1" />
              <text x="105" y="97" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#082f49">PROJECTS</text>
            </g>
            <g style={{ animation: 'capsuleFloatB 3.1s ease-in-out infinite' }}>
              <circle cx="154" cy="86" r="19" fill="url(#sphereViolet)" stroke="#ede9fe" strokeWidth="1" />
              <text x="154" y="85" textAnchor="middle" fontSize="5.4" fontWeight="800" fill="#ffffff">3-Category</text>
              <text x="154" y="92" textAnchor="middle" fontSize="5.4" fontWeight="800" fill="#ffffff">Evidence</text>
            </g>
            <g style={{ animation: 'capsuleFloatA 3.4s ease-in-out infinite' }}>
              <circle cx="204" cy="96" r="17" fill="url(#sphereEmerald)" stroke="#d1fae5" strokeWidth="1" />
              <text x="204" y="95" textAnchor="middle" fontSize="5.3" fontWeight="800" fill="#022c22">Actual</text>
              <text x="204" y="102" textAnchor="middle" fontSize="5.3" fontWeight="800" fill="#022c22">Impact</text>
            </g>
            <g style={{ animation: 'capsuleFloatB 2.6s ease-in-out infinite' }}>
              <circle cx="127" cy="121" r="14" fill="url(#sphereEmerald)" />
              <text x="127" y="123" textAnchor="middle" fontSize="4.6" fontWeight="800" fill="#022c22">Talents</text>
            </g>
            <g style={{ animation: 'capsuleFloatA 3.0s ease-in-out infinite' }}>
              <circle cx="182" cy="120" r="15" fill="url(#sphereCyan)" />
              <text x="182" y="119" textAnchor="middle" fontSize="4.5" fontWeight="800" fill="#082f49">Late Night</text>
              <text x="182" y="125" textAnchor="middle" fontSize="4.5" fontWeight="800" fill="#082f49">Coffee</text>
            </g>

            {/* Machine Base */}
            <rect x="60" y="135" width="190" height="76" rx="14" fill="url(#baseGrad)" stroke="#8b5cf6" strokeWidth="2.5" />
            <rect x="70" y="142" width="170" height="14" rx="5" fill="#080d1e" stroke="#06b6d4" strokeWidth="1" />
            <text x="155" y="151.5" textAnchor="middle" fontSize="5.3" fontWeight="800" fill="#67e8f9" letterSpacing="0.5">
              AI SKILL CAPSULE MACHINE
            </text>

            {/* Analog Gauge: SKILL DENSITY: MAXIMUM */}
            <circle cx="102" cy="182" r="16" fill="#080d1e" stroke="#22d3ee" strokeWidth="2" />
            <path d="M 90 184 A 12 12 0 0 1 114 184" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
            <g style={{ animation: 'gaugeNeedle 1.6s ease-in-out infinite', transformOrigin: '102px 184px' }}>
              <line x1="102" y1="184" x2="102" y2="171" stroke="#f43f5e" strokeWidth="2" strokeLinecap="round" />
            </g>
            <circle cx="102" cy="184" r="2.5" fill="#ffffff" />
            <text x="102" y="205" textAnchor="middle" fontSize="4.2" fontWeight="700" fill="#a5f3fc">
              SKILL DENSITY: MAX
            </text>

            {/* Center Dispense Chute + Popping Achievement Orb */}
            <rect x="134" y="164" width="44" height="36" rx="7" fill="#020617" stroke="#10b981" strokeWidth="1.8" />
            <g style={{ animation: 'orbPop 2.4s ease-in-out infinite' }}>
              <circle cx="156" cy="182" r="10" fill="url(#sphereEmerald)" stroke="#ecfdf5" strokeWidth="1.5" />
              <text x="156" y="184.5" textAnchor="middle" fontSize="6" fontWeight="900" fill="#022c22">★</text>
            </g>

            {/* Career Achievement Dispenser label */}
            <rect x="188" y="168" width="52" height="28" rx="6" fill="#0f172a" stroke="#8b5cf6" strokeWidth="1" />
            <text x="214" y="179" textAnchor="middle" fontSize="4.5" fontWeight="800" fill="#c4b5fd">ACHIEVEMENT</text>
            <text x="214" y="187" textAnchor="middle" fontSize="4.5" fontWeight="800" fill="#10b981">DISPENSER</text>

            {/* Friendly Floating Helper Robot with Hard Hat & Thumbs-Up */}
            <g style={{ animation: 'robotBob 2.4s ease-in-out infinite' }}>
              {/* Hard Hat */}
              <path d="M 276 142 A 16 14 0 0 1 308 142 Z" fill="#facc15" stroke="#eab308" strokeWidth="1.5" />
              <rect x="273" y="141" width="38" height="4" rx="2" fill="#fde047" />
              {/* Robot Head */}
              <rect x="277" y="145" width="30" height="22" rx="6" fill="#1e293b" stroke="#06b6d4" strokeWidth="1.8" />
              <circle cx="286" cy="155" r="3" fill="#22d3ee" />
              <circle cx="298" cy="155" r="3" fill="#22d3ee" />
              <path d="M 286 161 Q 292 165 298 161" fill="none" stroke="#10b981" strokeWidth="1.8" strokeLinecap="round" />
              {/* Robot Body */}
              <rect x="280" y="169" width="24" height="24" rx="6" fill="#312e81" stroke="#8b5cf6" strokeWidth="1.5" />
              <circle cx="292" cy="181" r="4" fill="#10b981" />
              {/* Thumbs-up Arm */}
              <path d="M 280 176 L 266 168 L 266 158" fill="none" stroke="#94a3b8" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="266" cy="156" r="4" fill="#10b981" />
            </g>
          </svg>
        </div>

        {/* Bold White Heading */}
        <h3 className="relative text-xl font-extrabold text-white tracking-tight">
          {resolvedTitle}
        </h3>

        {/* Sleek Dark-Purple/Indigo Witty Rotating Sub-Banner */}
        <div className="relative mt-3 rounded-xl bg-gradient-to-r from-indigo-950/90 via-violet-950/90 to-indigo-950/90 border border-violet-400/30 px-4 py-2.5 shadow-inner">
          <p
            key={msgIndex}
            className="min-h-[1.5rem] text-xs font-semibold text-cyan-200 leading-relaxed transition-opacity duration-300"
          >
            {subtitle || messages[msgIndex]}
          </p>
        </div>

        {/* Animated Striped Progress Bar */}
        <div className="relative mt-4">
          <div className="h-3 w-full rounded-full bg-slate-800/90 border border-slate-700 overflow-hidden p-0.5">
            <div
              className="h-full rounded-full transition-all duration-300 ease-out shadow-[0_0_12px_rgba(6,182,212,0.7)]"
              style={{
                width: `${progress}%`,
                backgroundImage:
                  'repeating-linear-gradient(45deg, #8b5cf6 0px, #8b5cf6 10px, #06b6d4 10px, #06b6d4 20px)',
                backgroundSize: '28px 28px',
                animation: 'barberStripes 0.8s linear infinite',
              }}
            />
          </div>
          <p className="mt-2 text-[11px] font-medium text-slate-300">
            <span className="font-bold text-emerald-400">{progress}%</span> — Extracting projects, responsibilities &amp; 3-category skill evidence
          </p>
        </div>
      </div>
    </div>
  );
};

export default GlobalLoadingModal;
