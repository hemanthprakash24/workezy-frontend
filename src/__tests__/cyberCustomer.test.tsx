import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import {
  CyberShieldPublic,
  DEFAULT_PLANS,
  PROTECT_CATEGORIES,
} from '../pages/CyberShieldPublic';
import {
  CyberShieldDashboardPage,
  TAMIL_WARNING_TEXT,
} from '../pages/cybershield/CyberShieldDashboardPage';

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
  it('renders the clean public CyberShield landing page with 4 protection cards and no dumped plans or dashboards', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/cybershield']}>
        <CyberShieldPublic />
      </MemoryRouter>,
    );

    expect(html).toContain('CyberShield');
    expect(html).toContain('Protect what matters.');
    expect(html).toContain('Your money. Your family. Your business.');
    expect(html).toContain('What do you want to protect?');
    expect(html).toContain('தமிழ்');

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
    expect(DEFAULT_PLANS).toHaveLength(5);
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

    expect(html).toContain('CyberShield Protection Dashboard');
    expect(html).toContain('My Mobile Protection');
    expect(html).toContain('My Family Protection');
    expect(html).toContain('My Shop Protection');
    expect(html).toContain('My Business Protection');
    expect(html).toContain('Enterprise Security Command Centre');
    expect(html).toContain(TAMIL_WARNING_TEXT);
    expect(html).toContain('Play Tamil Warning Voice');
    expect(html).toContain('Quick Scam, Link or QR Check');
    expect(html).toContain('Emergency Help — Call 1930');
    expect(html).toContain('Customer Account &amp; Device Enrollment');
  });
});
