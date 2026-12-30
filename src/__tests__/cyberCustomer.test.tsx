import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import {
  CyberShieldPublic,
  DEFAULT_PLANS,
  PROTECT_CATEGORIES,
  planCodeForPeriod,
} from '../pages/CyberShieldPublic';
import {
  CyberShieldDashboardPage,
  CyberPaymentAction,
} from '../pages/cybershield/CyberShieldDashboardPage';
import { CYBER_I18N } from '../data/cyberShieldI18n';
import { CyberCustomerProtectionTools } from '../components/cybershield/CyberCustomerProtectionTools';

vi.mock('../api/client', () => ({
  default: {
    get: vi.fn(async () => ({ data: {} })),
    post: vi.fn(async () => ({ data: {} })),
    put: vi.fn(async () => ({ data: {} })),
    delete: vi.fn(async () => ({ data: {} })),
  },
  warmupBackend: vi.fn(),
}));

describe('CyberShieldPublic (/cybershield)', () => {
  it('renders the clean public Cyber THaD landing page with 4 protection cards and no dumped plans or dashboards', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/cybershield']}>
        <CyberShieldPublic />
      </MemoryRouter>,
    );

    expect(html).toContain('Cyber THaD');
    expect(html).toContain('Protect what matters.');
    expect(html).toContain('Your money. Your family. Your business.');
    expect(html).toContain('What do you want to protect?');
    expect(html).toContain('English');
    expect(html).toContain('हिन्दी (Hindi)');
    expect(html).toContain('தமிழ் (Tamil)');
    expect(html).toContain('മലയാളം (Malayalam)');
    expect(html).toContain('తెలుగు (Telugu)');
    expect(html).toContain('ಕನ್ನಡ (Kannada)');

    expect(PROTECT_CATEGORIES).toHaveLength(4);
    for (const label of ['My Mobile', 'My Family', 'My Shop', 'My Business']) {
      expect(html).toContain(label);
    }

    // Must not dump all 5 plans, raw security tools, or authenticated dashboards on the initial public view
    expect(html).not.toContain('Personal Mobile &amp; Web Shield');
    expect(html).not.toContain('Enterprise Custom Shield');
    expect(html).not.toContain('Distribution Partner Portal');
    expect(html).not.toContain('Personal Cybersecurity Dashboard');
  });

  it('defines natural Tamil translations for all 4 protection categories and 5 paid plans', () => {
    expect(PROTECT_CATEGORIES.map((c) => c.taLabel)).toEqual([
      'எனது மொபைல்',
      'எனது குடும்பம்',
      'எனது கடை',
      'எனது தொழில்',
    ]);
    expect(DEFAULT_PLANS.filter(p=>p.months===12)).toHaveLength(5);
    expect(DEFAULT_PLANS.filter(p=>p.months===1)).toHaveLength(4);
    for (const plan of DEFAULT_PLANS) {
      expect(plan.tamilName.length).toBeGreaterThan(5);
    }
  });
});

describe('CyberShieldDashboardPage (/cybershield/dashboard)', () => {
  it('renders simple non-technical profile cards, Tamil warning, voice guidance, quick check, and 1930 SOS', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/cybershield/dashboard']}>
        <CyberShieldDashboardPage />
      </MemoryRouter>,
    );

    expect(html).toContain('Cyber THaD Security Dashboard');
    expect(html).toContain('My Mobile Protection');
    expect(html).toContain('My Family Protection');
    expect(html).toContain('My Shop Protection');
    expect(html).toContain('My Business Protection');
    expect(html).toContain('Enterprise Security Command Centre');
    expect(html).toContain('Warning! This may be a scam. Do not send money. Verify first.');
    expect(html).toContain('Listen to Safety Warning');
    expect(CYBER_I18N.hi.warningText).toContain('चेतावनी');
    expect(CYBER_I18N.ta.warningText).toContain('எச்சரிக்கை');
    expect(CYBER_I18N.ml.warningText).toContain('മുന്നറിയിപ്പ്');
    expect(CYBER_I18N.te.warningText).toContain('హెచ్చరిక');
    expect(CYBER_I18N.kn.warningText).toContain('ಎಚ್ಚರಿಕೆ');
    expect(html).toContain('Quick Scam, Link or QR Check');
    expect(html).toContain('Emergency Help — Call 1930');
    expect(html).toContain('Customer Account &amp; Device Enrollment');
  });
});

describe('Independent Cyber THaD monthly choice and checkout controls',()=>{
  it('preserves a selected monthly plan across the sign-in screen and allows annual selection',()=>{
    expect(planCodeForPeriod('personal_annual','monthly')).toBe('personal_monthly');
    expect(planCodeForPeriod('family_monthly','annual')).toBe('family_annual');
    const html=renderToStaticMarkup(<MemoryRouter initialEntries={['/cybershield/dashboard?plan=personal_monthly']}><CyberShieldDashboardPage/></MemoryRouter>);
    expect(html).toContain('Personal Mobile &amp; Web Shield (Monthly)');
    expect(html).toMatch(/aria-pressed="true"[^>]*>Monthly<\/button>/);
    expect(html).toMatch(/aria-pressed="false"[^>]*>Annual<\/button>/);
  });
  it('keeps Pay action visible but disabled while checkout is gated, enabling only with consent and a verified quote',()=>{
    const render=(enabled:boolean,accepted:boolean)=>renderToStaticMarkup(<CyberPaymentAction enabled={enabled} accepted={accepted} busy={false} pending={false} label={key=>key} onPay={()=>{}}/>);
    expect(render(false,true)).toContain('Pay and activate');
    expect(render(false,true)).toContain('disabled=""');
    expect(render(true,false)).toContain('disabled=""');
    expect(render(true,true)).not.toContain('disabled=""');
  });
});
describe('Standalone paid safety-check entry point',()=>{
  it('does not render paid check forms without an active verified customer term',()=>{
    const html=renderToStaticMarkup(<CyberCustomerProtectionTools token="" active={false} devices={[]} lang="en" onRefresh={()=>{}}/>);
    expect(html).toContain('An active paid Cyber THaD subscription is required.');
    expect(html).not.toContain('Run detailed assessment');
    expect(html).not.toContain('Review and save settings');
  });
  it('renders safe on-demand checks for a paid customer, not continuous device protection claims',()=>{
    const html=renderToStaticMarkup(<CyberCustomerProtectionTools token="synthetic-customer-token" active={true} devices={[{id:'synthetic-device',label:'My Windows device'}]} lang="en" onRefresh={()=>{}}/>);
    expect(html).toContain('Detailed scam, link and QR assessment');
    expect(html).toContain('Device health review');
    expect(html).toContain('My Windows device');
    expect(html).toContain('Submitted text is not stored.');
    expect(html).toContain('not continuous device monitoring or a guarantee of protection');
    expect(html).not.toContain('synthetic-customer-token');
  });
});