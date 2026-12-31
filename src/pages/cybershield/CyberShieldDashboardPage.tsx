import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Factory,
  FileCheck2,
  Globe,
  Laptop,
  Lock,
  PhoneCall,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  UserPlus,
  Users,
  Volume2,
  Wrench,
} from 'lucide-react';
import api from '../../api/cyberCustomerApi';
import {clearCyberCustomerSession,getCyberCustomerSession,onCyberCustomerSessionChange,saveCyberCustomerSession} from '../../store/cyberCustomerSession';
import { getCyberQuote, getCyberPaymentStatus, openCyberCheckout, type CyberQuote } from '../../utils/cyberCustomerCheckout';
import { ReferralCodeBox } from '../../components/ReferralCodeBox';
import { CheckoutConsentBox } from '../../components/CheckoutConsentBox';
import {CyberCustomerProtectionTools,type CustomerHealthSnapshot} from '../../components/cybershield/CyberCustomerProtectionTools';
import { translateDashboardText } from '../../data/cyberDashboardText';
import { DEFAULT_PLANS, planCodeForPeriod, type CyberBillingPeriod } from '../CyberShieldPublic';
import { requestSecurityPushPermission } from '../../utils/pwaManager';
import { SeoHead } from '../../components/SeoHead';
import {
  CYBER_I18N,
  CYBER_LANGUAGES,
  CyberLang,
  getSavedCyberLang,
  saveCyberLang,
} from '../../data/cyberShieldI18n';

export function CyberPaymentAction({enabled,accepted,busy,pending,label,onPay}:{enabled:boolean;accepted:boolean;busy:boolean;pending:boolean;label:(key:string)=>string;onPay:()=>void}){
  return <button type="button" disabled={!enabled||!accepted||busy} onClick={onPay} className="rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white disabled:opacity-50 disabled:cursor-not-allowed">{label(pending?'Reopen same order':'Pay and activate')}</button>;
}
export type DashboardProfileKey = 'individual' | 'family' | 'shop' | 'manufacturing' | 'enterprise';

export type CustomerAccountType =
  | 'individual'
  | 'family_admin'
  | 'family_member'
  | 'shop_owner'
  | 'business_admin'
  | 'corporate_employee';

export interface CustomerDevice {
  id: string;
  label: string;
  kind: 'mobile' | 'computer';
  enrolledAt?: string;
  status?: 'pairing_pending' | 'connected' | 'not_connected';
  platform?: string | null;
  lastSeenAt?: string | null;
  healthReport?: CustomerHealthSnapshot|null;
}

export interface CustomerDashboardData {
  customerId: string;
  email: string;
  fullName: string;
  accountType: CustomerAccountType;
  subscriptionStatus: 'inactive' | 'active';
  planCode: string;
  deviceLimit: number;
  devices: CustomerDevice[];
  familyMembersCount: number;
  annualExpiresAt: string | null;
}

export interface HybridRepairIssue {
  id: string;
  threat: string;
  source: string;
  severity: 'low' | 'medium' | 'high' | 'critical' | string;
  remediationClassification: string;
  resolved?: boolean;
}

export interface HybridStateResponse {
  preferences?: {
    timezone?: string;
    dailyScanTime?: string;
    missedScanRecovery?: boolean;
    notifications?: { inApp?: boolean; email?: boolean };
  };
  defenderStatus?: {
    confirmed?: boolean;
    confirmedAt?: string | null;
    label?: string;
  };
  issues?: HybridRepairIssue[];
}

export interface HybridDailyReport {
  statusLabel: string;
  verified: boolean;
  lastAssessmentAt?: string | null;
  summary?: string;
}

export interface HybridReleaseStatus {
  nativeWindowsApproved?: boolean;
  nativeWindowsUrl?: string | null;
  nativeAndroidApproved?: boolean;
  nativeAndroidUrl?: string | null;
  browserEdgeApproved?: boolean;
  browserFirefoxApproved?: boolean;
  browserChromeApproved?: boolean;
  releaseNotes?: string | null;
}

export const TAMIL_WARNING_TEXT =
  'எச்சரிக்கை! இது மோசடியாக இருக்கலாம். பணம் அனுப்ப வேண்டாம். முதலில் சரிபார்க்கவும்.';

const PROFILE_CARDS: Array<{
  key: DashboardProfileKey;
  enTitle: string;
  taTitle: string;
  enBadge: string;
  taBadge: string;
  icon: React.ElementType;
  actionsEn: string[];
  actionsTa: string[];
}> = [
  {
    key: 'individual',
    enTitle: 'My Mobile Protection',
    taTitle: 'எனது மொபைல் பாதுகாப்பு',
    enBadge: 'Individual',
    taBadge: 'தனிநபர்',
    icon: Smartphone,
    actionsEn: ['Check a Call', 'Check a Message', 'Check a Link', 'Check a QR Code', 'Money Safety', 'Emergency Help (1930)'],
    actionsTa: ['அழைப்பைச் சரிபார்', 'செய்தியைச் சரிபார்', 'இணைப்பைச் சரிபார்', 'QR குறியீட்டைச் சரிபார்', 'பண பாதுகாப்பு', 'அவசர உதவி (1930)'],
  },
  {
    key: 'family',
    enTitle: 'My Family Protection',
    taTitle: 'எனது குடும்ப பாதுகாப்பு',
    enBadge: 'Family',
    taBadge: 'குடும்பம்',
    icon: Users,
    actionsEn: ['Add Family Member', 'View Coverage (Private)', 'Consent-Based Alerts', 'Emergency Help (1930)'],
    actionsTa: ['குடும்ப உறுப்பினரைச் சேர்', 'பாதுகாப்பு நிலை', 'அவசர எச்சரிக்கை', 'அவசர உதவி (1930)'],
  },
  {
    key: 'shop',
    enTitle: 'My Shop Protection',
    taTitle: 'எனது கடை பாதுகாப்பு',
    enBadge: 'Shop',
    taBadge: 'கடை',
    icon: Store,
    actionsEn: ['Money Safety', 'Check a Message', 'Check a Bill', 'Business Backup', 'CCTV Safety', 'Emergency Help (1930)'],
    actionsTa: ['பண பாதுகாப்பு', 'செய்தியைச் சரிபார்', 'பில்லை சரிபார்', 'தகவல் பாதுகாப்பு', 'CCTV பாதுகாப்பு', 'அவசர உதவி (1930)'],
  },
  {
    key: 'manufacturing',
    enTitle: 'My Business Protection',
    taTitle: 'எனது தொழில் பாதுகாப்பு',
    enBadge: 'Manufacturing',
    taBadge: 'உற்பத்தி & தொழில்',
    icon: Factory,
    actionsEn: ['Owner Mobile Protection', 'Accounts Computer Safety', 'Tally & Billing Backup', 'Supplier Payment Safety', 'CCTV & Network Safety', 'Business Recovery'],
    actionsTa: ['உரிமையாளர் மொபைல்', 'கணக்கு கணினி பாதுகாப்பு', 'Tally & பில்லிங் காப்பு', 'சப்ளையர் பண பாதுகாப்பு', 'CCTV & நெட்வொர்க்', 'தொழில் மீட்பு'],
  },
  {
    key: 'enterprise',
    enTitle: 'Enterprise Security Command Centre',
    taTitle: 'நிறுவன பாதுகாப்பு கட்டுப்பாட்டு மையம்',
    enBadge: 'Enterprise',
    taBadge: 'நிறுவனம்',
    icon: Building2,
    actionsEn: ['Security Overview', 'AI Chief Security Officer (Included)', 'Incidents & Devices', 'Network & Data Protection', 'Backup & Recovery', 'Vendor & AI Agent Security'],
    actionsTa: ['பாதுகாப்பு சுருக்கம்', 'AI தலைமை பாதுகாப்பு அதிகாரி', 'சம்பவங்கள் & சாதனங்கள்', 'நெட்வொர்க் & தரவு', 'காப்பு & மீட்பு', 'சப்ளையர் & AI பாதுகாப்பு'],
  },
];

