import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  Download,
  ExternalLink,
  Globe,
  Monitor,
  ShieldCheck,
  Smartphone,
  Terminal,
} from 'lucide-react';
import api from '../api/cyberCustomerApi';
import { SeoHead } from '../components/SeoHead';
import { ProductBadge } from '../components/ui/DesignSystem';
import { syncDivisionManifest } from '../utils/pwaManager';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export interface HybridReleaseStatus {
  nativeWindowsApproved: boolean;
  nativeWindowsUrl: string | null;
  nativeAndroidApproved: boolean;
  nativeAndroidUrl: string | null;
  browserEdgeApproved: boolean;
  browserEdgeUrl: string | null;
  browserFirefoxApproved: boolean;
  browserFirefoxUrl: string | null;
  browserChromeApproved: boolean;
  browserChromeUrl: string | null;
  releaseNotes: string | null;
}

const DEFAULT_RELEASE_STATUS: HybridReleaseStatus = {
  nativeWindowsApproved: false,
  nativeWindowsUrl: null,
  nativeAndroidApproved: false,
  nativeAndroidUrl: null,
  browserEdgeApproved: false,
  browserEdgeUrl: null,
  browserFirefoxApproved: false,
  browserFirefoxUrl: null,
  browserChromeApproved: false,
  browserChromeUrl: null,
  releaseNotes: null,
};

type DetectedOS = 'Windows' | 'Android' | 'macOS' | 'Linux' | 'iOS' | 'Desktop / Mobile';
type DetectedBrowser = 'Edge' | 'Firefox' | 'Chrome' | 'Safari' | 'Browser';

