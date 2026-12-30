import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  Download,
  Monitor,
  ShieldCheck,
  Smartphone,
  Terminal,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { ProductBadge } from '../components/ui/DesignSystem';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DIVISION_DOWNLOADS = [
  {
    id: 'cybershield',
    badge: 'WORKEZZY Cyber THaD',
    theme: 'cybershield' as const,
    title: 'Cyber THaD Security Apps',
    subtitle:
      'Early device companions and local security health checks. They do not provide complete or continuous device protection.',
    borderClass: 'border-[#A7F3D0]',
    headerBg: 'from-[#042F25] to-[#064E3B] text-white',
    icon: ShieldCheck,
    features: [
      'Android preview: local scam-message checks',
      'Windows: local settings checks and user-initiated Defender scan',
      'macOS/Linux: local root disk encryption status only',
    ],
    downloads: [
      {
        label: 'Windows companion',
        meta: 'Trusted signing pending',
        href: '/downloads/Workezzy-CyberShield-Windows.exe',
        fileName: 'Workezzy-CyberShield-Windows.exe',
        icon: Monitor,
        btnClass: 'bg-[#064E3B] hover:bg-[#053E2F] text-white',
      },
      {
        label: 'Android app',
        meta: 'Pending release verification',
        href: '/downloads/workezzy-cybershield-android.apk',
        fileName: 'workezzy-cybershield-android.apk',
        icon: Smartphone,
        btnClass: 'bg-[#10B981] hover:bg-[#059669] text-[#042F25]',
      },
      {
        label: 'macOS & Linux health check (.mjs)',
        meta: 'Local settings only',
        href: '/downloads/workezzy-cybershield-unix.mjs',
        fileName: 'workezzy-cybershield-unix.mjs',
        icon: Terminal,
        btnClass: 'border border-slate-300 bg-white hover:bg-slate-50 text-slate-800',
      },
    ],
    exploreTo: '/cybershield',
    exploreLabel: 'Explore Cyber THaD Plans',
  },
  {
    id: 'ai-chiefs',
    badge: 'WORKEZZY AI CHIEFS',
    theme: 'aiChiefs' as const,
    title: 'AI Chiefs Desktop & Mobile App',
    subtitle:
      'Run AI CEO and AI Chief Sales Officer in a dedicated desktop window or mobile home-screen app.',
    borderClass: 'border-[#DDD6FE]',
    headerBg: 'from-[#1E0B3B] to-[#4C1D95] text-white',
    icon: Bot,
    features: [
      'AI CEO: Yearly targets, Daily Pulse & escalations',
      'AI Chief Sales Officer: CRM, follow-ups & recovery',
      'Persistent automated questioning & approval gates',
    ],
    downloads: [
      {
        label: 'Windows desktop launcher',
        meta: 'Trusted signing pending',
        href: '/downloads/Workezzy-AI-Chiefs-Desktop.exe',
        fileName: 'Workezzy-AI-Chiefs-Desktop.exe',
        icon: Monitor,
        btnClass: 'bg-[#4C1D95] hover:bg-[#3E167A] text-white',
      },
      {
        label: 'macOS & Linux (.mjs)',
        meta: 'Launcher',
        href: '/downloads/workezzy-ai-chiefs-mac-linux.mjs',
        fileName: 'workezzy-ai-chiefs-mac-linux.mjs',
        icon: Terminal,
        btnClass: 'border border-slate-300 bg-white hover:bg-slate-50 text-slate-800',
      },
    ],
    exploreTo: '/ai-chiefs',
    exploreLabel: 'Explore AI Chiefs',
  },
  {
    id: 'hiresmart',
    badge: 'WORKEZZY HIRESMART',
    theme: 'hiresmart' as const,
    title: 'HireSmart Desktop & Mobile App',
    subtitle:
      'Dedicated recruiter and candidate launcher for JD intelligence, CV matching, and job discovery.',
    borderClass: 'border-[#BFDBFE]',
    headerBg: 'from-[#1E3A8A] to-[#2563EB] text-white',
    icon: Briefcase,
    features: [
      'Source-grounded JD & competency intelligence',
      'Project-evidence CV matching & Smart Screening',
      'Recruiter Workspace & Candidate Job Assist',
    ],
    downloads: [
      {
        label: 'Windows desktop launcher',
        meta: 'Trusted signing pending',
        href: '/downloads/Workezzy-HireSmart-Desktop.exe',
        fileName: 'Workezzy-HireSmart-Desktop.exe',
        icon: Monitor,
        btnClass: 'bg-[#1E3A8A] hover:bg-[#1E40AF] text-white',
      },
      {
        label: 'macOS & Linux (.mjs)',
        meta: 'Launcher',
        href: '/downloads/workezzy-hiresmart-mac-linux.mjs',
        fileName: 'workezzy-hiresmart-mac-linux.mjs',
        icon: Terminal,
        btnClass: 'border border-slate-300 bg-white hover:bg-slate-50 text-slate-800',
      },
    ],
    exploreTo: '/hiresmart',
    exploreLabel: 'Explore HireSmart',
  },
] as const;

