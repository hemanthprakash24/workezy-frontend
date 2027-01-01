import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Download,
  ExternalLink,
  Globe,
  Monitor,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
} from 'lucide-react';
import api from '../api/cyberCustomerApi';
import { SeoHead } from '../components/SeoHead';
import { ProductBadge } from '../components/ui/DesignSystem';
import { getCyberCustomerSession } from '../store/cyberCustomerSession';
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

/** Preview binaries must never be offered as a verified commercial release.
 * A platform approval flag alone cannot validate an arbitrary executable URL.
 * Only approved official-store listings can be linked, with the known Android
 * package identifier and a Microsoft Store product identifier.
 */
export function approvedNativeStoreUrl(
  platform: 'windows' | 'android',
  approved: boolean,
  rawUrl: string | null | undefined,
): string | null {
  if (!approved || !rawUrl) return null;
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    if (platform === 'android') {
      return url.hostname === 'play.google.com'
        && url.pathname === '/store/apps/details'
        && url.searchParams.getAll('id').length === 1
        && url.searchParams.get('id') === 'co.workezzy.shield'
        ? 'https://play.google.com/store/apps/details?id=co.workezzy.shield'
        : null;
    }
    const productId = /^\/detail\/([a-z0-9]{12})\/?$/i.exec(url.pathname)?.[1];
    return url.hostname === 'apps.microsoft.com' && productId
      ? 'https://apps.microsoft.com/detail/' + productId
      : null;
  } catch {
    return null;
  }
}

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