const COPY = {
  en: {
    backPublic: 'Back to Cyber THaD',
    title: 'Cyber THaD Protection Dashboard',
    subtitle: 'Simple safety tools for your mobile, family, shop, and business.',
    toggleLabel: 'தமிழ்',
    chooseProfile: 'Choose Your Protection View',
    speakBtn: 'Play Tamil Warning Voice',
    speechUnavailable: 'Voice playback is not supported in this browser. Please read the warning above.',
    warningLabel: 'Safety Warning',
    scamHeading: 'Quick Scam, Link or QR Check',
    scamPlaceholder: 'Paste a suspicious SMS, WhatsApp message, or link...',
    scamButton: 'Check Now',
    sosHeading: 'Emergency Help — Call 1930',
    sosDesc: 'If money was sent by mistake or you suspect fraud, call 1930 immediately or report at cybercrime.gov.in.',
    sosButton: 'Log Emergency SOS',
    accountHeading: 'Customer Account & Device Enrollment',
    loginTab: 'Sign In',
    registerTab: 'Register',
    fullName: 'Full Name',
    email: 'Email Address',
    password: 'Password',
    accountType: 'Account Type',
    referralCode: 'Partner Referral Code (Optional)',
    signInBtn: 'Sign In',
    registerBtn: 'Create Account',
    busy: 'Please wait...',
    addDevice: 'Add Device',
    deviceName: 'Device Name (e.g. My Phone)',
    mobileOpt: 'Mobile',
    computerOpt: 'Computer',
    inviteHeading: 'Invite Family Member',
    inviteEmail: 'Family Member Email',
    inviteBtn: 'Send Invite',
    acceptInviteBtn: 'Accept Family Invite',
    enrolledDevices: 'Protected Devices',
    noDevices: 'No devices added yet.',
  },
  ta: {
    backPublic: 'Cyber THaD முகப்பிற்குச் செல்ல',
    title: 'Cyber THaD பாதுகாப்பு டாஷ்போர்டு',
    subtitle: 'உங்கள் மொபைல், குடும்பம், கடை மற்றும் தொழிலுக்கான எளிய பாதுகாப்பு கருவிகள்.',
    toggleLabel: 'English',
    chooseProfile: 'உங்கள் பாதுகாப்புப் பிரிவைத் தேர்ந்தெடுக்கவும்',
    speakBtn: 'தமிழ் எச்சரிக்கை குரலைக் கேட்க',
    speechUnavailable: 'இந்த உலாவியில் குரல் இயக்கம் கிடைக்கவில்லை. மேலே உள்ள எச்சரிக்கையைப் படிக்கவும்.',
    warningLabel: 'பாதுகாப்பு எச்சரிக்கை',
    scamHeading: 'மோசடி, இணைப்பு அல்லது QR விரைவு சோதனை',
    scamPlaceholder: 'சந்தேகமான SMS, WhatsApp செய்தி அல்லது இணைப்பை இங்கே ஒட்டவும்...',
    scamButton: 'இப்போது சரிபார்',
    sosHeading: 'அவசர உதவி — 1930 அழைக்கவும்',
    sosDesc: 'தவறுதலாக பணம் அனுப்பப்பட்டாலோ அல்லது மோசடி என சந்தேகித்தாலோ உடனே 1930-க்கு அழைக்கவும் அல்லது cybercrime.gov.in-ல் புகார் செய்யவும்.',
    sosButton: 'அவசர SOS பதிவு செய்',
    accountHeading: 'வாடிக்கையாளர் கணக்கு & சாதனப் பதிவு',
    loginTab: 'உள்நுழைவு',
    registerTab: 'புதிய பதிவு',
    fullName: 'முழு பெயர்',
    email: 'மின்னஞ்சல் முகவரி',
    password: 'கடவுச்சொல்',
    accountType: 'கணக்கு வகை',
    referralCode: 'பார்ட்னர் குறியீடு (விருப்பம்)',
    signInBtn: 'உள்நுழையவும்',
    registerBtn: 'கணக்கு உருவாக்கவும்',
    busy: 'காத்திருக்கவும்...',
    addDevice: 'சாதனத்தைச் சேர்',
    deviceName: 'சாதனத்தின் பெயர் (எ.கா. எனது மொபைல்)',
    mobileOpt: 'மொபைல்',
    computerOpt: 'கணினி',
    inviteHeading: 'குடும்ப உறுப்பினரை அழைக்க',
    inviteEmail: 'குடும்ப உறுப்பினரின் மின்னஞ்சல்',
    inviteBtn: 'அழைப்பு அனுப்பு',
    acceptInviteBtn: 'குடும்ப அழைப்பை ஏற்றுக்கொள்',
    enrolledDevices: 'பாதுகாக்கப்பட்ட சாதனங்கள்',
    noDevices: 'இதுவரை சாதனங்கள் சேர்க்கப்படவில்லை.',
  },
} as const;

