import { cyberDisplay } from './cyberBrand';
export type DivisionId = 'cybershield' | 'ai_chiefs' | 'hiresmart';

export type PackageCategory =
  | 'Personal'
  | 'Family'
  | 'Shop'
  | 'Manufacturing'
  | 'Enterprise'
  | 'Recruitment'
  | 'AI Leadership';

export type BillingPeriod = 'Monthly' | 'Quarterly' | 'Annual';

export type PackageStatus = 'draft' | 'published' | 'archived';

export interface DivisionMeta {
  id: DivisionId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  ctaLabel: string;
  publicPath: string;
  workspacePath: string;
  accentClass: string;
}

export const WORK_DIVISIONS: Record<DivisionId, DivisionMeta> = {
  cybershield: {
    id: 'cybershield',
    name: 'Cyber THaD',
    shortName: 'Cyber THaD',
    tagline: 'Protect your money, mobile, family and business.',
    description:
      'Scam and suspicious-link guidance for individuals, families, shops and businesses. Commercial activation is closed.',
    ctaLabel: 'Explore Cyber THaD',
    publicPath: '/cybershield',
    workspacePath: '/cybershield/dashboard',
    accentClass: 'emerald',
  },
  ai_chiefs: {
    id: 'ai_chiefs',
    name: 'AI Boardroom',
    shortName: 'AI Boardroom',
    tagline: 'Your intelligent business leadership team.',
    description:
      'Dedicated AI executive agents — AI CEO and AI Chief Sales Officer available now, with AI Finance Officer and AI Operations Officer planned.',
    ctaLabel: 'Explore AI Boardroom',
    publicPath: '/ai-chiefs',
    workspacePath: '/agency/ai-ceo',
    accentClass: 'amber',
  },
  hiresmart: {
    id: 'hiresmart',
    name: 'HireSmart',
    shortName: 'HireSmart',
    tagline: 'Intelligence behind every hire.',
    description:
      'RaaS recruitment intelligence, Talent Search, Smart Application Screening, Private CV Screening, and Candidate Skill Passport.',
    ctaLabel: 'Explore HireSmart',
    publicPath: '/hiresmart',
    workspacePath: '/agency',
    accentClass: 'indigo',
  },
};

export type FeatureHighlightIcon =
  | 'target'
  | 'activity'
  | 'alert'
  | 'trending'
  | 'report'
  | 'sliders';

export interface AiChiefFeatureHighlight {
  title: string;
  detail: string;
  icon: FeatureHighlightIcon;
}

export interface AiChiefAgent {
  id: string;
  name: string;
  role: string;
  status: 'Available' | 'Planned';
  tagline: string;
  capabilities: string[];
  featureHighlights?: AiChiefFeatureHighlight[];
  monthlyPriceInr: number;
  annualPriceInr: number;
  workspacePath: string;
  workspaceLabel: string;
}

