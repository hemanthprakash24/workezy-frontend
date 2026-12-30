import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cyberDisplay } from '../data/cyberBrand';
import {
  ArrowRight,
  Building2,
  Globe,
  ShieldCheck,
  Smartphone,
  Store,
  Users,
} from 'lucide-react';
import api from '../api/client';
import { SeoHead } from '../components/SeoHead';
import {
  CYBER_I18N,
  CYBER_LANGUAGES,
  CyberLang,
  getSavedCyberLang,
  saveCyberLang,
} from '../data/cyberShieldI18n';
import { FaqAccordion, type FaqItem } from '../components/ui/DesignSystem';

const CYBER_FAQS: FaqItem[] = [
  {
    q: 'Are there any free trials or free Cyber THaD plans?',
    a: 'No. Cyber THaD is 100% paid and activated by subscription, invitation, or an authorized partner.',
  },
  {
    q: 'Which languages does Cyber THaD support?',
    a: 'Cyber THaD supports English, Hindi, Tamil, Malayalam, Telugu, and Kannada with simple warnings and regional voice guidance.',
  },
  {
    q: 'Do I need HireSmart to use Cyber THaD?',
    a: 'No. Individuals, families, shops, and businesses can subscribe to Cyber THaD independently.',
  },
];

export type ProtectCategory = 'mobile' | 'family' | 'shop' | 'business';

export interface PaidPlanItem {
  code: string;
  name: string;
  tamilName: string;
  category: ProtectCategory;
  employees: number;
  devices: number;
  months: number;
  pricePaise: number;
  invitationOnly?: boolean;
}

export const DEFAULT_PLANS: PaidPlanItem[] = [
  {
    code: 'personal_annual',
    name: 'Personal Mobile & Web Shield (Annual)',
    tamilName: 'தனிநபர் மொபைல் & இணைய பாதுகாப்பு (வருடாந்திரம்)',
    category: 'mobile',
    employees: 1,
    devices: 2,
    months: 12,
    pricePaise: 99900,
  },
  {
    code: 'family_annual',
    name: 'Family Shield (Up to 5 Members, Annual)',
    tamilName: 'குடும்ப பாதுகாப்பு (5 உறுப்பினர்கள் வரை, வருடாந்திரம்)',
    category: 'family',
    employees: 5,
    devices: 10,
    months: 12,
    pricePaise: 249900,
  },
  {
    code: 'shop_msme_annual',
    name: 'Shop / MSME / Tally Shield (Annual)',
    tamilName: 'கடை / MSME / Tally பாதுகாப்பு (வருடாந்திரம்)',
    category: 'shop',
    employees: 5,
    devices: 10,
    months: 12,
    pricePaise: 499900,
  },
  {
    code: 'business_annual',
    name: 'Business & Manufacturing Shield (Annual)',
    tamilName: 'தொழில் & உற்பத்தி பாதுகாப்பு (வருடாந்திரம்)',
    category: 'business',
    employees: 25,
    devices: 50,
    months: 12,
    pricePaise: 1499900,
  },
  {
    code: 'enterprise_annual',
    name: 'Enterprise Custom Shield (Annual)',
    tamilName: 'நிறுவன தனிப்பயன் பாதுகாப்பு (வருடாந்திரம்)',
    category: 'business',
    employees: 100,
    devices: 250,
    months: 12,
    pricePaise: 4999900,
    invitationOnly: true,
  },
];

export const PROTECT_CATEGORIES: Array<{
  id: ProtectCategory;
  enLabel: string;
  taLabel: string;
  enHint: string;
  taHint: string;
  icon: React.ElementType;
}> = [
  {
    id: 'mobile',
    enLabel: 'My Mobile',
    taLabel: 'எனது மொபைல்',
    enHint: 'Phone, UPI & scam protection',
    taHint: 'போன், UPI & மோசடி பாதுகாப்பு',
    icon: Smartphone,
  },
  {
    id: 'family',
    enLabel: 'My Family',
    taLabel: 'எனது குடும்பம்',
    enHint: 'Protect parents & family',
    taHint: 'பெற்றோர் & குடும்பப் பாதுகாப்பு',
    icon: Users,
  },
  {
    id: 'shop',
    enLabel: 'My Shop',
    taLabel: 'எனது கடை',
    enHint: 'Billing, QR & Tally safety',
    taHint: 'பில்லிங், QR & Tally பாதுகாப்பு',
    icon: Store,
  },
  {
    id: 'business',
    enLabel: 'My Business',
    taLabel: 'எனது தொழில்',
    enHint: 'Office, factory & team devices',
    taHint: 'அலுவலகம், தொழிற்சாலை & குழு',
    icon: Building2,
  },
];