function detectPlatform(ua: string): { os: DetectedOS; browser: DetectedBrowser } {
  const s = ua.toLowerCase();
  let os: DetectedOS = 'Desktop / Mobile';
  if (/android/.test(s)) os = 'Android';
  else if (/iphone|ipad|ipod/.test(s)) os = 'iOS';
  else if (/windows/.test(s)) os = 'Windows';
  else if (/mac os x|macintosh/.test(s)) os = 'macOS';
  else if (/linux/.test(s)) os = 'Linux';

  let browser: DetectedBrowser = 'Browser';
  if (/edg\//.test(s)) browser = 'Edge';
  else if (/firefox\//.test(s)) browser = 'Firefox';
  else if (/chrome\//.test(s) && !/edg\//.test(s)) browser = 'Chrome';
  else if (/safari\//.test(s) && !/chrome\//.test(s)) browser = 'Safari';

  return { os, browser };
}

const PLATFORM_INSTRUCTIONS: Array<{
  os: DetectedOS;
  icon: React.ElementType;
  steps: string;
}> = [
  {
    os: 'Windows',
    icon: Monitor,
    steps: 'In Edge or Chrome, click the App Available icon in the address bar (or Menu → Apps → Install) to install as a desktop app.',
  },
  {
    os: 'Android',
    icon: Smartphone,
    steps: 'In Chrome, tap the three-dot menu → "Install app" or "Add to Home screen" for instant mobile access.',
  },
  {
    os: 'macOS',
    icon: Monitor,
    steps: 'In Chrome or Edge, choose Menu → "Install Workezzy", or in Safari use File → "Add to Dock".',
  },
  {
    os: 'Linux',
    icon: Terminal,
    steps: 'In Chrome or Chromium, click the install icon in the address bar or Menu → "Install Workezzy".',
  },
];

const HYBRID_ONBOARDING_STEPS = [
  {
    step: 1,
    title: 'Install Cyber THaD PWA',
    detail: 'Add the Cyber THaD Progressive Web App to your desktop or mobile home screen for fast access.',
  },
  {
    step: 2,
    title: 'Activate Browser Guard (where approved)',
    detail: 'Enable the verified Edge, Firefox, or Chrome extension once released by Super Admin.',
  },
  {
    step: 3,
    title: 'Configure Windows Defender daily 8 PM scan',
    detail: 'Follow the authorized Windows Security / Task Scheduler guide in your Cyber THaD Dashboard.',
  },
  {
    step: 4,
    title: 'Enable security notifications',
    detail: 'Allow browser and account alerts so you never miss scam warnings or daily scan reminders.',
  },
  {
    step: 5,
    title: 'Activate Smart Daily Protection',
    detail: 'Set your timezone and 8:00 PM schedule in the dashboard to track daily assessments.',
  },
] as const;

const DIVISION_DOWNLOADS = [
  {
    id: 'cybershield',
    badge: 'WORKEZZY Cyber THaD',
    theme: 'cybershield' as const,
    title: 'Cyber THaD Hybrid Protection',
    subtitle:
      'Active hybrid protection via Cyber THaD PWA, daily 8 PM assessment, and Defender-assisted setup. Native Windows & Android installers are withheld until Super Admin release approval.',
    borderClass: 'border-[#A7F3D0]',
    headerBg: 'from-[#042F25] to-[#064E3B] text-white',
    icon: ShieldCheck,
    pwaLabel: 'Install Cyber THaD',
    features: [
      'Scam, UPI, link & QR checks in Cyber THaD PWA',
      'Smart Daily Protection (8 PM schedule) & Defender-assisted guide',
      'Browser Guard & native apps released only after verified approval',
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
    pwaLabel: 'Install AI Chiefs',
    features: [
      'AI CEO: Yearly targets, Daily Pulse & escalations',
      'AI Chief Sales Officer: CRM, follow-ups & recovery',
      'Persistent automated questioning & approval gates',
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
    pwaLabel: 'Install HireSmart',
    features: [
      'Source-grounded JD & competency intelligence',
      'Project-evidence CV matching & Smart Screening',
      'Recruiter Workspace & Candidate Job Assist',
    ],
    exploreTo: '/hiresmart',
    exploreLabel: 'Explore HireSmart',
  },
] as const;

export const DownloadsPage: React.FC = () => {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installStatus, setInstallStatus] = useState<string | null>(null);
  const [releaseStatus, setReleaseStatus] = useState<HybridReleaseStatus>(DEFAULT_RELEASE_STATUS);

  const platform = useMemo(
    () => detectPlatform(typeof navigator !== 'undefined' ? navigator.userAgent : ''),
    [],
  );

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get<Partial<HybridReleaseStatus> & { releaseStatus?: Partial<HybridReleaseStatus> }>('/cybershield/public/release-status')
      .then((res) => {
        const data = res?.data?.releaseStatus ?? res?.data;
        if (!active || !data) return;
        setReleaseStatus({ ...DEFAULT_RELEASE_STATUS, ...data });
      })
      .catch(() => {
        // Safe fallback when offline or unauthenticated
      });
    return () => {
      active = false;
    };
  }, []);

  const handleInstallPwa = async (appName = 'Workezzy', divisionId = 'workezzy') => {
    syncDivisionManifest(divisionId);
    if (!installPrompt) {
      setInstallStatus(
        `To install ${appName} on ${platform.os} (${platform.browser}): open your browser menu and choose "Install app" or "Add to Home screen".`,
      );
      return;
    }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    setInstallStatus(
      choice.outcome === 'accepted'
        ? `${appName} Web App installed.`
        : 'Install dismissed — you can install anytime from your browser menu.',
    );
    setInstallPrompt(null);
  };

  const approvedBrowsers = [
    {
      key: 'edge',
      label: 'Microsoft Edge Browser Guard',
      approved: releaseStatus.browserEdgeApproved,
      url: releaseStatus.browserEdgeUrl,
    },
    {
      key: 'firefox',
      label: 'Mozilla Firefox Browser Guard',
      approved: releaseStatus.browserFirefoxApproved,
      url: releaseStatus.browserFirefoxUrl,
    },
    {
      key: 'chrome',
      label: 'Google Chrome Browser Guard',
      approved: releaseStatus.browserChromeApproved,
      url: releaseStatus.browserChromeUrl,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#0F172A]">
      <SeoHead
        title="Install & Download Workezzy Apps — Cyber THaD, AI Chiefs & HireSmart"
        description="Install Workezzy Progressive Web Apps or check verified native & browser extension release status."
        canonicalPath="/downloads"
      />

      {/* Luxury Obsidian Hero */}
      <section className="bg-gradient-to-br from-[#090D1C] via-[#10162F] to-[#1E133D] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Hybrid Web Apps &amp; Verified Releases
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight">
            Install Workezzy for Desktop &amp; Mobile
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
            Install our Progressive Web Apps directly from your browser. Unsigned Windows executables and unreleased Android packages are not offered publicly; verified native releases appear here automatically once approved.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-4 py-1.5 text-xs font-semibold text-emerald-200">
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Detected Platform: {platform.os} · {platform.browser}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void handleInstallPwa('Workezzy')}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F59E0B] px-5 py-2.5 text-xs font-extrabold text-[#0B0F19] hover:brightness-105 transition cursor-pointer"
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" /> Install Mobile / Desktop Web App
            </button>
          </div>
          <p className="mx-auto mt-4 max-w-xl text-xs text-slate-300">
            Do not bypass Chrome or Windows security warnings. The web app is active hybrid protection and is not a native endpoint protection service.
          </p>
          {installStatus && (
            <p
              role="status"
              className="mx-auto mt-3 max-w-xl rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs text-[#FDE68A]"
            >
              {installStatus}
            </p>
          )}
        </div>
      </section>

      {/* Active Hybrid vs Upcoming Native Disclosure */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
              Active Hybrid Protection (Available Now)
            </p>
            <p className="mt-1.5 text-xs text-emerald-950 leading-relaxed">
              Includes the Cyber THaD PWA, scam/link/QR inspection, Smart Daily Protection (8 PM schedule), Windows Defender-assisted setup guidance, and any Super Admin–approved Browser Guard extensions.
            </p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
              Upcoming Native Protection (Release-Gated)
            </p>
            <p className="mt-1.5 text-xs text-amber-950 leading-relaxed">
              Signed Windows Store/native installers and verified Android Store/APK builds remain disabled until Super Admin release verification is complete.
              {releaseStatus.releaseNotes ? ` Latest note: ${releaseStatus.releaseNotes}` : ''}
            </p>
          </div>
        </div>
      </section>

      {/* Three Separate Division Cards */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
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
                        Install PWA or Open Workspace
                      </p>
                      <button
                        type="button"
                        onClick={() => void handleInstallPwa(div.pwaLabel.replace('Install ', ''), div.id === 'ai-chiefs' ? 'aichiefs' : div.id)}
                        className="flex w-full items-center justify-between rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-xs font-bold text-slate-900 hover:bg-slate-100 transition cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Smartphone className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                          {div.pwaLabel}
                        </span>
                        <span className="text-[11px] font-semibold text-emerald-700">PWA</span>
                      </button>

                      {div.id === 'cybershield' ? (
                        <>
                          <Link
                            to="/cybershield/dashboard"
                            className="flex w-full items-center justify-between rounded-xl bg-[#064E3B] px-4 py-3 text-xs font-bold text-white hover:bg-[#053E2F]"
                          >
                            <span>Open Cyber THaD web tools</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>

                          {releaseStatus.nativeWindowsApproved && releaseStatus.nativeWindowsUrl ? (
                            <a
                              href={releaseStatus.nativeWindowsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex w-full items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                            >
                              <span className="inline-flex items-center gap-2">
                                <Monitor className="h-4 w-4" aria-hidden="true" />
                                Verified Windows App
                              </span>
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          ) : (
                            <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                              <span className="inline-flex items-center gap-2">
                                <Monitor className="h-4 w-4 shrink-0" aria-hidden="true" />
                                Windows native app
                              </span>
                              <span className="font-semibold">Awaiting Super Admin approval</span>
                            </div>
                          )}

                          {releaseStatus.nativeAndroidApproved && releaseStatus.nativeAndroidUrl ? (
                            <a
                              href={releaseStatus.nativeAndroidUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex w-full items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                            >
                              <span className="inline-flex items-center gap-2">
                                <Smartphone className="h-4 w-4" aria-hidden="true" />
                                Verified Android App
                              </span>
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          ) : (
                            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                              <span className="inline-flex items-center gap-2">
                                <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
                                Android native app
                              </span>
                              <span className="font-semibold">Pending release verification</span>
                            </div>
                          )}
                        </>
                      ) : div.id === 'ai-chiefs' ? (
                        <>
                          <Link
                            to="/ai-chiefs/login?workspace=ai-ceo"
                            className="flex w-full items-center justify-between rounded-xl bg-[#4C1D95] px-4 py-3 text-xs font-bold text-white hover:bg-[#3E167A]"
                          >
                            <span>Open AI CEO</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                          <Link
                            to="/ai-chiefs/login?workspace=ai-cso"
                            className="flex w-full items-center justify-between rounded-xl border border-violet-200 px-4 py-3 text-xs font-bold text-violet-800 hover:bg-violet-50"
                          >
                            <span>Open AI Chief Sales Officer</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link
                            to="/hiresmart/login"
                            className="flex w-full items-center justify-between rounded-xl bg-[#1E3A8A] px-4 py-3 text-xs font-bold text-white hover:bg-[#1E40AF]"
                          >
                            <span>Open HireSmart Recruiter</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                          <Link
                            to="/candidate/login"
                            className="flex w-full items-center justify-between rounded-xl border border-blue-200 px-4 py-3 text-xs font-bold text-blue-800 hover:bg-blue-50"
                          >
                            <span>Open Candidate Portal</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </>
                      )}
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

      {/* Platform Install Instructions & Approved Browser Guards */}
      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8 space-y-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-extrabold text-slate-900">
            Platform PWA Install Instructions
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Your detected platform ({platform.os}) is highlighted below.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PLATFORM_INSTRUCTIONS.map((item) => {
              const OsIcon = item.icon;
              const isCurrent = item.os === platform.os;
              return (
                <div
                  key={item.os}
                  className={`rounded-2xl border p-4 ${
                    isCurrent
                      ? 'border-emerald-500 bg-emerald-50/70 ring-1 ring-emerald-500'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-900">
                      <OsIcon className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      {item.os}
                    </span>
                    {isCurrent && (
                      <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white">
                        Your OS
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-slate-700 leading-relaxed">{item.steps}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Browser Guard Extensions */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-extrabold text-slate-900">
            Cyber THaD Browser Guard Extensions
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {approvedBrowsers.map((b) => (
              <div
                key={b.key}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs"
              >
                <span className="font-semibold text-slate-800">{b.label}</span>
                {b.approved && b.url ? (
                  <a
                    href={b.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
                  >
                    Install <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="text-slate-500 font-medium">Pending approval</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 5-Step Hybrid Onboarding Checklist */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-extrabold text-slate-900">
            5-Step Hybrid Onboarding Checklist
          </h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {HYBRID_ONBOARDING_STEPS.map((item) => (
              <li
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-1.5"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-700 text-xs font-extrabold text-white">
                  {item.step}
                </span>
                <p className="text-xs font-extrabold text-slate-900">{item.title}</p>
                <p className="text-[11px] text-slate-600 leading-relaxed">{item.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
};

export default DownloadsPage;