export const AI_CHIEFS_CATALOG: AiChiefAgent[] = [
  {
    id: 'ai-ceo',
    name: 'AI CEO',
    role: 'Chief Executive Intelligence',
    status: 'Available',
    tagline: 'Decompose revenue targets, run daily team check-ins, and review decision briefs.',
    capabilities: [
      'Annual & monthly revenue target decomposition',
      'Daily team check-ins & blocker escalation',
      'Outreach & pipeline approval workflows',
      'Executive KPI & promotion-readiness insights',
    ],
    featureHighlights: [
      {
        title: 'Revenue Target Decomposition',
        detail: 'Break annual and monthly revenue targets into clear team-level goals.',
        icon: 'target',
      },
      {
        title: 'Daily Team Standups',
        detail: 'Run daily check-ins to track progress and escalate blockers early.',
        icon: 'activity',
      },
      {
        title: 'Approval-Gated Decisions',
        detail: 'Review outreach, pipeline, and operational proposals with human approval.',
        icon: 'sliders',
      },
      {
        title: 'Executive KPI & Readiness',
        detail: 'Monitor goal pacing, KPIs, and promotion-readiness insights.',
        icon: 'report',
      },
    ],
    monthlyPriceInr: 4999,
    annualPriceInr: 47990,
    workspacePath: '/agency/ai-ceo',
    workspaceLabel: 'Open AI CEO Workspace',
  },
  {
    id: 'ai-cso',
    name: 'AI Chief Sales Officer',
    role: 'Revenue & Client Growth Intelligence',
    status: 'Available',
    tagline: 'Turn revenue targets into daily sales goals, track team plans, and drive follow-ups.',
    capabilities: [
      'Break revenue targets into actionable daily sales goals',
      'Monitor each salesperson’s daily plans and progress',
      'Ask about missed targets and blockers to surface bottlenecks',
      'Drive follow-ups, conversions, and structured recovery plans',
      'Deliver a daily sales report to the owner and AI CEO',
      'Recommend staffing, budget, and sales improvements for human decisions',
    ],
    featureHighlights: [
      {
        title: 'Actionable Daily Sales Goals',
        detail: 'Break revenue targets into clear daily call, outreach, and pipeline goals.',
        icon: 'target',
      },
      {
        title: 'Salesperson Plan & Progress Tracking',
        detail: 'Monitor each salesperson’s daily plans, activities, and target pacing.',
        icon: 'activity',
      },
      {
        title: 'Missed-Target & Blocker Check-ins',
        detail: 'Ask about missed targets and blockers so issues surface early.',
        icon: 'alert',
      },
      {
        title: 'Follow-ups, Conversions & Recovery',
        detail: 'Drive timely follow-ups, deal conversions, and structured recovery plans.',
        icon: 'trending',
      },
      {
        title: 'Daily Owner & AI CEO Report',
        detail: 'Deliver a concise daily sales summary to the business owner and AI CEO.',
        icon: 'report',
      },
      {
        title: 'Human-Approved Recommendations',
        detail: 'Recommend staffing, budget, and sales improvements for human decisions.',
        icon: 'sliders',
      },
    ],
    monthlyPriceInr: 3999,
    annualPriceInr: 38390,
    workspacePath: '/agency/ai-cso',
    workspaceLabel: 'Open AI CSO Workspace',
  },
  {
    id: 'ai-cfo',
    name: 'AI Finance Officer',
    role: 'Financial & Margin Intelligence',
    status: 'Planned',
    tagline: 'Cashflow forecasting, invoice aging alerts, GST readiness, and unit-economics tracking.',
    capabilities: [
      'Automated receivables & payout forecasting',
      'Departmental burn & margin guardrails',
      'Invoice & tax-compliance anomaly alerts',
    ],
    monthlyPriceInr: 3999,
    annualPriceInr: 38390,
    workspacePath: '/packages',
    workspaceLabel: 'Planned · View Packages',
  },
  {
    id: 'ai-coo',
    name: 'AI Operations Officer',
    role: 'Operations & Delivery Intelligence',
    status: 'Planned',
    tagline: 'SLA monitoring, capacity balancing, SOP adherence, and vendor execution tracking.',
    capabilities: [
      'Cross-team SLA & bottleneck detection',
      'Automated shift & workload balancing',
      'SOP compliance & escalation routing',
    ],
    monthlyPriceInr: 3999,
    annualPriceInr: 38390,
    workspacePath: '/packages',
    workspaceLabel: 'Planned · View Packages',
  },
];

export const PACKAGE_CATEGORIES: PackageCategory[] = [
  'Personal',
  'Family',
  'Shop',
  'Manufacturing',
  'Enterprise',
  'Recruitment',
  'AI Leadership',
];

export interface ProductOption {
  id: string;
  division: DivisionId;
  name: string;
  defaultEntitlement: string;
}

export const PACKAGE_PRODUCT_OPTIONS: ProductOption[] = [
  { id: 'cs-personal', division: 'cybershield', name: 'Cyber THaD Personal (2 Devices)', defaultEntitlement: '2 devices · Scam/QR guard' },
  { id: 'cs-family', division: 'cybershield', name: 'Cyber THaD Family (5 Members / 10 Devices)', defaultEntitlement: '5 members · 10 devices' },
  { id: 'cs-shop', division: 'cybershield', name: 'Cyber THaD Shop / MSME / Tally', defaultEntitlement: '5 seats · 10 devices' },
  { id: 'cs-business', division: 'cybershield', name: 'Cyber THaD Business & Manufacturing', defaultEntitlement: '25 seats · 50 devices' },
  { id: 'ac-ceo', division: 'ai_chiefs', name: 'AI CEO Executive Agent', defaultEntitlement: '1 executive workspace · Unlimited briefs' },
  { id: 'ac-cso', division: 'ai_chiefs', name: 'AI Chief Sales Officer', defaultEntitlement: '1 sales command seat · Client DNA' },
  { id: 'hs-talent', division: 'hiresmart', name: 'HireSmart Talent Search', defaultEntitlement: '50 candidate unlocks / cycle' },
  { id: 'hs-screening', division: 'hiresmart', name: 'HireSmart Smart & Private CV Screening', defaultEntitlement: '500 CV screenings / cycle' },
];