const COPY = {
  en: {
    brand: 'Cyber THaD',
    headline: 'Protect what matters.',
    subheading: 'Your money. Your family. Your business.',
    question: 'What do you want to protect?',
    availabilityNotice:
      '100% paid annual plans. Activated by invitation or an authorized partner.',
    signInLink: 'Sign in or Register',
    perYear: '/ year',
    devicesLabel: 'devices',
    membersLabel: 'members',
    invitationTag: 'Invitation Only',
    toggleLabel: 'தமிழ்',
  },
  ta: {
    brand: 'Cyber THaD',
    headline: 'முக்கியமானதைப் பாதுகாக்கவும்.',
    subheading: 'உங்கள் பணம். உங்கள் குடும்பம். உங்கள் தொழில்.',
    question: 'நீங்கள் எதைப் பாதுகாக்க விரும்புகிறீர்கள்?',
    availabilityNotice:
      '100% கட்டண வருடாந்திரத் திட்டங்கள். அழைப்பு அல்லது அங்கீகரிக்கப்பட்ட பார்ட்னர் மூலம் செயல்படுத்தப்படும்.',
    signInLink: 'உள்நுழையவும் அல்லது பதிவு செய்யவும்',
    perYear: '/ ஆண்டு',
    devicesLabel: 'சாதனங்கள்',
    membersLabel: 'உறுப்பினர்கள்',
    invitationTag: 'அழைப்பு மூலம் மட்டும்',
    toggleLabel: 'English',
  },
} as const;

function formatInr(pricePaise: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(pricePaise / 100);
}

function mapCodeToCategory(code: string): ProtectCategory {
  if (code.includes('family')) return 'family';
  if (code.includes('shop')) return 'shop';
  if (code.includes('business') || code.includes('enterprise')) return 'business';
  return 'mobile';
}