function getErrMsg(err: unknown, fallback: string): string {
  const msg = (err as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
  return typeof msg === 'string' && msg.trim() ? msg : fallback;
}

function analyzeQuickInput(raw: string, lang: CyberLang): {
  risk: 'HIGH' | 'MEDIUM' | 'LOW';
  message: string;
} {
  const text = raw.trim().toLowerCase();
  const hasHighRiskWords = /upi|collect|pin|otp|kyc|refund|lottery|prize|digital\s*arrest|cbi|police|customs/.test(text);
  const hasSuspiciousLink = /http:\/\/|bit\.ly|tinyurl|t\.co|\.apk|ngrok/.test(text);
  const hasQrLure = /qr|scan\s*to\s*receive|paytm|gpay|phonepe/.test(text);

  const hits = [hasHighRiskWords, hasSuspiciousLink, hasQrLure].filter(Boolean).length;
  if (hits >= 2) {
    return {
      risk: 'HIGH',
      message:
        translateDashboardText(lang, 'High risk: Do not click, scan, or share OTP/PIN. Call 1930 if money was debited.', TAMIL_WARNING_TEXT),
    };
  }
  if (hits === 1) {
    return {
      risk: 'MEDIUM',
      message:
        translateDashboardText(lang, 'Suspicious — please verify independently through official channels before acting.', 'எச்சரிக்கை! இது சந்தேகமாக உள்ளது. அதிகாரப்பூர்வ எண்ணில் உறுதிப்படுத்திய பிறகே செயல்படவும்.'),
    };
  }
  return {
    risk: 'LOW',
    message:
      translateDashboardText(lang, 'No known threat found in this check. Stay cautious with unknown senders.', 'இந்தச் சோதனையில் வெளிப்படையான மோசடி அடையாளம் காணப்படவில்லை. இருப்பினும் கவனமாக இருங்கள்.'),
  };
}

export const CyberShieldDashboardPage: React.FC = () => {
  const [lang, setLang] = useState<CyberLang>(() => getSavedCyberLang());
  const [activeProfile, setActiveProfile] = useState<DashboardProfileKey>('individual');
  const [voiceNotice, setVoiceNotice] = useState('');

  const i18n = CYBER_I18N[lang];
  const handleLangChange = (next: CyberLang) => {
    setLang(next);
    setScanResult(null); setSosAck(''); setVoiceNotice(''); setAuthError(''); setAuthNotice(''); setDashMsg(''); setDashErr('');
    saveCyberLang(next);
  };

  // Quick check state
  const [scanInput, setScanInput] = useState('');
  const [scanResult, setScanResult] = useState<ReturnType<typeof analyzeQuickInput> | null>(null);

  // SOS state
  const [sosAck, setSosAck] = useState('');

  // Customer auth & dashboard state
  const [params] = useSearchParams();
  const requestedPlan=DEFAULT_PLANS.find(plan=>plan.code===params.get('plan'));
  const [billingPeriod,setBillingPeriod]=useState<CyberBillingPeriod>(()=>requestedPlan?.months===1?'monthly':'annual');
  const selectedPlan=requestedPlan && DEFAULT_PLANS.find(plan=>plan.code===planCodeForPeriod(requestedPlan.code,billingPeriod));
  const [authTab, setAuthTab] = useState<'login' | 'register'>(() => selectedPlan ? 'register' : 'login');
  const [customerToken, setCustomerToken] = useState(()=>getCyberCustomerSession());
  const [dashboard, setDashboard] = useState<CustomerDashboardData | null>(null);
  const [quote, setQuote] = useState<CyberQuote|null>(null);
  const [checkoutAccepted, setCheckoutAccepted] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [purchaseError,setPurchaseError] = useState('');
  const [quoteBusy,setQuoteBusy]=useState(false);
  const [pendingOrderId,setPendingOrderId] = useState('');
  const [requestId,setRequestId] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAccountType, setRegAccountType] = useState<CustomerAccountType>(() => selectedPlan?.category === 'family' ? 'family_admin' : selectedPlan?.category === 'shop' ? 'shop_owner' : selectedPlan?.category === 'business' ? 'business_admin' : 'individual');
  const [regReferralCode, setRegReferralCode] = useState('');

  const [deviceLabel, setDeviceLabel] = useState('');
  const [devicePairing,setDevicePairing] = useState<{deviceId:string;pairingCode:string;expiresAt:string}|null>(null);
  const [deviceBusy,setDeviceBusy] = useState(false);
  const [deviceKind, setDeviceKind] = useState<'mobile' | 'computer'>('mobile');
  const [inviteEmail, setInviteEmail] = useState('');
  const [dashMsg, setDashMsg] = useState('');
  const [dashErr, setDashErr] = useState('');

  // Hybrid protection state
  const [releaseStatus, setReleaseStatus] = useState<HybridReleaseStatus | null>(null);
  const [hybridTimezone, setHybridTimezone] = useState(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
    } catch {
      return 'Asia/Kolkata';
    }
  });
  const [hybridScanTime, setHybridScanTime] = useState('20:00');
  const [missedScanRecovery, setMissedScanRecovery] = useState(true);
  const [notifyInApp, setNotifyInApp] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [defenderGuideLang, setDefenderGuideLang] = useState<'en' | 'ta'>(() => (lang === 'ta' ? 'ta' : 'en'));
  const [defenderConfirmedAt, setDefenderConfirmedAt] = useState<string | null>(null);
  const [repairIssues, setRepairIssues] = useState<HybridRepairIssue[]>([]);
  const [dailyReport, setDailyReport] = useState<HybridDailyReport | null>(null);
  const [hybridBusy, setHybridBusy] = useState(false);
  const [hybridNotice, setHybridNotice] = useState('');
  const [hybridError, setHybridError] = useState('');

  const translate = (english: string, tamil?: string) => translateDashboardText(lang, english, tamil);
  const t = Object.fromEntries(Object.entries(COPY.en).map(([key, value]) => [
    key, translate(value, COPY.ta[key as keyof typeof COPY.ta])
  ])) as Record<keyof typeof COPY.en, string>;
  const hasActiveSubscription = dashboard?.subscriptionStatus === 'active' &&
    !!dashboard.annualExpiresAt && Date.parse(dashboard.annualExpiresAt) > Date.now();
  const checkoutNotice = translate(!customerToken ? 'Registration and sign-in do not require payment. Review your subscription after signing in.' : 'Online checkout is not available yet. Registration and sign-in do not require payment. Paid protection must be activated separately.');
  const accountPlan = dashboard && ({individual:'personal_annual',family_admin:'family_annual',shop_owner:'shop_msme_annual',business_admin:'business_annual'} as Record<string,string>)[dashboard.accountType];
  const purchasePlan = accountPlan ? planCodeForPeriod(accountPlan,billingPeriod) : undefined;
  const currentQuote=quote?.plan.code===purchasePlan?quote:null;
  useEffect(()=>{
    if(!dashboard||!customerToken||!purchasePlan) return;
    let live=true;
    setQuote(null);setPurchaseError('');setCheckoutAccepted(false);setQuoteBusy(true);
    try {
      const saved=window.sessionStorage.getItem('cyber_order_'+dashboard.customerId);
      if(saved){const parsed=JSON.parse(saved);setPendingOrderId(parsed.orderId||'');setRequestId(parsed.requestId||'');if(typeof parsed.planCode==='string'&&parsed.planCode.endsWith('_monthly')&&billingPeriod!=='monthly'){setBillingPeriod('monthly');return;}if(typeof parsed.planCode==='string'&&parsed.planCode.endsWith('_annual')&&billingPeriod!=='annual'){setBillingPeriod('annual');return;}}
      else{setPendingOrderId('');setRequestId('');}
    }catch{}
    getCyberQuote(customerToken,purchasePlan).then(data=>{if(live)setQuote(data);}).catch(err=>{if(live)setPurchaseError(getErrMsg(err,'Unable to load checkout quote. Confirm your account type and selected plan.'));}).finally(()=>{if(live)setQuoteBusy(false);});
    return ()=>{live=false;};
  },[customerToken,dashboard?.customerId,purchasePlan]);
  const selectedCard = PROFILE_CARDS.find((c) => c.key === activeProfile) ?? PROFILE_CARDS[0];
  const SelectedIcon = selectedCard.icon;

  const speakTamilWarning = () => {
    setVoiceNotice('');
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      setVoiceNotice(t.speechUnavailable);
      return;
    }
    try {
      const utterance = new SpeechSynthesisUtterance(i18n.warningText);
      utterance.lang = CYBER_LANGUAGES.find(item => item.code === lang)?.speechLocale ?? 'en-IN';
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch {
      setVoiceNotice(t.speechUnavailable);
    }
  };

  const loadDashboard = async (token: string) => {
    try {
      const res = await api.get<CustomerDashboardData>('/cybershield/customer/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if(getCyberCustomerSession()===token)setDashboard(res.data);
    } catch (err) {
      if(getCyberCustomerSession()===token){setDashboard(null);setDashErr(translate(getErrMsg(err, 'Unable to load dashboard.')));}
    }
  };

  useEffect(()=>onCyberCustomerSessionChange(()=>{setDashboard(null);setCustomerToken(getCyberCustomerSession());}),[]);
  useEffect(()=>{
    setDashboard(null);setQuote(null);setDevicePairing(null);setPendingOrderId('');setRequestId('');
    setCheckoutAccepted(false);setCheckoutBusy(false);setPurchaseError('');setDashMsg('');setDashErr('');
    if(customerToken)void loadDashboard(customerToken);
  },[customerToken]);

  useEffect(() => {
    let active = true;
    api
      .get<HybridReleaseStatus & { releaseStatus?: HybridReleaseStatus }>('/cybershield/public/release-status')
      .then((res) => {
        const data = res?.data?.releaseStatus ?? res?.data;
        if (active && data) setReleaseStatus(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const loadHybridPanels = async (token: string) => {
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [configRes, repairRes, reportRes] = await Promise.allSettled([
        api.get<HybridStateResponse & { config?: HybridStateResponse['preferences'] & { defenderConfirmation?: { customerConfirmedAt?: string } } }>('/cybershield/customer/hybrid/config', { headers }),
        api.get<{ issues?: HybridRepairIssue[] }>('/cybershield/customer/hybrid/repair-centre', { headers }),
        api.get<HybridDailyReport & { report?: HybridDailyReport }>('/cybershield/customer/hybrid/daily-report', { headers }),
      ]);
      if (configRes.status === 'fulfilled' && configRes.value?.data) {
        const raw = configRes.value.data;
        const prefs = raw.preferences ?? raw.config;
        if (prefs?.timezone) setHybridTimezone(prefs.timezone);
        if (prefs?.dailyScanTime) setHybridScanTime(prefs.dailyScanTime);
        if (typeof prefs?.missedScanRecovery === 'boolean') {
          setMissedScanRecovery(prefs.missedScanRecovery);
        }
        const notifs = prefs?.notifications ?? (prefs as { notificationPreferences?: { inApp?: boolean; email?: boolean } } | undefined)?.notificationPreferences;
        if (typeof notifs?.inApp === 'boolean') setNotifyInApp(notifs.inApp);
        if (typeof notifs?.email === 'boolean') setNotifyEmail(notifs.email);
        const confirmedAt = raw.defenderStatus?.confirmedAt ?? raw.config?.defenderConfirmation?.customerConfirmedAt;
        if (confirmedAt) setDefenderConfirmedAt(confirmedAt);
      }
      if (repairRes.status === 'fulfilled' && repairRes.value?.data && Array.isArray(repairRes.value.data.issues)) {
        setRepairIssues(repairRes.value.data.issues);
      }
      if (reportRes.status === 'fulfilled' && reportRes.value?.data) {
        const rpt = reportRes.value.data.report ?? reportRes.value.data;
        setDailyReport(rpt);
      }
    } catch {
      // Safe fallback if hybrid endpoints are unavailable
    }
  };

  useEffect(() => {
    if (customerToken) void loadHybridPanels(customerToken);
  }, [customerToken]);

  const handleSaveHybridPreferences = async () => {
    if (!customerToken || hybridBusy) return;
    setHybridBusy(true);
    setHybridError('');
    setHybridNotice('');
    try {
      await api.put(
        '/cybershield/customer/hybrid/config',
        {
          timezone: hybridTimezone,
          dailyScanTime: hybridScanTime,
          missedScanRecovery,
          notificationPreferences: { inApp: notifyInApp, email: notifyEmail },
        },
        { headers: { Authorization: `Bearer ${customerToken}` } },
      );
      setHybridNotice(translate('Smart Daily Protection preferences saved.', 'தினசரி பாதுகாப்பு அமைப்புகள் சேமிக்கப்பட்டன.'));
    } catch (err) {
      setHybridError(getErrMsg(err, 'Unable to save Smart Daily Protection preferences.'));
    } finally {
      setHybridBusy(false);
    }
  };

  const handleHybridSync = async () => {
    if (!customerToken || hybridBusy) return;
    setHybridBusy(true);
    setHybridError('');
    setHybridNotice('');
    try {
      await api.post(
        '/cybershield/customer/hybrid/sync',
        { timezone: hybridTimezone, dailyScanTime: hybridScanTime },
        { headers: { Authorization: `Bearer ${customerToken}` } },
      );
      setHybridNotice(translate('Hybrid security sync and assessment completed.', 'பாதுகாப்பு ஒத்திசைவு மற்றும் மதிப்பீடு முடிந்தது.'));
      await loadHybridPanels(customerToken);
    } catch (err) {
      setHybridError(getErrMsg(err, 'Unable to run hybrid security sync.'));
    } finally {
      setHybridBusy(false);
    }
  };

  const handleDefenderConfirm = async () => {
    if (!customerToken || hybridBusy) return;
    setHybridBusy(true);
    setHybridError('');
    setHybridNotice('');
    try {
      const confirmedAt = new Date().toISOString();
      await api.post(
        '/cybershield/customer/hybrid/defender-confirmation',
        { confirmedAt, customerScanStatus: 'completed' },
        { headers: { Authorization: `Bearer ${customerToken}` } },
      );
      setDefenderConfirmedAt(confirmedAt);
      setHybridNotice('Defender scan status recorded (Customer-Confirmed — Not Independently Verified).');
      await loadHybridPanels(customerToken);
    } catch (err) {
      setHybridError(getErrMsg(err, 'Unable to record Defender confirmation.'));
    } finally {
      setHybridBusy(false);
    }
  };

  const handleResolveRepairIssue = async (issueId: string) => {
    if (!customerToken || hybridBusy) return;
    setHybridBusy(true);
    setHybridError('');
    setHybridNotice('');
    try {
      await api.post(
        `/cybershield/customer/hybrid/repair-centre/${encodeURIComponent(issueId)}/resolve`,
        {},
        { headers: { Authorization: `Bearer ${customerToken}` } },
      );
      setRepairIssues((prev) =>
        prev.map((item) => (item.id === issueId ? { ...item, resolved: true } : item)),
      );
      setHybridNotice('Repair action recorded.');
    } catch (err) {
      setHybridError(getErrMsg(err, 'Unable to resolve repair item.'));
    } finally {
      setHybridBusy(false);
    }
  };
  const signOutCustomer=()=>{
    clearCyberCustomerSession(customerToken);setCustomerToken('');setLoginPassword('');setRegPassword('');
    setAuthError('');setAuthNotice('');setAuthTab('login');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError('');
    setAuthNotice('');
    try {
      const res = await api.post<{ token: string }>('/cybershield/customer/login', {
        email: loginEmail,
        password: loginPassword,
      });
      if(!saveCyberCustomerSession(res.data.token))throw new Error('Unable to establish Cyber THaD session.');
      setCustomerToken(res.data.token);
      setAuthNotice(translateDashboardText(lang, 'Signed in successfully.', 'வெற்றிகரமாக உள்நுழைந்துள்ளீர்கள்.'));
      setLoginPassword('');setRegPassword('');
    } catch (err) {
      setAuthError(translate(getErrMsg(err, 'Invalid email or password.'), 'தவறான மின்னஞ்சல் அல்லது கடவுச்சொல்.'));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError('');
    setAuthNotice('');
    try {
      const res = await api.post<{ token: string }>('/cybershield/customer/register', {
        fullName: regFullName,
        email: regEmail,
        password: regPassword,
        accountType: regAccountType,
        ...(regReferralCode.trim() ? { partnerReferralCode: regReferralCode.trim().toUpperCase() } : {}),
      });
      if(!saveCyberCustomerSession(res.data.token))throw new Error('Unable to establish Cyber THaD session.');
      setCustomerToken(res.data.token);
      setAuthNotice(
        translateDashboardText(lang, 'Account registered. Paid activation is required to enable device enrollment.', 'கணக்கு பதிவு செய்யப்பட்டது. சாதனங்களைச் சேர்க்க கட்டணத் திட்டத்தை செயல்படுத்தவும்.'),
      );
      setLoginPassword('');setRegPassword('');
    } catch (err) {
      setAuthError(translate(getErrMsg(err, 'Registration failed.'), 'பதிவு தோல்வியடைந்தது.'));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEnrolDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerToken || deviceBusy) return;
    setDeviceBusy(true); setDevicePairing(null);
    setDashErr('');
    setDashMsg('');
    try {
      const result = await api.post<{deviceId:string;pairingCode:string;expiresAt:string}>(
        '/cybershield/customer/devices',
        { label: deviceLabel, kind: deviceKind },
        { headers: { Authorization: `Bearer ${customerToken}` } },
      );
      setDevicePairing(result.data);
      setDeviceLabel('');
      setDashMsg(translate('Pairing code created. Connect the app to finish enrollment.'));
      await loadDashboard(customerToken);
    } catch (err) {
      setDashErr(translate(getErrMsg(err, 'Could not add device.'), 'சாதனத்தைச் சேர்க்க முடியவில்லை.'));
    }
    finally { setDeviceBusy(false); }
  };
  const removeCustomerDevice = async (id:string) => {
    if (!customerToken || deviceBusy) return;
    setDeviceBusy(true); setDashErr(''); setDashMsg('');
    try {
      await api.delete('/cybershield/customer/devices/'+encodeURIComponent(id),{headers:{Authorization:'Bearer '+customerToken}});
      if(devicePairing?.deviceId===id)setDevicePairing(null);
      await loadDashboard(customerToken);
    } catch(err){setDashErr(translate(getErrMsg(err,'Could not remove device.')));} finally {setDeviceBusy(false);}
  };

  const handleFamilyInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerToken) return;
    setDashErr('');
    setDashMsg('');
    try {
      await api.post(
        '/cybershield/customer/family/invite',
        { memberEmail: inviteEmail },
        { headers: { Authorization: `Bearer ${customerToken}` } },
      );
      setInviteEmail('');
      setDashMsg(translateDashboardText(lang, 'Family invitation sent.', 'குடும்ப அழைப்பு அனுப்பப்பட்டது.'));
      await loadDashboard(customerToken);
    } catch (err) {
      setDashErr(translate(getErrMsg(err, 'Could not send invite.'), 'அழைப்பு அனுப்ப முடியவில்லை.'));
    }
  };

  const handleAcceptFamilyInvite = async () => {
    if (!customerToken) return;
    setDashErr('');
    setDashMsg('');
    try {
      await api.post(
        '/cybershield/customer/family/accept',
        { consent: true },
        { headers: { Authorization: `Bearer ${customerToken}` } },
      );
      setDashMsg(translateDashboardText(lang, 'Family invitation accepted.', 'குடும்ப அழைப்பு ஏற்கப்பட்டது.'));
      await loadDashboard(customerToken);
    } catch (err) {
      setDashErr(translate(getErrMsg(err, 'No pending invitation found.'), 'நிலுவையில் உள்ள அழைப்பு இல்லை.'));
    }
  };

  const finishPurchase = async () => {
    if(dashboard)try{window.sessionStorage.removeItem('cyber_order_'+dashboard.customerId);}catch{}
    setPendingOrderId('');setRequestId('');setCheckoutBusy(false);setCheckoutAccepted(false);
    setPurchaseError('Payment verified. Subscription is active.');
    await loadDashboard(customerToken);
  };
  const checkPurchase = async () => {
    if(!pendingOrderId||!customerToken)return;
    setCheckoutBusy(true);
    try{
      const order = await getCyberPaymentStatus(customerToken,pendingOrderId);
      if(order?.status==='paid')await finishPurchase();
      else if(order?.status==='refunded'){setPurchaseError('This order was refunded.');setPendingOrderId('');setRequestId('');if(dashboard)try{window.sessionStorage.removeItem('cyber_order_'+dashboard.customerId);}catch{}}
      else setPurchaseError('Payment not yet confirmed. Do not pay again unless reopening the same order.');
    }catch{setPurchaseError('Unable to confirm order. Try checking status again.');}
    finally{setCheckoutBusy(false);}
  };
  const beginPurchase = async () => {
    if(!quote?.checkoutEnabled||quote.plan.code!==purchasePlan||!dashboard||!checkoutAccepted||checkoutBusy||!purchasePlan)return;
    setCheckoutBusy(true);setPurchaseError('');
    const id = requestId || crypto.randomUUID();setRequestId(id);
    try{
      await openCyberCheckout({token:customerToken,planCode:quote.plan.code,requestId:id,accepted:checkoutAccepted,email:dashboard.email,fullName:dashboard.fullName,
        onOrder:orderId=>{setPendingOrderId(orderId);try{window.sessionStorage.setItem('cyber_order_'+dashboard.customerId,JSON.stringify({orderId,requestId:id,planCode:quote.plan.code}));}catch{}},
        onDone:()=>{void finishPurchase();},
        onPending:msg=>{setPurchaseError(msg);setCheckoutBusy(false);},
        onDismiss:()=>{setCheckoutBusy(false);setPurchaseError('Checkout closed. You can check status or reopen the same order.');},
      });
    }catch{setPurchaseError('Checkout could not start. Check order status before retrying.');setCheckoutBusy(false);}
  };
  const handleQuickCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanInput.trim()) return;
    setScanResult(analyzeQuickInput(scanInput, lang));
  };

  const handleSos = () => {
    setSosAck(translate('Call 1930 immediately and report at cybercrime.gov.in.'));
    // Emergency instructions are local; agency incident routes do not accept customer credentials.
  };

  return (
    <div lang={lang} className="min-h-screen bg-[#F8FAFC] text-[#0F172A] pb-16">
      <SeoHead
        title="Cyber THaD Protection Dashboard"
        description="Protect your mobile, family, shop, business, or enterprise with Cyber THaD."
        canonicalPath="/cybershield/dashboard" robots="noindex, nofollow"
      />

      {/* Top Bar */}
      <section className="bg-[#04091e] text-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/cybershield"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white transition"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t.backPublic}</span>
            </Link>

            <div className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-semibold text-white">
              <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
              <select
                aria-label={translate('Language')}
                value={lang}
                onChange={(e) => handleLangChange(e.target.value as CyberLang)}
                className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
              >
                {CYBER_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="text-slate-900">
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{i18n.dashboardTitle}</h1>
              <p className="mt-1 text-sm text-slate-300">{i18n.dashboardSubtitle}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Update Centre Upgrade Banner */}
        {(releaseStatus?.nativeWindowsApproved ||
          releaseStatus?.nativeAndroidApproved ||
          releaseStatus?.browserEdgeApproved ||
          releaseStatus?.browserFirefoxApproved ||
          releaseStatus?.browserChromeApproved) && (
          <section
            aria-label="Update Centre Upgrade Available"
            className="rounded-3xl border border-emerald-300 bg-gradient-to-r from-emerald-900 to-teal-800 p-5 text-white shadow-sm flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-extrabold">
                  Newly Approved Native / Browser Protection Available
                </h2>
                <p className="mt-0.5 text-xs text-emerald-100">
                  {releaseStatus.releaseNotes ||
                    'Super Admin has approved verified protection packages in the Update Centre.'}
                </p>
              </div>
            </div>
            <Link
              to="/downloads"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-emerald-900 hover:bg-emerald-50 transition"
            >
              <span>Open Update Downloads</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </section>
        )}

        {/* 5 Protection Profile Cards */}
        <section aria-label={i18n.chooseProfile} className="space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">{i18n.chooseProfile}</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {PROFILE_CARDS.map((card) => {
              const Icon = card.icon;
              const isSelected = activeProfile === card.key;
              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => setActiveProfile(card.key)}
                  aria-pressed={isSelected}
                  className={`flex flex-col items-start gap-2 rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-emerald-300'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${
                        isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      {translate(card.enBadge, card.taBadge)}
                    </span>
                  </div>
                  <span className="text-sm font-extrabold text-slate-900">
                    {i18n.profiles[card.key]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Profile Card + Actions */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <SelectedIcon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {i18n.profiles[selectedCard.key]}
                </h3>
              </div>

              <button
                type="button"
                onClick={speakTamilWarning}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition cursor-pointer"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>{i18n.listenVoice}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {selectedCard.actionsEn.map((english, index) => { const action = translate(english, selectedCard.actionsTa[index]); return (
                <div
                  key={action}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-900"
                >
                  {action}
                </div>
              );})}
            </div>

            {/* Multilingual Safety Warning Banner */}
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800">{t.warningLabel}</p>
                <p className="text-sm font-semibold text-slate-900">{i18n.warningText}</p>
                {voiceNotice && <p className="text-xs text-amber-900">{voiceNotice}</p>}
              </div>
            </div>
          </div>
        </section>

        {/* Quick Scam Check + Emergency 1930 */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="h-5 w-5 text-indigo-600" aria-hidden="true" />
              <h2 className="text-lg font-extrabold text-slate-900">{t.scamHeading}</h2>
            </div>

            <form onSubmit={handleQuickCheck} className="space-y-3">
              <textarea
                rows={3}
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                placeholder={t.scamPlaceholder}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800 transition cursor-pointer"
              >
                {t.scamButton}
              </button>
            </form>

            {scanResult && (
              <div
                className={`rounded-xl border p-4 text-sm font-semibold ${
                  scanResult.risk === 'HIGH'
                    ? 'border-rose-200 bg-rose-50 text-rose-900'
                    : scanResult.risk === 'MEDIUM'
                    ? 'border-amber-200 bg-amber-50 text-amber-900'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                }`}
              >
                {scanResult.message}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-rose-200 bg-rose-50/70 p-6 shadow-xs flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 text-rose-800">
                <PhoneCall className="h-5 w-5" aria-hidden="true" />
                <h2 className="text-lg font-extrabold">{t.sosHeading}</h2>
              </div>
              <p className="text-sm text-rose-900">{t.sosDesc}</p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleSos}
                className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-rose-700 transition cursor-pointer"
              >
                {t.sosButton}
              </button>
              {sosAck && <p className="text-xs font-semibold text-rose-900">{sosAck}</p>}
            </div>
          </div>
        </section>

        <CyberCustomerProtectionTools token={customerToken} active={!!hasActiveSubscription} devices={dashboard?.devices||[]} lang={lang} onRefresh={()=>{if(customerToken)void loadDashboard(customerToken);}}/>

        {/* Smart Daily Protection (One-Click Activation), Repair Centre & Daily Report */}
        <section aria-label="Smart Protection Suite" className="space-y-6">
          {hybridError && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">
              {hybridError}
            </p>
          )}
          {hybridNotice && (
            <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
              {hybridNotice}
            </p>
          )}

          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-6 w-6 text-emerald-700" aria-hidden="true" />
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {translate('Cyber THaD Smart Protection', 'சைபர் THaD ஸ்மார்ட் பாதுகாப்பு')}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {translate(
                      'One-click activation enables daily 8:00 PM online checks, missed-check recovery, reconnection sync, AI Chief Security Officer, and daily security reports.',
                      'ஒரே கிளிக்கில் தினமும் இரவு 8:00 மணி ஆன்லைன் சோதனை, விடுபட்ட சோதனை மீட்பு, AI பாதுகாப்பு அதிகாரி மற்றும் தினசரி அறிக்கைகள் தானாக இயக்கப்படும்.',
                    )}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-800">
                {translate('8:00 PM Daily Auto-Check', 'தினமும் இரவு 8:00 மணி')}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={!customerToken || hybridBusy}
                onClick={() => {
                  void (async () => {
                    try {
                      await requestSecurityPushPermission();
                    } catch {
                      // Non-blocking if browser blocks permission prompt
                    }
                    await handleSaveHybridPreferences();
                    await handleHybridSync();
                  })();
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-extrabold text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer shadow-xs"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{translate('Activate Smart Protection', 'ஸ்மார்ட் பாதுகாப்பை இயக்கு')}</span>
              </button>

              <button
                type="button"
                disabled={!customerToken || hybridBusy}
                onClick={() => void handleHybridSync()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{translate('Run Check Now', 'இப்போது சோதனை செய்')}</span>
              </button>
            </div>

            <p className="text-[11px] text-slate-500">
              {translate(
                'Note: Cyber THaD performs online threat, scam, link, and account assessments. Your built-in Windows Defender continues protecting files independently; an unverified device is never shown as fully protected.',
                'குறிப்பு: சைபர் THaD ஆன்லைன் அச்சுறுத்தல், மோசடி மற்றும் கணக்கு பாதுகாப்பை மதிப்பிடுகிறது. உங்கள் Windows Defender தனிப்பட்ட முறையில் தொடர்ந்து செயல்படும்.',
              )}
            </p>

            {!customerToken && (
              <p className="text-xs font-semibold text-amber-800">
                {translate(
                  'Sign in below to activate Smart Protection for your account.',
                  'உங்கள் கணக்கிற்கு ஸ்மார்ட் பாதுகாப்பை இயக்க கீழே உள்நுழையவும்.',
                )}
              </p>
            )}

            {/* Collapsed Advanced Settings & Optional Antivirus Help */}
            <details className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <summary className="cursor-pointer text-xs font-bold text-slate-800">
                {translate(
                  'Advanced Settings & Optional Antivirus Help',
                  'மேம்பட்ட அமைப்புகள் & விருப்பமான வைரஸ் தடுப்பு உதவி',
                )}
              </summary>
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block text-xs font-bold text-slate-700">
                    {translate('Timezone', 'நேர மண்டலம்')}
                    <input
                      type="text"
                      value={hybridTimezone}
                      onChange={(e) => setHybridTimezone(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block text-xs font-bold text-slate-700">
                    {translate('Daily Assessment Time', 'தினசரி சோதனை நேரம்')}
                    <input
                      type="time"
                      value={hybridScanTime}
                      onChange={(e) => setHybridScanTime(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </label>
                </div>

                <div className="space-y-2 text-xs text-slate-700">
                  <label className="flex items-center gap-2 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={missedScanRecovery}
                      onChange={(e) => setMissedScanRecovery(e.target.checked)}
                    />
                    <span>{translate('Automatic missed assessment recovery when back online', 'இணையம் திரும்பியதும் விடுபட்ட சோதனையை தானாக மீட்கவும்')}</span>
                  </label>
                  <label className="flex items-center gap-2 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifyInApp}
                      onChange={(e) => setNotifyInApp(e.target.checked)}
                    />
                    <span>{translate('In-app security alerts', 'பயன்பாட்டு பாதுகாப்பு எச்சரிக்கைகள்')}</span>
                  </label>
                  <label className="flex items-center gap-2 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifyEmail}
                      onChange={(e) => setNotifyEmail(e.target.checked)}
                    />
                    <span>{translate('Daily security summary emails', 'தினசரி பாதுகாப்பு மின்னஞ்சல் சுருக்கம்')}</span>
                  </label>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={!customerToken || hybridBusy}
                    onClick={() => void handleSaveHybridPreferences()}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
                  >
                    {translate('Save Custom Schedule', 'தனிப்பயன் நேரத்தை சேமி')}
                  </button>
                  <button
                    type="button"
                    disabled={!customerToken || hybridBusy}
                    onClick={() => void handleDefenderConfirm()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-900 hover:bg-indigo-100 disabled:opacity-50 cursor-pointer"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{translate('Optional: Record Windows Security Check', 'விருப்பம்: Windows Security சரிபார்ப்பை பதிவு செய்')}</span>
                  </button>
                </div>

                <p className="text-[11px] text-slate-600">
                  {translate(
                    'Optional Windows Security guidance: Open Windows Security → Virus & threat protection to review your existing antivirus status. No manual setup is required.',
                    'விருப்ப உதவி: உங்கள் கணினியின் Windows Security → Virus & threat protection பகுதியில் தற்போதைய பாதுகாப்பை பார்க்கலாம். கைமுறை அமைப்பு தேவையில்லை.',
                  )}
                  {defenderConfirmedAt ? ` (${translate('Last recorded', 'கடைசி பதிவு')}: ${new Date(defenderConfirmedAt).toLocaleString()})` : ''}
                </p>
              </div>
            </details>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Smart Security Repair Centre */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5">
                <Wrench className="h-5 w-5 text-amber-700" aria-hidden="true" />
                <h2 className="text-lg font-extrabold text-slate-900">
                  {translate('Smart Security Repair Centre', 'ஸ்மார்ட் பாதுகாப்பு சரிசெய்தல் மையம்')}
                </h2>
              </div>

              {repairIssues.length === 0 ? (
                <p className="text-xs text-slate-600">
                  {translate(
                    'No open repair items reported. Click "Activate Smart Protection" to run a fresh online assessment.',
                    'திறந்த சரிசெய்தல் உருப்படிகள் எதுவும் இல்லை. புதிய சோதனைக்கு "ஸ்மார்ட் பாதுகாப்பை இயக்கு" என்பதை கிளிக் செய்யவும்.',
                  )}
                </p>
              ) : (
                <ul className="space-y-3">
                  {repairIssues.map((issue) => (
                    <li
                      key={issue.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-900">{issue.threat}</span>
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                          {issue.severity}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600">
                        Source: <strong>{issue.source}</strong> · Remediation: <strong>{issue.remediationClassification}</strong>
                      </p>
                      {issue.resolved ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Resolved
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!customerToken || hybridBusy}
                          onClick={() => void handleResolveRepairIssue(issue.id)}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                        >
                          Resolve Issue
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Daily Customer Security Report */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5">
                <FileCheck2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                <h2 className="text-lg font-extrabold text-slate-900">
                  Daily Customer Security Report
                </h2>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-500">Verification Status</span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                    {dailyReport?.statusLabel || 'Unverified — Local/Customer-Confirmed Only'}
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {dailyReport?.summary ||
                    'Daily assessment status is unverified until you sync your hybrid assessment and confirm Defender status. Never assumes "No threats found" without verified telemetry.'}
                </p>
                {dailyReport?.lastAssessmentAt && (
                  <p className="text-[11px] text-slate-500">
                    Last assessment: {new Date(dailyReport.lastAssessmentAt).toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Customer Sign In / Register & Device Management */}
        <section id="cyber-customer-account" className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Lock className="h-5 w-5 text-emerald-600" aria-hidden="true" />
              <h2 className="text-lg font-extrabold text-slate-900">{t.accountHeading}</h2>
            </div>

            {customerToken && <button type="button" onClick={signOutCustomer} className="text-sm font-semibold text-emerald-700 underline">{translate('Sign out of Cyber THaD')}</button>}
            {!customerToken && (
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setAuthTab('login')}
                  className={`rounded-lg px-4 py-1.5 text-xs font-bold cursor-pointer ${
                    authTab === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {t.loginTab}
                </button>
                <button
                  type="button"
                  onClick={() => setAuthTab('register')}
                  className={`rounded-lg px-4 py-1.5 text-xs font-bold cursor-pointer ${
                    authTab === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {t.registerTab}
                </button>
              </div>
            )}
          </div>

          {selectedPlan && !customerToken && <div role="group" aria-label={translate('Billing period')} className="flex flex-wrap items-center gap-2">{(['monthly','annual'] as const).map(term=><button type="button" key={term} aria-pressed={billingPeriod===term} onClick={()=>setBillingPeriod(term)} className={term===billingPeriod?'rounded-xl bg-emerald-700 text-white px-4 py-2 font-bold':'rounded-xl border border-emerald-200 text-emerald-800 px-4 py-2 font-bold'}>{translate(term==='monthly'?'Monthly':'Annual')}</button>)}</div>}
          {selectedPlan && <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"><strong>{translate('Selected plan')}:</strong> {lang === 'ta' ? selectedPlan.tamilName : selectedPlan.name}</p>}
          {(!customerToken || (dashboard && !hasActiveSubscription && !quote?.checkoutEnabled)) && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{checkoutNotice}</p>
          )}
          {authError && <p className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-sm text-rose-800">{authError}</p>}
          {authNotice && <p className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm text-emerald-800">{authNotice}</p>}

          {customerToken && !dashboard ? (
            <div className="space-y-2"><p role="status" className="text-sm text-slate-600">{translate('Checking Cyber THaD account access...')}</p>{dashErr && <p role="alert" className="text-sm text-rose-700">{dashErr}</p>}<button type="button" onClick={()=>loadDashboard(customerToken)} className="text-sm text-emerald-700 underline">{translate('Retry account check')}</button></div>
          ) : !customerToken ? (
            authTab === 'login' ? (
              <form onSubmit={handleLogin} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.email}</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.password}</label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition cursor-pointer"
                >
                  {authBusy ? t.busy : t.signInBtn}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.fullName}</label>
                  <input
                    type="text"
                    required
                    value={regFullName}
                    onChange={(e) => setRegFullName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.email}</label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.password}</label>
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.accountType}</label>
                  <select
                    value={regAccountType}
                    onChange={(e) => setRegAccountType(e.target.value as CustomerAccountType)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="individual">{translateDashboardText(lang, 'Individual', 'தனிநபர்')}</option>
                    <option value="family_admin">{translateDashboardText(lang, 'Family Administrator', 'குடும்ப நிர்வாகி')}</option>
                    <option value="family_member">{translateDashboardText(lang, 'Family Member', 'குடும்ப உறுப்பினர்')}</option>
                    <option value="shop_owner">{translateDashboardText(lang, 'Shop Owner', 'கடை உரிமையாளர்')}</option>
                    <option value="business_admin">{translateDashboardText(lang, 'Business Administrator', 'வணிக நிர்வாகி')}</option>
                    <option value="corporate_employee">{translateDashboardText(lang, 'Corporate Employee', 'நிறுவன ஊழியர்')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.referralCode}</label>
                  <input
                    type="text"
                    value={regReferralCode}
                    onChange={(e) => setRegReferralCode(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition cursor-pointer"
                >
                  {authBusy ? t.busy : t.registerBtn}
                </button>
              </form>
            )
          ) : (
            <div className="space-y-6">
              {purchasePlan && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 space-y-3">
                <h3 className="font-bold text-slate-900">Cyber THaD {translate('Selected plan')}</h3>
                <div role="group" aria-label={translate('Billing period')} className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold">{translate('Billing period')}</span>{(['monthly','annual'] as const).map(term=><button type="button" key={term} disabled={checkoutBusy||!!pendingOrderId} aria-pressed={billingPeriod===term} onClick={()=>{setQuote(null);setCheckoutAccepted(false);setBillingPeriod(term);setRequestId('');}} className={term===billingPeriod?'rounded-xl bg-emerald-700 text-white px-4 py-2 font-bold':'rounded-xl border border-emerald-200 bg-white text-emerald-800 px-4 py-2 font-bold'}>{translate(term==='monthly'?'Monthly':'Annual')}</button>)}</div>
                <p className="text-sm text-slate-600">{translate('Pay for one selected term. Renew manually; automatic debit is not enabled.')}</p>
                {hasActiveSubscription && <p className="text-xs text-slate-600">{translate('Active term ends')}: {new Date(dashboard!.annualExpiresAt!).toLocaleDateString()}</p>}
                {currentQuote && <>
                  <p className="font-semibold">{currentQuote.plan.name}</p>
                  <p className="text-sm">{translate('Plan amount')}: ₹{currentQuote.bill.basePriceRupees.toLocaleString('en-IN')} + GST ₹{currentQuote.bill.gstAmountRupees.toLocaleString('en-IN')}</p>
                  <p className="font-extrabold">{translate('Total payable')}: ₹{currentQuote.bill.totalAmountRupees.toLocaleString('en-IN')}</p>
                  <ReferralCodeBox product="cyber_thad" skuOrPlan={currentQuote.plan.code} />
                  {currentQuote.mode === 'test' && <p className="text-xs text-amber-900">{translate('Test payment only. No real money will be collected.')}</p>}
                  {currentQuote.checkoutEnabled && <CheckoutConsentBox accepted={checkoutAccepted} onChange={setCheckoutAccepted} productLabel={currentQuote.plan.name}/>}
                </>}
                {!currentQuote?.checkoutEnabled && <p className="text-sm text-amber-900">{translate(currentQuote?.checkoutReason || (quoteBusy?'Checking payment options...':purchaseError||'Online payment is unavailable until release verification is complete.'))}</p>}
                <CyberPaymentAction enabled={!!currentQuote?.checkoutEnabled} accepted={checkoutAccepted} busy={checkoutBusy||quoteBusy} pending={!!pendingOrderId} label={translate} onPay={beginPurchase}/>
                {pendingOrderId && <button type="button" disabled={checkoutBusy} onClick={checkPurchase} className="rounded-xl border border-emerald-700 bg-white px-4 py-2 font-bold text-emerald-800">{translate('Check payment status')}</button>}
                {purchaseError && <p role="status" className="text-sm text-slate-700">{translate(purchaseError)}</p>}
              </div>}
              {dashErr && <p className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2 text-sm text-rose-800">{dashErr}</p>}
              {dashMsg && <p className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-sm text-emerald-800">{dashMsg}</p>}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <form onSubmit={handleEnrolDevice} className="space-y-3 rounded-2xl border border-slate-200 p-4">
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <Laptop className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>{t.addDevice}</span>
                  </h3>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      required
                      value={deviceLabel}
                      onChange={(e) => setDeviceLabel(e.target.value)}
                      maxLength={80}
                      placeholder={t.deviceName}
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <select
                      value={deviceKind}
                      onChange={(e) => setDeviceKind(e.target.value as 'mobile' | 'computer')}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                    >
                      <option value="mobile">{t.mobileOpt}</option>
                      <option value="computer">{t.computerOpt}</option>
                    </select>
                    <button
                      type="submit"
                      disabled={!hasActiveSubscription || deviceBusy || !!dashboard && dashboard.devices.length >= dashboard.deviceLimit} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                    >
                      {t.addDevice}
                    </button>
                  </div>
                  <p className="text-xs text-slate-600">{translate('Device name is only a label; any name is allowed.')} {dashboard?.devices.length ?? 0}/{dashboard?.deviceLimit ?? 0}</p>
                  {devicePairing && <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 space-y-2"><p className="text-sm font-semibold">{translate('Copy this one-time code into the Cyber THaD app within 10 minutes.')}</p><code className="block break-all select-all text-sm">{devicePairing.pairingCode}</code><p className="text-xs text-slate-600">{translate('Keep the code private. Pairing is not proof of active protection.')}</p><Link className="underline text-xs text-emerald-800" to="/downloads">{translate('Download device apps')}</Link><button type="button" onClick={()=>loadDashboard(customerToken)} className="block text-xs underline">{translate('Refresh device status')}</button></div>}
                </form>

                <div className="space-y-3 rounded-2xl border border-slate-200 p-4">
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <UserPlus className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>{t.inviteHeading}</span>
                  </h3>
                  <form onSubmit={handleFamilyInvite} className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="email"
                      required
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder={t.inviteEmail}
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      {t.inviteBtn}
                    </button>
                  </form>
                  <button
                    type="button"
                    onClick={handleAcceptFamilyInvite}
                    className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                  >
                    {t.acceptInviteBtn}
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-extrabold text-slate-900 mb-2">{translate('Devices and connection status')}</h3>
                {dashboard?.devices && dashboard.devices.length > 0 ? (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {dashboard.devices.map((d) => (
                      <li key={d.id} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium">
                        <div>{d.label} ({d.kind === 'mobile' ? t.mobileOpt : t.computerOpt})</div>
                        <p className="text-xs text-slate-600">{translate(d.status==='connected'?'Connected (not proof of protection)':d.status==='pairing_pending'?'Awaiting app connection':'Not connected')}</p>
                        {d.lastSeenAt && <p className="text-xs text-slate-500">{new Date(d.lastSeenAt).toLocaleString()}</p>}
                        <button type="button" disabled={deviceBusy} onClick={()=>removeCustomerDevice(d.id)} className="text-xs text-rose-700 underline mt-1">{translate('Remove device')}</button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-500">{t.noDevices}</p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default CyberShieldDashboardPage;