export interface WorkezzyPackage {
  id: string;
  code: string;
  name: string;
  category: PackageCategory;
  tagline: string;
  description: string;
  divisions: DivisionId[];
  products: Array<{
    productId: string;
    name: string;
    division: DivisionId;
    entitlement: string;
  }>;
  billingPeriod: BillingPeriod;
  regularPriceInr: number;
  discountedPriceInr: number;
  discountPercent: number;
  status: PackageStatus;
  badge?: string;
  availabilityNote?: string;
}

export function syncPricingFromRegular(regularPriceInr: number, discountPercent: number): {
  regularPriceInr: number;
  discountedPriceInr: number;
  discountPercent: number;
  savingsInr: number;
} {
  const safeRegular = Math.max(0, Math.round(regularPriceInr || 0));
  const safePct = Math.min(100, Math.max(0, Number(discountPercent) || 0));
  const discountedPriceInr = Math.round(safeRegular * (1 - safePct / 100));
  return {
    regularPriceInr: safeRegular,
    discountedPriceInr,
    discountPercent: Math.round(safePct * 100) / 100,
    savingsInr: Math.max(0, safeRegular - discountedPriceInr),
  };
}

export function syncPricingFromDiscounted(regularPriceInr: number, discountedPriceInr: number): {
  regularPriceInr: number;
  discountedPriceInr: number;
  discountPercent: number;
  savingsInr: number;
} {
  const safeRegular = Math.max(0, Math.round(regularPriceInr || 0));
  const safeDiscounted = Math.min(safeRegular, Math.max(0, Math.round(discountedPriceInr || 0)));
  const discountPercent =
    safeRegular > 0 ? Math.round(((safeRegular - safeDiscounted) / safeRegular) * 10000) / 100 : 0;
  return {
    regularPriceInr: safeRegular,
    discountedPriceInr: safeDiscounted,
    discountPercent,
    savingsInr: Math.max(0, safeRegular - safeDiscounted),
  };
}

export function syncPricingFromPercent(regularPriceInr: number, discountPercent: number): {
  regularPriceInr: number;
  discountedPriceInr: number;
  discountPercent: number;
  savingsInr: number;
} {
  return syncPricingFromRegular(regularPriceInr, discountPercent);
}