export const CyberShieldPublic: React.FC = () => {
  const [lang, setLang] = useState<CyberLang>(() => getSavedCyberLang());
  const [selectedCategory, setSelectedCategory] = useState<ProtectCategory | null>(null);
  const [plans, setPlans] = useState<PaidPlanItem[]>(DEFAULT_PLANS);

  const t = COPY[lang === 'ta' ? 'ta' : 'en'];
  const i18n = CYBER_I18N[lang];

  const handleLangChange = (next: CyberLang) => {
    setLang(next);
    saveCyberLang(next);
  };

  useEffect(() => {
    let active = true;
    api
      .get<{ plans?: Array<{ code: string; name: string; employees: number; devices: number; months: number; pricePaise: number; invitationOnly?: boolean }> }>(
        '/cybershield/public/catalog',
      )
      .then((res) => {
        if (active && Array.isArray(res.data?.plans) && res.data.plans.length > 0) {
          const mapped: PaidPlanItem[] = res.data.plans.map((p) => {
            const fallback = DEFAULT_PLANS.find((d) => d.code === p.code);
            return {
              ...p,
              name: cyberDisplay(p.name),
              category: fallback?.category ?? mapCodeToCategory(p.code),
              tamilName: fallback?.tamilName ?? cyberDisplay(p.name),
            };
          });
          setPlans(mapped);
        }
      })
      .catch(() => {
        // Keep built-in defaults
      });
    return () => {
      active = false;
    };
  }, []);

  const visiblePlans = selectedCategory
    ? plans.filter((p) => p.category === selectedCategory)
    : [];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <SeoHead
        title="Cyber THaD — Protect what matters."
        description="Your money. Your family. Your business. Choose what you want to protect with Cyber THaD."
        canonicalPath="/cybershield"
      />

      {/* Emerald / Teal Split-Screen Hero */}
      <section className="bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#0D9488] text-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="flex items-center justify-between mb-10">
            <div className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-white">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-[#D1FAE5]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>{t.brand}</span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-3 py-1.5 text-sm font-semibold text-white">
              <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
              <select
                id="cybershield-language"
                name="language"
                aria-label="Language"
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

          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#D1FAE5]">
                WORKEZZY Cyber THaD
              </span>
              <h1 className="mt-4 text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
                {i18n.headline}
              </h1>
              <p className="mt-4 text-lg sm:text-xl font-medium text-[#D1FAE5]">
                {i18n.subheading}
              </p>
              <p className="mt-3 text-sm sm:text-base text-emerald-100/90 leading-relaxed">
                Scam awareness, UPI &amp; suspicious link checks, device safety, and encrypted business backups — built for everyday users in 6 Indian languages.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="/downloads/workezzy-cybershield-android.apk"
                  download="workezzy-cybershield-android.apk"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#064E3B] hover:bg-[#D1FAE5] transition"
                >
                  Download Android App (.apk)
                </a>
                <a
                  href="/downloads/Workezzy-CyberShield-Windows.exe"
                  download="Workezzy-CyberShield-Windows.exe"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20 transition"
                >
                  Download Windows PC (.exe)
                </a>
                <Link
                  to="/downloads"
                  className="text-xs font-bold text-[#D1FAE5] underline hover:text-white"
                >
                  All Downloads
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-white/20 bg-white/10 shadow-2xl">
                <img
                  src="/images/workezzy/cybershield-showcase.jpg"
                  alt="Cyber THaD digital security across smartphone and laptop"
                  loading="eager"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Question + 4 Large Icon Cards */}
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <h2 className="text-center text-2xl sm:text-3xl font-extrabold text-slate-900">
          {i18n.question}
        </h2>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {PROTECT_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                aria-pressed={isSelected}
                className={`flex items-center gap-5 rounded-3xl border-2 p-6 text-left transition cursor-pointer ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-emerald-300 hover:shadow-xs'
                }`}
              >
                <span
                  className={`inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
                    isSelected
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  <Icon className="h-7 w-7" aria-hidden="true" />
                </span>
                <div>
                  <span className="block text-xl font-extrabold text-slate-900">
                    {i18n.categories[cat.id].label}
                  </span>
                  <span className="mt-1 block text-sm text-slate-600">
                    {i18n.categories[cat.id].hint}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Category Plans ONLY */}
        {selectedCategory && (
          <div className="mt-10 space-y-5" aria-live="polite">
            <div className="grid grid-cols-1 gap-4">
              {visiblePlans.map((plan) => (
                <article
                  key={plan.code}
                  className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                >
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      {lang === 'ta' ? plan.tamilName : plan.name}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {plan.employees} {t.membersLabel} · {plan.devices} {t.devicesLabel}
                      {plan.invitationOnly ? ` · ${t.invitationTag}` : ''}
                    </p>
                  </div>

                  <div className="sm:text-right shrink-0 flex flex-col sm:items-end gap-2">
                    <div>
                      <span className="text-2xl font-extrabold text-slate-900">
                        {formatInr(plan.pricePaise)}
                      </span>
                      <span className="ml-1 text-sm font-medium text-slate-500">
                        {t.perYear}
                      </span>
                    </div>
                    <Link
                      to={`/cybershield/dashboard?plan=${encodeURIComponent(plan.code)}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#064E3B] px-4 py-2 text-xs font-bold text-white hover:bg-[#053E2F] transition"
                    >
                      {i18n.signInCta} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-100 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <p className="text-sm text-slate-700">{i18n.plansNotice}</p>
              <Link
                to="/cybershield/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition shrink-0"
              >
                {i18n.signInCta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Cyber THaD FAQ & Support */}
      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 space-y-6">
        <h2 className="text-2xl font-extrabold text-slate-900 text-center">Cyber THaD FAQ</h2>
        <FaqAccordion items={CYBER_FAQS} />
        <div className="text-center text-xs text-slate-500">
          Need help activating your device or business shield?{' '}
          <Link to="/contact" className="font-bold text-[#064E3B] hover:underline">
            Contact Support
          </Link>
        </div>
      </section>
    </div>
  );
};

export default CyberShieldPublic;
