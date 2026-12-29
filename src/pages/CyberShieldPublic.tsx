import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Globe,
  Laptop,
  Lock,
  PhoneCall,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Store,
  UserCheck,
  UserPlus,
  Users,
  Volume2,
} from 'lucide-react';
import api from '../api/client';
import { CyberShieldCustomerProfiles } from '../components/CyberShieldCustomerProfiles';

export type CustomerAccountType =
  | 'individual'
  | 'family_admin'
  | 'family_member'
  | 'shop_owner'
  | 'business_admin'
  | 'corporate_employee';

export type PartnerType =
  | 'mobile_shop'
  | 'computer_service'
  | 'cctv_installer'
  | 'tally_erp_provider'
  | 'authorized_reseller';

export interface PaidPlanItem {
  code: string;
  name: string;
  accountTypes: string[];
  employees: number;
  devices: number;
  months: number;
  pricePaise: number;
  invitationOnly?: boolean;
}

export interface CustomerDevice {
  id: string;
  label: string;
  kind: 'mobile' | 'computer';
  enrolledAt?: string;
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

export interface PartnerRegistrationResult {
  partnerId: string;
  referralCode: string;
  approved: boolean;
}

export interface PartnerActivationResult {
  activated: boolean;
  planCode: string;
  commissionPaise: number;
  totalActivations: number;
  totalCommissionPaise: number;
  annualExpiresAt: string;
}

const DEFAULT_PLANS: PaidPlanItem[] = [
  {
    code: 'personal_annual',
    name: 'Personal Mobile & Web Shield (Annual)',
    accountTypes: ['individual'],
    employees: 1,
    devices: 2,
    months: 12,
    pricePaise: 99900,
  },
  {
    code: 'family_annual',
    name: 'Family Shield (Up to 5 Members, Annual)',
    accountTypes: ['family_admin'],
    employees: 5,
    devices: 10,
    months: 12,
    pricePaise: 249900,
  },
  {
    code: 'shop_msme_annual',
    name: 'Shop / MSME / Tally Shield (Annual)',
    accountTypes: ['shop_owner'],
    employees: 5,
    devices: 10,
    months: 12,
    pricePaise: 499900,
  },
  {
    code: 'business_annual',
    name: 'Business & Manufacturing Shield (Annual)',
    accountTypes: ['business_admin'],
    employees: 25,
    devices: 50,
    months: 12,
    pricePaise: 1499900,
  },
  {
    code: 'enterprise_annual',
    name: 'Enterprise Custom Shield (Annual)',
    accountTypes: ['business_admin', 'corporate_employee'],
    employees: 100,
    devices: 250,
    months: 12,
    pricePaise: 4999900,
    invitationOnly: true,
  },
];

export const ACCOUNT_TYPE_OPTIONS: {
  value: CustomerAccountType;
  label: string;
  tamilLabel: string;
  hint: string;
}[] = [
  { value: 'individual', label: 'Individual', tamilLabel: 'தனிநபர்', hint: 'Personal phone & UPI safety' },
  { value: 'family_admin', label: 'Family Administrator', tamilLabel: 'குடும்ப நிர்வாகி', hint: 'Sponsor up to 5 family members' },
  { value: 'family_member', label: 'Family Member', tamilLabel: 'குடும்ப உறுப்பினர்', hint: 'Join via Family Admin invite' },
  { value: 'shop_owner', label: 'Shop Owner', tamilLabel: 'கடை உரிமையாளர்', hint: 'Shop / MSME / Tally protection' },
  { value: 'business_admin', label: 'Business Administrator', tamilLabel: 'வணிக நிர்வாகி', hint: 'Team & office device oversight' },
  { value: 'corporate_employee', label: 'Corporate Employee', tamilLabel: 'நிறுவன ஊழியர்', hint: 'Company-sponsored protection' },
];

export const PARTNER_TYPE_OPTIONS: {
  value: PartnerType;
  label: string;
  tamilLabel: string;
}[] = [
  { value: 'mobile_shop', label: 'Mobile Phone Shops', tamilLabel: 'மொபைல் கடைகள்' },
  { value: 'computer_service', label: 'Computer Sales/Service Centres', tamilLabel: 'கணினி விற்பனை & சேவை மையங்கள்' },
  { value: 'cctv_installer', label: 'CCTV Installers', tamilLabel: 'CCTV நிறுவியாளர்கள்' },
  { value: 'tally_erp_provider', label: 'Tally/ERP Providers', tamilLabel: 'Tally/ERP வழங்குநர்கள்' },
  { value: 'authorized_reseller', label: 'Authorized Resellers', tamilLabel: 'அங்கீகரிக்கப்பட்ட மறுவிற்பனையாளர்கள்' },
];

const COPY = {
  en: {
    badge: '100% Paid Plans · Zero Free Plans · Zero Free Trials',
    title: 'Workezzy CyberShield',
    subtitle:
      'Public cybersecurity protection for individuals, families, shops, MSMEs, and businesses. Live checkout is disabled — activation is invitation-only or via an authorized Distribution Partner.',
    checkoutNotice:
      'Live checkout is disabled. Zero free plans and zero free trials are offered. All plans are 100% paid annual subscriptions activated by invitation or an authorized partner.',
    plansHeading: '100% Paid Annual Plans',
    authHeading: 'Customer Registration & Login',
    dashboardHeading: 'Personal Cybersecurity Dashboard',
    partnerHeading: 'Distribution Partner Portal',
    scamTitle: 'Scam / QR / Link Quick Analyzer',
    sosTitle: 'Emergency SOS 1930',
    sosDesc: 'Suspected UPI fraud, digital arrest scam, or account hack? Call National Cyber Crime Helpline 1930 immediately or file at cybercrime.gov.in.',
    tamilWarningSample:
      'எச்சரிக்கை: தெரியாத நபர்களின் UPI இணைப்பு, QR குறியீடு அல்லது OTP-ஐ பகிர வேண்டாம். மோசடி எனில் உடனே 1930-க்கு அழைக்கவும்.',
    listenTamil: 'Listen Tamil Warning (தமிழ் எச்சரிக்கை)',
  },
  ta: {
    badge: '100% கட்டணத் திட்டங்கள் · இலவச திட்டங்கள் இல்லை · இலவச சோதனை இல்லை',
    title: 'Workezzy CyberShield (தமிழ்)',
    subtitle:
      'தனிநபர், குடும்பம், கடைகள், MSME மற்றும் வணிகங்களுக்கான சைபர் பாதுகாப்பு. நேரடி கட்டணம் முடக்கப்பட்டுள்ளது — அழைப்பு அல்லது அங்கீகரிக்கப்பட்ட பார்ட்னர் மூலம் மட்டுமே செயல்படுத்தப்படும்.',
    checkoutNotice:
      'நேரடி ஆன்லைன் கட்டணம் முடக்கப்பட்டுள்ளது. இலவச திட்டங்கள் மற்றும் இலவச சோதனைகள் எதுவும் இல்லை. அனைத்து திட்டங்களும் 100% கட்டண வருடாந்திர சந்தாக்கள்.',
    plansHeading: '100% கட்டண வருடாந்திர திட்டங்கள்',
    authHeading: 'வாடிக்கையாளர் பதிவு & உள்நுழைவு',
    dashboardHeading: 'தனிப்பட்ட சைபர் பாதுகாப்பு டாஷ்போர்டு',
    partnerHeading: 'விநியோக பார்ட்னர் தளம்',
    scamTitle: 'மோசடி / QR / இணைப்பு விரைவு சோதனை',
    sosTitle: 'அவசர SOS 1930',
    sosDesc: 'UPI மோசடி, டிஜிட்டல் அரெஸ்ட் அல்லது கணக்கு ஹேக் சந்தேகம் உள்ளதா? உடனே 1930 என்ற தேசிய சைபர் உதவி எண்ணிற்கு அழைக்கவும் அல்லது cybercrime.gov.in-ல் புகார் செய்யவும்.',
    tamilWarningSample:
      'எச்சரிக்கை: தெரியாத நபர்களின் UPI இணைப்பு, QR குறியீடு அல்லது OTP-ஐ பகிர வேண்டாம். மோசடி எனில் உடனே 1930-க்கு அழைக்கவும்.',
    listenTamil: 'தமிழ் எச்சரிக்கையைக் கேட்க (Play Tamil Audio)',
  },
} as const;

function formatInr(pricePaise: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(pricePaise / 100);
}

function getErrMsg(err: unknown, fallback: string): string {
  const msg = (err as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
  return typeof msg === 'string' && msg.trim() ? msg : fallback;
}

function analyzeQuickInput(raw: string): {
  risk: 'HIGH' | 'MEDIUM' | 'LOW';
  findings: string[];
  advice: string;
  tamilAdvice: string;
} {
  const text = raw.trim().toLowerCase();
  const findings: string[] = [];
  if (/upi|collect|pin|otp|kyc|refund|lottery|prize|digital\s*arrest|cbi|police|customs/.test(text)) {
    findings.push('Contains high-risk payment, KYC, OTP, or impersonation scam keywords.');
  }
  if (/http:\/\/|bit\.ly|tinyurl|t\.co|\.apk|ngrok/.test(text)) {
    findings.push('Contains unencrypted, shortened, or suspicious executable link.');
  }
  if (/qr|scan\s*to\s*receive|paytm|gpay|phonepe/.test(text)) {
    findings.push('QR/UPI receive-money lure detected: scanning a QR code sends money, never receives it.');
  }
  if (findings.length >= 2) {
    return {
      risk: 'HIGH',
      findings,
      advice: 'Do NOT click, scan, or share OTP/PIN. Block the sender and report on 1930 if money was debited.',
      tamilAdvice:
        'உயர் அபாயம்: இந்த இணைப்பு அல்லது QR குறியீட்டைத் திறக்காதீர்கள். OTP அல்லது UPI PIN பகிர வேண்டாம். பணம் இழந்தால் உடனே 1930-க்கு அழைக்கவும்.',
    };
  }
  if (findings.length === 1) {
    return {
      risk: 'MEDIUM',
      findings,
      advice: 'Verify the sender independently through official channels before taking action.',
      tamilAdvice:
        'எச்சரிக்கை: அதிகாரப்பூர்வ எண்ணில் உறுதிப்படுத்தாமல் எந்த நடவடிக்கையும் எடுக்காதீர்கள்.',
    };
  }
  return {
    risk: 'LOW',
    findings: ['No obvious scam signatures matched in quick check. Still verify unknown senders.'],
    advice: 'Stay cautious with unsolicited links, QR codes, and urgent payment requests.',
    tamilAdvice:
      'தெரியாத இணைப்புகள் மற்றும் அவசர பணக் கோரிக்கைகளில் எப்போதும் கவனமாக இருங்கள்.',
  };
}

export const CyberShieldPublic: React.FC = () => {
  const [lang, setLang] = useState<'en' | 'ta'>('en');
  const [plans, setPlans] = useState<PaidPlanItem[]>(DEFAULT_PLANS);
  const [authTab, setAuthTab] = useState<'register' | 'login'>('register');

  // Customer auth & dashboard state
  const [customerToken, setCustomerToken] = useState<string>('');
  const [dashboard, setDashboard] = useState<CustomerDashboardData | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  // Registration form
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAccountType, setRegAccountType] = useState<CustomerAccountType>('individual');
  const [regReferralCode, setRegReferralCode] = useState('');

  // Login form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Dashboard controls
  const [deviceLabel, setDeviceLabel] = useState('');
  const [deviceKind, setDeviceKind] = useState<'mobile' | 'computer'>('mobile');
  const [inviteEmail, setInviteEmail] = useState('');
  const [dashMsg, setDashMsg] = useState('');
  const [dashErr, setDashErr] = useState('');

  // Scam / QR / Link quick analyzer
  const [scanInput, setScanInput] = useState('');
  const [scanResult, setScanResult] = useState<ReturnType<typeof analyzeQuickInput> | null>(null);

  // SOS 1930
  const [sosOpen, setSosOpen] = useState(false);
  const [sosType, setSosType] = useState<'upi_fraud' | 'digital_arrest' | 'remote_access' | 'account_hack' | 'other'>('upi_fraud');
  const [sosSummary, setSosSummary] = useState('');
  const [sosAck, setSosAck] = useState('');

  // Distribution Partner state
  const [partnerName, setPartnerName] = useState('');
  const [partnerEmail, setPartnerEmail] = useState('');
  const [partnerType, setPartnerType] = useState<PartnerType>('mobile_shop');
  const [partnerRegResult, setPartnerRegResult] = useState<PartnerRegistrationResult | null>(null);
  const [partnerError, setPartnerError] = useState('');
  const [partnerBusy, setPartnerBusy] = useState(false);

  // Partner activation state
  const [actReferralCode, setActReferralCode] = useState('');
  const [actCustomerEmail, setActCustomerEmail] = useState('');
  const [actPlanCode, setActPlanCode] = useState('personal_annual');
  const [actIsRenewal, setActIsRenewal] = useState(false);
  const [actResult, setActResult] = useState<PartnerActivationResult | null>(null);
  const [actError, setActError] = useState('');

  const t = COPY[lang];

  useEffect(() => {
    let active = true;
    api
      .get<{ plans?: PaidPlanItem[] }>('/cybershield/public/catalog')
      .then((res) => {
        if (active && Array.isArray(res.data?.plans) && res.data.plans.length > 0) {
          const hasEnterprise = res.data.plans.some((p) => p.code.includes('enterprise'));
          setPlans(
            hasEnterprise
              ? res.data.plans
              : [...res.data.plans, DEFAULT_PLANS[DEFAULT_PLANS.length - 1]],
          );
        }
      })
      .catch(() => {
        // Keep built-in paid-only catalog defaults when offline or unmounted
      });
    return () => {
      active = false;
    };
  }, []);

  const loadDashboard = async (token: string) => {
    try {
      const res = await api.get<CustomerDashboardData>('/cybershield/customer/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDashboard(res.data);
    } catch (err) {
      setDashErr(getErrMsg(err, 'Unable to load customer dashboard.'));
    }
  };

  const speakTamil = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ta-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError('');
    setAuthNotice('');
    try {
      const res = await api.post<{ token: string; accountType: CustomerAccountType }>('/cybershield/customer/register', {
        fullName: regFullName,
        email: regEmail,
        password: regPassword,
        accountType: regAccountType,
        ...(regReferralCode.trim() ? { partnerReferralCode: regReferralCode.trim().toUpperCase() } : {}),
      });
      setCustomerToken(res.data.token);
      setAuthNotice('Customer account registered. Paid activation is required to enable device enrollment.');
      await loadDashboard(res.data.token);
    } catch (err) {
      setAuthError(getErrMsg(err, 'Registration failed. Please check your details.'));
    } finally {
      setAuthBusy(false);
    }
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
      setCustomerToken(res.data.token);
      setAuthNotice('Signed in to your Personal Cybersecurity Dashboard.');
      await loadDashboard(res.data.token);
    } catch (err) {
      setAuthError(getErrMsg(err, 'Invalid email or password.'));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEnrolDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerToken) return;
    setDashErr('');
    setDashMsg('');
    try {
      await api.post(
        '/cybershield/customer/devices',
        { label: deviceLabel, kind: deviceKind },
        { headers: { Authorization: `Bearer ${customerToken}` } },
      );
      setDeviceLabel('');
      setDashMsg('Device enrolled successfully.');
      await loadDashboard(customerToken);
    } catch (err) {
      setDashErr(getErrMsg(err, 'Could not enrol device.'));
    }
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
      setDashMsg('Family member invitation sent.');
      await loadDashboard(customerToken);
    } catch (err) {
      setDashErr(getErrMsg(err, 'Could not invite family member.'));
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
      setDashMsg('Family invitation accepted. Your paid subscription is now active.');
      await loadDashboard(customerToken);
    } catch (err) {
      setDashErr(getErrMsg(err, 'No pending family invitation found.'));
    }
  };

  const handleQuickAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanInput.trim()) return;
    const local = analyzeQuickInput(scanInput);
    setScanResult(local);
  };

  const handleSosSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSosAck(
      `SOS logged (${sosType}). Call National Cyber Crime Helpline 1930 immediately, freeze bank/UPI via your bank app, and report at https://cybercrime.gov.in.`,
    );
    if (customerToken) {
      api
        .post(
          '/cybershield/sos',
          { incidentType: sosType, summary: sosSummary || 'Emergency SOS 1930 triggered' },
          { headers: { Authorization: `Bearer ${customerToken}` } },
        )
        .catch(() => {});
    }
  };

  const handlePartnerRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setPartnerBusy(true);
    setPartnerError('');
    try {
      const res = await api.post<PartnerRegistrationResult>('/cybershield/partners/register', {
        partnerName,
        email: partnerEmail,
        partnerType,
      });
      setPartnerRegResult(res.data);
      setActReferralCode(res.data.referralCode);
    } catch (err) {
      setPartnerError(getErrMsg(err, 'Partner registration failed.'));
    } finally {
      setPartnerBusy(false);
    }
  };

  const handlePartnerActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setPartnerBusy(true);
    setActError('');
    try {
      const res = await api.post<PartnerActivationResult>('/cybershield/partners/activate', {
        referralCode: actReferralCode,
        customerEmail: actCustomerEmail,
        planCode: actPlanCode,
        isRenewal: actIsRenewal,
      });
      setActResult(res.data);
    } catch (err) {
      setActError(getErrMsg(err, 'Activation failed. Ensure partner is approved and customer is registered.'));
    } finally {
      setPartnerBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* Hero Banner */}
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 border border-indigo-400/30 px-3.5 py-1 text-xs font-semibold text-indigo-200">
              <ShieldCheck className="h-4 w-4" />
              {t.badge}
            </span>
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'en' ? 'ta' : 'en'))}
              aria-pressed={lang === 'ta'}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 px-3.5 py-2 text-xs font-semibold text-white transition"
            >
              <Globe className="h-4 w-4" />
              {lang === 'en' ? 'தமிழ் (Tamil)' : 'English'}
            </button>
          </div>

          <div className="max-w-3xl space-y-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{t.title}</h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{t.subtitle}</p>
          </div>

          <div
            role="note"
            className="flex items-start gap-3 rounded-xl bg-amber-500/10 border border-amber-400/30 p-4 text-xs sm:text-sm text-amber-100"
          >
            <Lock className="h-5 w-5 shrink-0 text-amber-300 mt-0.5" />
            <p>{t.checkoutNotice}</p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mt-8 space-y-10">
        <CyberShieldCustomerProfiles lang={lang} onSpeakTamil={speakTamil} />
        {/* 1. 100% Paid Plans */}
        <section aria-labelledby="cybershield-plans-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="cybershield-plans-heading" className="text-xl font-bold text-slate-950">
              {t.plansHeading}
            </h2>
            <span className="text-xs font-semibold text-slate-600">
              No free plans · No free trials · Invitation-only / Partner-activated
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {plans.map((plan) => (
              <article
                key={plan.code}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <span className="inline-block rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                    {plan.invitationOnly ? 'Enterprise · Invitation-Only' : '100% Paid Plan'}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">{plan.name}</h3>
                  <p className="text-2xl font-extrabold text-slate-950">
                    {formatInr(plan.pricePaise)}
                    <span className="text-xs font-medium text-slate-500"> / {plan.months}m</span>
                  </p>
                </div>
                <ul className="text-xs text-slate-600 space-y-1 border-t border-slate-100 pt-3">
                  <li>Up to {plan.employees} {plan.employees === 1 ? 'user' : 'users/members'}</li>
                  <li>Up to {plan.devices} enrolled devices</li>
                  <li>Live checkout disabled (Invitation-only)</li>
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* 2. Customer Registration & Login + Personal Cybersecurity Dashboard */}
        <section aria-labelledby="cybershield-auth-heading" className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="cybershield-auth-heading" className="text-xl font-bold text-slate-950">
                {t.authHeading}
              </h2>
              <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setAuthTab('register')}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    authTab === 'register' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Register
                </button>
                <button
                  type="button"
                  onClick={() => setAuthTab('login')}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    authTab === 'login' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Login
                </button>
              </div>
            </div>

            {authTab === 'register' ? (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Account Type (6 Supported Types)
                  </label>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {ACCOUNT_TYPE_OPTIONS.map((opt) => (
                      <label
                        key={opt.value}
                        className={`flex items-start gap-2 rounded-xl border p-2.5 cursor-pointer text-xs transition ${
                          regAccountType === opt.value
                            ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="accountType"
                          value={opt.value}
                          checked={regAccountType === opt.value}
                          onChange={() => setRegAccountType(opt.value)}
                          className="mt-0.5"
                        />
                        <span>
                          <strong className="block">
                            {opt.label} {lang === 'ta' ? `(${opt.tamilLabel})` : ''}
                          </strong>
                          <span className="text-[11px] text-slate-500">{opt.hint}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Full Name
                    <input
                      required
                      minLength={2}
                      value={regFullName}
                      onChange={(e) => setRegFullName(e.target.value)}
                      placeholder="e.g. Karthik Sundaram"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-slate-700">
                    Email
                    <input
                      required
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Password (min 8 chars)
                    <input
                      required
                      minLength={8}
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-slate-700">
                    Partner Referral Code (Optional)
                    <input
                      value={regReferralCode}
                      onChange={(e) => setRegReferralCode(e.target.value)}
                      placeholder="e.g. MOB-AB12CD"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  <UserPlus className="h-4 w-4" />
                  Create CyberShield Account
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <label className="block text-xs font-semibold text-slate-700">
                  Email
                  <input
                    required
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>
                <label className="block text-xs font-semibold text-slate-700">
                  Password
                  <input
                    required
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  <UserCheck className="h-4 w-4" />
                  Sign In to CyberShield
                </button>
              </form>
            )}

            {authError && (
              <p role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800">
                {authError}
              </p>
            )}
            {authNotice && (
              <p role="status" className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900">
                {authNotice}
              </p>
            )}
          </div>

          {/* 3. Personal Cybersecurity Dashboard + Quick Analyzer + Tamil Voice + SOS 1930 */}
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-slate-950">{t.dashboardHeading}</h2>
              <button
                type="button"
                onClick={() => setSosOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 px-3.5 py-2 text-xs font-bold text-white shadow-sm"
              >
                <PhoneCall className="h-4 w-4" />
                {t.sosTitle}
              </button>
            </div>

            {sosOpen && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 space-y-3">
                <div className="flex items-start gap-2 text-xs text-red-900">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                  <p>{t.sosDesc}</p>
                </div>
                <form onSubmit={handleSosSubmit} className="space-y-2">
                  <select
                    value={sosType}
                    onChange={(e) => setSosType(e.target.value as typeof sosType)}
                    className="w-full rounded-lg border border-red-200 bg-white px-3 py-2 text-xs"
                  >
                    <option value="upi_fraud">UPI / Payment Fraud</option>
                    <option value="digital_arrest">Digital Arrest / Impersonation</option>
                    <option value="remote_access">Remote Access / Screen Share Scam</option>
                    <option value="account_hack">Account / SIM / WhatsApp Hack</option>
                    <option value="other">Other Cyber Emergency</option>
                  </select>
                  <input
                    value={sosSummary}
                    onChange={(e) => setSosSummary(e.target.value)}
                    placeholder="Brief note (avoid passwords or PINs)"
                    className="w-full rounded-lg border border-red-200 bg-white px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Log Emergency SOS 1930
                  </button>
                </form>
                {sosAck && <p className="text-xs font-semibold text-red-950">{sosAck}</p>}
              </div>
            )}

            {/* Authenticated Customer Dashboard Summary */}
            {dashboard ? (
              <div className="space-y-4 rounded-xl bg-slate-50 border border-slate-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{dashboard.fullName}</p>
                    <p className="text-xs text-slate-600">
                      {dashboard.email} · {dashboard.accountType}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      dashboard.subscriptionStatus === 'active'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {dashboard.subscriptionStatus === 'active'
                      ? `Active (${dashboard.planCode})`
                      : 'Inactive — Paid Activation Required'}
                  </span>
                </div>

                {/* Enrolled Devices */}
                <div className="space-y-2 border-t border-slate-200 pt-3">
                  <p className="text-xs font-bold text-slate-800">
                    Enrolled Devices ({dashboard.devices.length} / {dashboard.deviceLimit})
                  </p>
                  {dashboard.devices.length > 0 && (
                    <ul className="space-y-1 text-xs text-slate-700">
                      {dashboard.devices.map((d) => (
                        <li key={d.id} className="flex items-center gap-2">
                          {d.kind === 'mobile' ? <Smartphone className="h-3.5 w-3.5" /> : <Laptop className="h-3.5 w-3.5" />}
                          <span>{d.label}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <form onSubmit={handleEnrolDevice} className="flex flex-wrap gap-2">
                    <input
                      required
                      value={deviceLabel}
                      onChange={(e) => setDeviceLabel(e.target.value)}
                      placeholder="Device name (e.g. Shop Phone)"
                      className="flex-1 min-w-[160px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <select
                      value={deviceKind}
                      onChange={(e) => setDeviceKind(e.target.value as 'mobile' | 'computer')}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value="mobile">Mobile</option>
                      <option value="computer">Computer</option>
                    </select>
                    <button
                      type="submit"
                      className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Enrol Device
                    </button>
                  </form>
                </div>

                {/* Family Controls */}
                {dashboard.accountType === 'family_admin' && (
                  <form onSubmit={handleFamilyInvite} className="space-y-2 border-t border-slate-200 pt-3">
                    <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" />
                      Family Members ({dashboard.familyMembersCount})
                    </p>
                    <div className="flex gap-2">
                      <input
                        required
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="Family member email"
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Invite Member
                      </button>
                    </div>
                  </form>
                )}

                {dashboard.accountType === 'family_member' && dashboard.subscriptionStatus !== 'active' && (
                  <div className="border-t border-slate-200 pt-3">
                    <button
                      type="button"
                      onClick={handleAcceptFamilyInvite}
                      className="rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Accept Family Invitation
                    </button>
                  </div>
                )}

                {dashMsg && <p className="text-xs font-semibold text-emerald-700">{dashMsg}</p>}
                {dashErr && <p className="text-xs font-semibold text-red-700">{dashErr}</p>}
              </div>
            ) : (
              <p className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600">
                Sign in or register on the left to view your subscription status, enrolled devices, and family invite controls.
              </p>
            )}

            {/* Scam / QR / Link Quick Analyzer */}
            <div className="rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <QrCode className="h-4 w-4 text-indigo-700" />
                  {t.scamTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => speakTamil(scanResult?.tamilAdvice || t.tamilWarningSample)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  {t.listenTamil}
                </button>
              </div>
              <form onSubmit={handleQuickAnalyze} className="space-y-2">
                <textarea
                  rows={2}
                  value={scanInput}
                  onChange={(e) => setScanInput(e.target.value)}
                  placeholder="Paste suspicious SMS, UPI collect request, QR text, or URL..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Analyze Signal
                </button>
              </form>
              {scanResult && (
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1.5 text-xs">
                  <p className="font-bold text-slate-900">Risk Level: {scanResult.risk}</p>
                  {scanResult.findings.map((f, idx) => (
                    <p key={idx} className="text-slate-700">{f}</p>
                  ))}
                  <p className="text-slate-800 font-medium">{scanResult.advice}</p>
                  <p className="text-amber-950 bg-amber-50 border border-amber-200 rounded-md p-2 font-medium">
                    {scanResult.tamilAdvice}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 4. Distribution Partner Tab / Section */}
        <section aria-labelledby="cybershield-partner-heading" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="cybershield-partner-heading" className="text-xl font-bold text-slate-950 flex items-center gap-2">
                <Store className="h-5 w-5 text-indigo-700" />
                {t.partnerHeading}
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Authorized distribution partners earn activation &amp; renewal commissions. Zero private customer data is ever exposed to partners.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PARTNER_TYPE_OPTIONS.map((pt) => (
                <span
                  key={pt.value}
                  className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                >
                  {pt.label}
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Partner Registration */}
            <form onSubmit={handlePartnerRegister} className="space-y-3 rounded-xl border border-slate-200 p-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="h-4 w-4 text-indigo-700" />
                Partner Registration
              </h3>
              <label className="block text-xs font-semibold text-slate-700">
                Shop / Business Name
                <input
                  required
                  value={partnerName}
                  onChange={(e) => setPartnerName(e.target.value)}
                  placeholder="e.g. Sri Murugan Mobiles"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block text-xs font-semibold text-slate-700">
                Partner Email
                <input
                  required
                  type="email"
                  value={partnerEmail}
                  onChange={(e) => setPartnerEmail(e.target.value)}
                  placeholder="partner@shop.in"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block text-xs font-semibold text-slate-700">
                Partner Category
                <select
                  value={partnerType}
                  onChange={(e) => setPartnerType(e.target.value as PartnerType)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {PARTNER_TYPE_OPTIONS.map((pt) => (
                    <option key={pt.value} value={pt.value}>
                      {pt.label} {lang === 'ta' ? `(${pt.tamilLabel})` : ''}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="submit"
                disabled={partnerBusy}
                className="rounded-xl bg-indigo-700 hover:bg-indigo-800 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                Register Distribution Partner
              </button>
              {partnerError && <p className="text-xs text-red-700">{partnerError}</p>}
              {partnerRegResult && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-950 space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                    Referral Code: {partnerRegResult.referralCode}
                  </p>
                  <p>
                    Status: {partnerRegResult.approved ? 'Approved' : 'Pending Admin Approval'}
                  </p>
                </div>
              )}
            </form>

            {/* Partner Customer Activation */}
            <form onSubmit={handlePartnerActivate} className="space-y-3 rounded-xl border border-slate-200 p-4">
              <h3 className="text-sm font-bold text-slate-900">
                Activate Customer Paid Subscription
              </h3>
              <label className="block text-xs font-semibold text-slate-700">
                Partner Referral Code
                <input
                  required
                  value={actReferralCode}
                  onChange={(e) => setActReferralCode(e.target.value)}
                  placeholder="e.g. MOB-AB12CD"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase"
                />
              </label>
              <label className="block text-xs font-semibold text-slate-700">
                Registered Customer Email
                <input
                  required
                  type="email"
                  value={actCustomerEmail}
                  onChange={(e) => setActCustomerEmail(e.target.value)}
                  placeholder="customer@example.com"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Paid Plan
                  <select
                    value={actPlanCode}
                    onChange={(e) => setActPlanCode(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {plans
                      .filter((p) => !p.invitationOnly)
                      .map((p) => (
                        <option key={p.code} value={p.code}>
                          {p.name}
                        </option>
                      ))}
                  </select>
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 pt-5">
                  <input
                    type="checkbox"
                    checked={actIsRenewal}
                    onChange={(e) => setActIsRenewal(e.target.checked)}
                  />
                  Annual Renewal
                </label>
              </div>
              <button
                type="submit"
                disabled={partnerBusy}
                className="rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                Activate Paid Subscription
              </button>
              {actError && <p className="text-xs text-red-700">{actError}</p>}
              {actResult && (
                <div className="rounded-lg bg-indigo-50 border border-indigo-200 p-3 text-xs text-indigo-950 space-y-1">
                  <p className="font-bold">Activation Confirmed ({actResult.planCode})</p>
                  <p>Commission Earned: {formatInr(actResult.commissionPaise)}</p>
                  <p>Total Activations: {actResult.totalActivations}</p>
                  <p>Total Commission: {formatInr(actResult.totalCommissionPaise)}</p>
                </div>
              )}
            </form>
          </div>
        </section>
      </div>
    </div>
  );
};

export default CyberShieldPublic;