export const DEFAULT_PUBLISHED_PACKAGES: WorkezzyPackage[] = [
  {
    id: 'pkg-personal-shield',
    code: 'personal-shield-annual',
    name: 'Personal Digital Shield',
    category: 'Personal',
    tagline: 'Essential scam, QR, and mobile protection for individuals.',
    description: 'Protects 1 individual across 2 devices with real-time scam/QR link analysis and 1930 cyber SOS guidance.',
    divisions: ['cybershield'],
    products: [
      { productId: 'cs-personal', name: 'Cyber THaD Personal (2 Devices)', division: 'cybershield', entitlement: '2 devices · Scam/QR guard' },
    ],
    billingPeriod: 'Annual',
    regularPriceInr: 1499,
    discountedPriceInr: 999,
    discountPercent: 33.36,
    status: 'published',
    badge: 'Most Popular · Personal',
  },
  {
    id: 'pkg-family-shield',
    code: 'family-shield-annual',
    name: 'Family Total Protection',
    category: 'Family',
    tagline: 'Keep parents, kids, and household devices safe from digital fraud.',
    description: 'Covers up to 5 family members and 10 devices with centralized family admin alerts and Tamil/English warnings.',
    divisions: ['cybershield'],
    products: [
      { productId: 'cs-family', name: 'Cyber THaD Family (5 Members / 10 Devices)', division: 'cybershield', entitlement: '5 members · 10 devices' },
    ],
    billingPeriod: 'Annual',
    regularPriceInr: 3499,
    discountedPriceInr: 2499,
    discountPercent: 28.58,
    status: 'published',
    badge: 'Family Value',
  },
  {
    id: 'pkg-shop-growth',
    code: 'shop-protect-grow',
    name: 'Shop & MSME Protect + AI Sales',
    category: 'Shop',
    tagline: 'Protect shop payments & Tally systems while growing sales with AI CSO.',
    description: 'Combines Cyber THaD Shop/MSME/Tally defense with AI Chief Sales Officer insights for retail and local businesses.',
    divisions: ['cybershield', 'ai_chiefs'],
    products: [
      { productId: 'cs-shop', name: 'Cyber THaD Shop / MSME / Tally', division: 'cybershield', entitlement: '5 seats · 10 devices' },
      { productId: 'ac-cso', name: 'AI Chief Sales Officer', division: 'ai_chiefs', entitlement: '1 sales command seat · Client DNA' },
    ],
    billingPeriod: 'Annual',
    regularPriceInr: 49990,
    discountedPriceInr: 36990,
    discountPercent: 26.01,
    status: 'published',
    badge: 'Bundle Savings',
  },
  {
    id: 'pkg-manufacturing-command',
    code: 'manufacturing-os-annual',
    name: 'Manufacturing Command Bundle',
    category: 'Manufacturing',
    tagline: 'Plant-floor cyber defense, AI leadership, and rapid hiring.',
    description: 'Full 3-division bundle for manufacturing units: 25-seat Cyber THaD Business, AI CEO, and HireSmart screening.',
    divisions: ['cybershield', 'ai_chiefs', 'hiresmart'],
    products: [
      { productId: 'cs-business', name: 'Cyber THaD Business & Manufacturing', division: 'cybershield', entitlement: '25 seats · 50 devices' },
      { productId: 'ac-ceo', name: 'AI CEO Executive Agent', division: 'ai_chiefs', entitlement: '1 executive workspace' },
      { productId: 'hs-screening', name: 'HireSmart Smart & Private CV Screening', division: 'hiresmart', entitlement: '500 CV screenings / cycle' },
    ],
    billingPeriod: 'Annual',
    regularPriceInr: 120000,
    discountedPriceInr: 89990,
    discountPercent: 25.01,
    status: 'published',
    badge: 'All 3 Divisions',
  },
  {
    id: 'pkg-enterprise-suite',
    code: 'enterprise-tri-division',
    name: 'Enterprise Tri-Division Suite',
    category: 'Enterprise',
    tagline: 'Run, grow, and protect your entire organization on one platform.',
    description: 'Complete enterprise bundle uniting Cyber THaD Business, AI CEO + AI CSO, and HireSmart Talent Search & Screening.',
    divisions: ['cybershield', 'ai_chiefs', 'hiresmart'],
    products: [
      { productId: 'cs-business', name: 'Cyber THaD Business & Manufacturing', division: 'cybershield', entitlement: '50+ seats · Custom policy' },
      { productId: 'ac-ceo', name: 'AI CEO Executive Agent', division: 'ai_chiefs', entitlement: 'Full executive suite' },
      { productId: 'ac-cso', name: 'AI Chief Sales Officer', division: 'ai_chiefs', entitlement: 'Revenue & Client DNA' },
      { productId: 'hs-talent', name: 'HireSmart Talent Search', division: 'hiresmart', entitlement: '200 candidate unlocks / cycle' },
    ],
    billingPeriod: 'Annual',
    regularPriceInr: 185000,
    discountedPriceInr: 139000,
    discountPercent: 24.86,
    status: 'published',
    badge: 'Enterprise Suite',
  },
  {
    id: 'pkg-recruitment-raas',
    code: 'recruitment-raas-pro',
    name: 'HireSmart RaaS Pro Pack',
    category: 'Recruitment',
    tagline: 'Talent Search + Private CV Screening for high-velocity hiring teams.',
    description: 'Dedicated recruitment intelligence bundle with project-evidence matching, feasibility analytics, and private CV isolation.',
    divisions: ['hiresmart'],
    products: [
      { productId: 'hs-talent', name: 'HireSmart Talent Search', division: 'hiresmart', entitlement: '50 candidate unlocks / cycle' },
      { productId: 'hs-screening', name: 'HireSmart Smart & Private CV Screening', division: 'hiresmart', entitlement: '500 CV screenings / cycle' },
    ],
    billingPeriod: 'Quarterly',
    regularPriceInr: 24000,
    discountedPriceInr: 17999,
    discountPercent: 25,
    status: 'published',
    badge: 'Recruiter Favorite',
  },
  {
    id: 'pkg-ai-leadership-duo',
    code: 'ai-leadership-duo',
    name: 'AI Leadership Duo (CEO + CSO)',
    category: 'AI Leadership',
    tagline: 'Pair AI CEO strategy with AI Chief Sales Officer execution.',
    description: 'Combine executive goal tracking, daily standups, and revenue forecasting with automated client sales intelligence.',
    divisions: ['ai_chiefs'],
    products: [
      { productId: 'ac-ceo', name: 'AI CEO Executive Agent', division: 'ai_chiefs', entitlement: '1 executive workspace' },
      { productId: 'ac-cso', name: 'AI Chief Sales Officer', division: 'ai_chiefs', entitlement: '1 sales command seat' },
    ],
    billingPeriod: 'Monthly',
    regularPriceInr: 8998,
    discountedPriceInr: 6999,
    discountPercent: 22.22,
    status: 'published',
    badge: 'Save ₹1,999/mo',
  },
];

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