export const DownloadsPage: React.FC = () => {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installStatus, setInstallStatus] = useState<string | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallPwa = async () => {
    if (!installPrompt) {
      setInstallStatus(
        'To install on Mobile/Desktop: open the browser menu (three dots or Share) and choose "Add to Home screen" or "Install Workezzy".',
      );
      return;
    }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    setInstallStatus(
      choice.outcome === 'accepted'
        ? 'Workezzy Web App installed.'
        : 'Install dismissed — you can install anytime from your browser menu.',
    );
    setInstallPrompt(null);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#0F172A]">
      <SeoHead
        title="Download Workezzy Apps — Cyber THaD, AI Chiefs & HireSmart"
        description="Open Workezzy products in your browser or install the web app; check native installer availability."
        canonicalPath="/downloads"
      />

      {/* Luxury Obsidian Hero */}
      <section className="bg-gradient-to-br from-[#090D1C] via-[#10162F] to-[#1E133D] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Desktop &amp; Mobile Downloads
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight">
            Download Workezzy for Desktop &amp; Mobile
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
            Open each product securely in your browser, or install the Workezzy web app. Windows native downloads are temporarily paused while publisher signing and release verification are completed.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleInstallPwa}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F59E0B] px-5 py-2.5 text-xs font-extrabold text-[#0B0F19] hover:brightness-105 transition cursor-pointer"
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" /> Install Mobile / Desktop Web App
            </button>
          </div>
          <p className="mx-auto mt-4 max-w-xl text-xs text-slate-300">Do not bypass Chrome or Windows security warnings. The web app is not a native endpoint protection service.</p>
          {installStatus && (
            <p className="mx-auto mt-3 max-w-xl rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs text-[#FDE68A]">
              {installStatus}
            </p>
          )}
        </div>
      </section>

      {/* Three Separate Division Download Cards */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {DIVISION_DOWNLOADS.map((div) => {
            const Icon = div.icon;
            return (
              <article
                key={div.id}
                className={`flex flex-col justify-between overflow-hidden rounded-3xl border bg-white shadow-sm ${div.borderClass}`}
              >
                <div>
                  <div className={`bg-gradient-to-r p-6 ${div.headerBg}`}>
                    <div className="flex items-center justify-between">
                      <ProductBadge theme={div.theme}>{div.badge}</ProductBadge>
                      <Icon className="h-6 w-6 opacity-90" aria-hidden="true" />
                    </div>
                    <h2 className="mt-4 text-2xl font-extrabold">{div.title}</h2>
                    <p className="mt-1.5 text-xs text-white/85 leading-relaxed">{div.subtitle}</p>
                  </div>

                  <div className="p-6">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Included Features
                    </p>
                    <ul className="mt-3 space-y-2 text-xs text-slate-700">
                      {div.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" aria-hidden="true" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 space-y-2.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Open app or check installer status
                      </p>
                      {div.id === 'cybershield' ? (
                        <Link to="/cybershield/dashboard" className="flex w-full items-center justify-between rounded-xl bg-[#064E3B] px-4 py-3 text-xs font-bold text-white hover:bg-[#053E2F]"><span>Open Cyber THaD web tools</span><ArrowRight className="h-4 w-4" aria-hidden="true"/></Link>
                      ) : div.id === 'ai-chiefs' ? (
                        <>
                          <Link to="/ai-chiefs/login?workspace=ai-ceo" className="flex w-full items-center justify-between rounded-xl bg-[#4C1D95] px-4 py-3 text-xs font-bold text-white hover:bg-[#3E167A]"><span>Open AI CEO</span><ArrowRight className="h-4 w-4" aria-hidden="true"/></Link>
                          <Link to="/ai-chiefs/login?workspace=ai-cso" className="flex w-full items-center justify-between rounded-xl border border-violet-200 px-4 py-3 text-xs font-bold text-violet-800 hover:bg-violet-50"><span>Open AI Chief Sales Officer</span><ArrowRight className="h-4 w-4" aria-hidden="true"/></Link>
                        </>
                      ) : (
                        <>
                          <Link to="/hiresmart/login" className="flex w-full items-center justify-between rounded-xl bg-[#1E3A8A] px-4 py-3 text-xs font-bold text-white hover:bg-[#1E40AF]"><span>Open HireSmart Recruiter</span><ArrowRight className="h-4 w-4" aria-hidden="true"/></Link>
                          <Link to="/candidate/login" className="flex w-full items-center justify-between rounded-xl border border-blue-200 px-4 py-3 text-xs font-bold text-blue-800 hover:bg-blue-50"><span>Open Candidate Portal</span><ArrowRight className="h-4 w-4" aria-hidden="true"/></Link>
                        </>
                      )}
                      {div.downloads.map((dl) => {
                        const DlIcon = dl.icon;
                        if(dl.fileName.endsWith('.exe')) return (
                          <div key={dl.fileName} className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                            <span className="inline-flex items-center gap-2"><DlIcon className="h-4 w-4 shrink-0" aria-hidden="true"/>{dl.label}</span>
                            <span className="text-right font-semibold">Signing pending</span>
                          </div>
                        );
                        if(dl.fileName === "workezzy-cybershield-android.apk") return <div key={dl.fileName} className="flex items-center justify-between rounded-xl border border-slate-300 px-4 py-3 text-xs text-slate-600"><span>{dl.label}</span><span>{dl.meta}</span></div>;
                        return (
                          <a
                            key={dl.fileName}
                            href={dl.href}
                            download={dl.fileName}
                            className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-xs font-bold transition ${dl.btnClass}`}
                          >
                            <span className="inline-flex items-center gap-2">
                              <DlIcon className="h-4 w-4" aria-hidden="true" />
                              {dl.label}
                            </span>
                            <span className="inline-flex items-center gap-1 opacity-85">
                              {dl.meta} <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-4 flex items-center justify-between">
                  <Link
                    to={div.exploreTo}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 hover:text-[#6246EA] transition"
                  >
                    {div.exploreLabel} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link to="/contact" className="text-xs text-slate-500 hover:underline">
                    Install Help
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default DownloadsPage;