export const DownloadsPage: React.FC = () => {
  const navigate = useNavigate();
  const [lang, setLang] = useState<'en' | 'ta'>('en');
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installStatus, setInstallStatus] = useState<string | null>(null);
  const [activatingSmart, setActivatingSmart] = useState(false);
  const [releaseStatus, setReleaseStatus] = useState<HybridReleaseStatus>(DEFAULT_RELEASE_STATUS);

  const windowsStoreUrl = approvedNativeStoreUrl('windows', releaseStatus.nativeWindowsApproved, releaseStatus.nativeWindowsUrl);
  const androidStoreUrl = approvedNativeStoreUrl('android', releaseStatus.nativeAndroidApproved, releaseStatus.nativeAndroidUrl);
  const tr = (en: string, ta: string) => (lang === 'ta' ? ta : en);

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
      .get<Partial<HybridReleaseStatus> & { releaseStatus?: Partial<HybridReleaseStatus> }>(
        '/cybershield/public/release-status',
      )
      .then((res) => {
        const data = res?.data?.releaseStatus ?? res?.data;
        if (!active || !data) return;
        setReleaseStatus({ ...DEFAULT_RELEASE_STATUS, ...data });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleInstallApp = async (
    appName: string,
    divisionId: 'cybershield' | 'aichiefs' | 'hiresmart',
    dashboardRoute: string,
  ) => {
    syncDivisionManifest(divisionId);
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      setInstallPrompt(null);
      if (choice.outcome === 'accepted') {
        setInstallStatus(
          tr(`${appName} installed. Opening your dashboard...`, `${appName} நிறுவப்பட்டது. உங்கள் முகப்புப் பக்கம் திறக்கிறது...`),
        );
        navigate(dashboardRoute);
        return;
      }
      setInstallStatus(
        tr('Installation cancelled. You can install anytime from your browser menu.', 'நிறுவல் ரத்து செய்யப்பட்டது. எப்போது வேண்டுமானாலும் மீண்டும் நிறுவலாம்.'),
      );
      return;
    }

    setInstallStatus(
      tr(
        `To add ${appName} on ${platform.os} (${platform.browser}), use your browser's "Install app" or "Add to Home screen" option. Opening your dashboard now.`,
        `${platform.os} (${platform.browser})-இல் ${appName} சேர்க்க, உலாவியின் "Install app" அல்லது "Add to Home screen" பயன்படுத்தவும். முகப்புப் பக்கம் திறக்கிறது.`,
      ),
    );
    navigate(dashboardRoute);
  };

  const handleOneClickSmartProtection = async () => {
    const token = getCyberCustomerSession();
    if (!token) {
      navigate('/cybershield/dashboard?activate=smart');
      return;
    }
    setActivatingSmart(true);
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
      const headers = { Authorization: `Bearer ${token}` };
      await api.put(
        '/cybershield/customer/hybrid/config',
        {
          timezone: tz,
          dailyScanTime: '20:00',
          missedScanRecovery: true,
          onlineSyncEnabled: true,
          dailySummaryEnabled: true,
          notificationPreferences: { inApp: true, browserPush: true, email: true, criticalAlerts: true },
        },
        { headers },
      );
      await api.post('/cybershield/customer/hybrid/sync', { timezone: tz, dailyScanTime: '20:00' }, { headers });
      setInstallStatus(
        tr(
          'Daily assessment preferences saved. Device protection depends on your permissions and available services.',
          'ஸ்மார்ட் பாதுகாப்பு இயக்கப்பட்டது! தினமும் இரவு 8:00 மணி சோதனை மற்றும் அறிக்கைகள் செயலில் உள்ளன.',
        ),
      );
      navigate('/cybershield/dashboard');
    } catch {
      navigate('/cybershield/dashboard?activate=smart');
    } finally {
      setActivatingSmart(false);
    }
  };

  const cards = [
    {
      id: 'cybershield' as const,
      division: 'cybershield' as const,
      badge: 'WORKEZZY Cyber THaD',
      theme: 'cybershield' as const,
      title: tr('Cyber THaD Security', 'சைபர் THaD பாதுகாப்பு'),
      subtitle: tr(
        'Explore scam awareness in the Cyber THaD web app. Commercial checkout and continuous device protection are unavailable.',
        'ஆன்லைன் மோசடிகள், போலி இணைப்புகள், ஆள்மாறாட்ட அழைப்புகள் மற்றும் கணக்கு அச்சுறுத்தல்களிலிருந்து பாதுகாக்கவும்.',
      ),
      borderClass: 'border-[#A7F3D0]',
      headerBg: 'from-[#042F25] to-[#064E3B] text-white',
      icon: ShieldCheck,
      installLabel: tr('Install Cyber THaD', 'Cyber THaD நிறுவு'),
      dashboardRoute: '/cybershield/dashboard',
      btnClass: 'bg-[#064E3B] hover:bg-[#053E2F] text-white',
      features: [
        tr('Smart Daily Protection settings for eligible accounts', 'தினமும் இரவு 8:00 மணி தானியங்கி ஆன்லைன் சோதனை'),
        tr('Scam message, suspicious link and QR checks', 'மோசடி செய்தி, போலி இணைப்பு & QR பாதுகாப்பு'),
        tr('AI Chief Security Officer & daily reports', 'AI பாதுகாப்பு அதிகாரி & தினசரி அறிக்கைகள்'),
      ],
      exploreTo: '/cybershield',
      exploreLabel: tr('Explore Cyber THaD Plans', 'திட்டங்களைப் பார்க்க'),
    },
    {
      id: 'ai-chiefs' as const,
      division: 'aichiefs' as const,
      badge: 'WORKEZZY AI BOARDROOM',
      theme: 'aiChiefs' as const,
      title: tr('AI Boardroom', 'AI போர்டுரூம்'),
      subtitle: tr(
        'Run AI CEO and AI Chief Sales Officer in a dedicated desktop or mobile app for daily targets, follow-ups, and team updates.',
        'தினசரி இலக்குகள், விற்பனை பின்தொடர்தல் மற்றும் குழு கண்காணிப்புக்கு AI CEO மற்றும் AI Chief Sales Officer.',
      ),
      borderClass: 'border-[#DDD6FE]',
      headerBg: 'from-[#1E0B3B] to-[#4C1D95] text-white',
      icon: Bot,
      installLabel: tr('Install AI Boardroom', 'AI Boardroom நிறுவு'),
      dashboardRoute: '/ai-chiefs/login',
      btnClass: 'bg-[#4C1D95] hover:bg-[#3E167A] text-white',
      features: [
        tr('AI CEO: Yearly targets, Daily Pulse & escalations', 'AI CEO: ஆண்டு இலக்குகள் & தினசரி கண்காணிப்பு'),
        tr('AI Chief Sales Officer: CRM, follow-ups & recovery', 'AI Chief Sales Officer: CRM & விற்பனை பின்தொடர்தல்'),
        tr('Works cleanly on desktop and mobile screens', 'கணினி மற்றும் மொபைலில் எளிதாக செயல்படும்'),
      ],
      exploreTo: '/ai-chiefs',
      exploreLabel: tr('Explore AI Boardroom', 'AI Boardroom பார்க்க'),
    },
    {
      id: 'hiresmart' as const,
      division: 'hiresmart' as const,
      badge: 'WORKEZZY HIRESMART',
      theme: 'hiresmart' as const,
      title: tr('HireSmart', 'HireSmart'),
      subtitle: tr(
        'Install the dedicated recruitment and job-search workspace for instant CV matching, smart screening, and candidate alerts.',
        'விரைவான CV பொருத்தம், ஸ்மார்ட் screening மற்றும் வேலை தேடலுக்கு HireSmart.',
      ),
      borderClass: 'border-[#BFDBFE]',
      headerBg: 'from-[#1E3A8A] to-[#2563EB] text-white',
      icon: Briefcase,
      installLabel: tr('Install HireSmart', 'HireSmart நிறுவு'),
      dashboardRoute: '/hiresmart/login',
      btnClass: 'bg-[#1E3A8A] hover:bg-[#1E40AF] text-white',
      features: [
        tr('Accurate JD & competency intelligence', 'துல்லியமான JD மற்றும் திறன் பகுப்பாய்வு'),
        tr('Project-evidence CV matching & Smart Screening', 'ஆதார அடிப்படையிலான CV பொருத்தம்'),
        tr('Recruiter Workspace & Candidate Portal', 'நிறுவனங்கள் மற்றும் விண்ணப்பதாரர் போர்டல்'),
      ],
      exploreTo: '/hiresmart',
      exploreLabel: tr('Explore HireSmart', 'HireSmart பார்க்க'),
    },
  ];

  const osHelp = [
    {
      os: 'Windows' as const,
      icon: Monitor,
      text: tr(
        'Click "Install" above or use the install icon in your Edge/Chrome address bar.',
        'மேலே உள்ள "நிறுவு" பொத்தானை அழுத்தவும் அல்லது Edge/Chrome முகவரிப் பட்டையில் உள்ள நிறுவல் ஐகானை கிளிக் செய்யவும்.',
      ),
    },
    {
      os: 'Android' as const,
      icon: Smartphone,
      text: tr(
        'Tap "Install" above or open Chrome menu → "Add to Home screen".',
        'மேலே உள்ள "நிறுவு" என்பதைத் தட்டவும் அல்லது Chrome மெனுவில் "Add to Home screen" தேர்வு செய்யவும்.',
      ),
    },
    {
      os: 'macOS' as const,
      icon: Monitor,
      text: tr(
        'Use Safari File → "Add to Dock" or Chrome/Edge "Install" option.',
        'Safari-இல் "Add to Dock" அல்லது Chrome/Edge-இல் "Install" பயன்படுத்தவும்.',
      ),
    },
    {
      os: 'Linux' as const,
      icon: Terminal,
      text: tr(
        'Click "Install" in Chrome or Chromium to launch in its own window.',
        'Chrome அல்லது Chromium-இல் "Install" கிளிக் செய்து தனி சாளரத்தில் இயக்கவும்.',
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#0F172A]">
      <SeoHead
        title="Install Workezzy Apps — Cyber THaD Security, AI Boardroom & HireSmart"
        description="Check available web apps, installation instructions and device support for Workezzy products."
        canonicalPath="/downloads"
      />

      {/* Hero */}
      <section className="bg-gradient-to-br from-[#090D1C] via-[#10162F] to-[#1E133D] text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl text-center">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {tr('Simple One-Click Installation', 'எளிய ஒரு-கிளிக் நிறுவல்')}
            </span>
            <div className="inline-flex rounded-full border border-white/20 bg-white/10 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-full px-3 py-1 font-bold cursor-pointer ${
                  lang === 'en' ? 'bg-white text-slate-900' : 'text-white/80'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('ta')}
                className={`rounded-full px-3 py-1 font-bold cursor-pointer ${
                  lang === 'ta' ? 'bg-white text-slate-900' : 'text-white/80'
                }`}
              >
                தமிழ்
              </button>
            </div>
          </div>

          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight">
            {tr('Install Workezzy on Your Device', 'உங்கள் சாதனத்தில் Workezzy-ஐ நிறுவவும்')}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
            {tr(
              'Install the Workezzy web apps from your browser on your phone or computer. Native device protection is not yet commercially released.',
              'உங்கள் கைபேசி அல்லது கணினியில் உலாவி மூலம் Workezzy இணையச் செயலிகளை நிறுவலாம். சாதனத்தின் தொடர்ச்சியான பாதுகாப்பு இன்னும் வணிக வெளியீட்டுக்கு தயாராகவில்லை.',
            )}
          </p>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-4 py-1.5 text-xs font-semibold text-emerald-200">
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {tr('Detected Device', 'கண்டறியப்பட்ட சாதனம்')}: {platform.os} · {platform.browser}
            </span>
          </div>

          {installStatus && (
            <p
              role="status"
              className="mx-auto mt-4 max-w-xl rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs text-[#FDE68A]"
            >
              {installStatus}
            </p>
          )}
        </div>
      </section>

      {/* Three Equal-Height Product Cards */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3 items-stretch">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.id}
                className={`flex h-full flex-col justify-between overflow-hidden rounded-3xl border bg-white shadow-sm ${card.borderClass}`}
              >
                <div className="flex-1 flex flex-col">
                  <div className={`bg-gradient-to-r p-6 ${card.headerBg}`}>
                    <div className="flex items-center justify-between">
                      <ProductBadge theme={card.theme}>{card.badge}</ProductBadge>
                      <Icon className="h-6 w-6 opacity-90" aria-hidden="true" />
                    </div>
                    <h2 className="mt-4 text-2xl font-extrabold">{card.title}</h2>
                    <p className="mt-1.5 min-h-[3.25rem] text-xs text-white/85 leading-relaxed">
                      {card.subtitle}
                    </p>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {tr('What You Get Today', 'இப்போது கிடைக்கும் வசதிகள்')}
                      </p>
                      <ul className="mt-3 space-y-2.5 text-xs text-slate-700">
                        {card.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" aria-hidden="true" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => void handleInstallApp(card.title, card.division, card.dashboardRoute)}
                        className={`flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-xs font-extrabold transition cursor-pointer ${card.btnClass}`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <Smartphone className="h-4 w-4" aria-hidden="true" />
                          {card.installLabel}
                        </span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>

                      {card.id === 'cybershield' && (
                        <button
                          type="button"
                          disabled={activatingSmart}
                          onClick={() => void handleOneClickSmartProtection()}
                          className="flex w-full items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900 hover:bg-emerald-100 disabled:opacity-50 transition cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                            {tr('Set daily check preferences', 'தினசரி சோதனை விருப்பங்களை அமைக்கவும்')}
                          </span>
                          <span className="text-[11px] font-semibold text-emerald-700">
                            {tr('1-Click', '1-கிளிக்')}
                          </span>
                        </button>
                      )}

                      <Link
                        to={card.dashboardRoute}
                        className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
                      >
                        <span>{tr('Open Dashboard', 'முகப்புப் பக்கத்தைத் திற')}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-4 flex items-center justify-between">
                  <Link
                    to={card.exploreTo}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 hover:text-[#6246EA] transition"
                  >
                    {card.exploreLabel} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link to="/contact" className="text-xs text-slate-500 hover:underline">
                    {tr('Help', 'உதவி')}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Honest Disclosure + OS Guide + Expandable Upcoming Protection Upgrades */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8 space-y-6">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-xs text-emerald-950 leading-relaxed">
          <strong className="font-extrabold">
            {tr('Clear Protection Disclosure:', 'தெளிவான பாதுகாப்பு தகவல்:')}
          </strong>{' '}
          {tr(
            'Cyber THaD Security currently provides online scam, phishing link, QR, account, and daily 8:00 PM security assessments. It does not replace built-in device antivirus or continuously monitor your device.',
            'Cyber THaD இணைய மோசடி, சந்தேக இணைப்பு, QR, கணக்கு மற்றும் தினசரி இரவு 8:00 மணி பாதுகாப்பு மதிப்பீடுகளை வழங்குகிறது. இது உங்கள் சாதனத்தின் உள்ளமைந்த வைரஸ் தடுப்பு மென்பொருளுக்கு மாற்றாகவோ தொடர்ச்சியான சாதனக் கண்காணிப்பாகவோ செயல்படாது.',
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-extrabold text-slate-900">
            {tr('Quick Install Guide by Device', 'சாதனத்திற்கேற்ப எளிய நிறுவல் வழிகாட்டி')}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {osHelp.map((item) => {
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
                        {tr('Your Device', 'உங்கள் சாதனம்')}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-slate-700 leading-relaxed">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Expandable Upcoming Protection Upgrades */}
        <details className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <summary className="flex cursor-pointer items-center justify-between text-sm font-extrabold text-slate-900">
            <span>{tr('Upcoming Protection Upgrades', 'வரவிருக்கும் பாதுகாப்பு மேம்பாடுகள்')}</span>
            <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
          </summary>
          <div className="mt-4 space-y-3 text-xs text-slate-700 leading-relaxed">
            <p>
              {tr(
                'Earlier Windows and Android preview binaries are withdrawn. Only approved official store listings are offered below. Until those releases are ready, use the supported browser apps; continuous device protection is unavailable.',
                'முந்தைய Windows மற்றும் Android முன்னோட்ட நிறுவிகள் திரும்பப் பெறப்பட்டுள்ளன. அங்கீகரிக்கப்பட்ட அதிகாரப்பூர்வ செயலி அங்காடி இணைப்புகள் மட்டுமே இங்கு வழங்கப்படும். அவை தயாராகும் வரை உலாவிச் செயலிகளைப் பயன்படுத்தவும்; தொடர்ச்சியான சாதனப் பாதுகாப்பு தற்போது கிடைக்காது.',
              )}
            </p>
            {windowsStoreUrl || androidStoreUrl ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {windowsStoreUrl && (
                  <a
                    href={windowsStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 font-bold text-white"
                  >
                    {tr('View Windows on Microsoft Store', 'Microsoft Store-ல் Windows செயலியைப் பார்க்கவும்')}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                {androidStoreUrl && (
                  <a
                    href={androidStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 font-bold text-white"
                  >
                    {tr('View Android on Google Play', 'Google Play-ல் Android செயலியைப் பார்க்கவும்')}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            ) : null}
          </div>
        </details>
      </section>
    </div>
  );
};

export default DownloadsPage;
