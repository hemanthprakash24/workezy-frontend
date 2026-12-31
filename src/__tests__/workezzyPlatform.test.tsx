import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { LandingPage } from '../pages/LandingPage';
import { AiChiefsPublic } from '../pages/AiChiefsPublic';
import { PackagesPublic } from '../pages/PackagesPublic';
import { MyProductsPage } from '../pages/MyProductsPage';
import { PackageBuilderPage } from '../pages/admin/PackageBuilderPage';
import {
  PACKAGE_CATEGORIES,
  DEFAULT_PUBLISHED_PACKAGES,
  syncPricingFromDiscounted,
  syncPricingFromPercent,
  syncPricingFromRegular,
} from '../data/workezzyCatalog';

vi.mock('../api/client', () => ({
  default: {
    get: vi.fn(async () => ({ data: {} })),
    post: vi.fn(async () => ({ data: {} })),
    put: vi.fn(async () => ({ data: {} })),
    delete: vi.fn(async () => ({ data: {} })),
  },
  warmupBackend: vi.fn(),
}));

describe('Workezzy Three-Division Platform Architecture', () => {
  it('renders the corporate homepage with split hero, 3 featured product cards, showcases, packages CTA, and no job search bar', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/']}>
        <LandingPage />
      </MemoryRouter>,
    );

    expect(html).toContain('INTELLIGENT TECHNOLOGY FOR A BETTER TOMORROW');
    expect(html).toContain('Run. Grow. Protect.');
    expect(html).toContain('Explore Products');
    expect(html).toContain('Discover Workezzy');

    // No duplicate quick-nav strip or recruitment search bar on common Workezzy hero
    expect(html).not.toContain('Workezzy homepage links');
    expect(html).not.toContain('aria-label="Job role"');
    expect(html).not.toContain('Hiring Intelligence OS');

    // Three clean product cards & showcase sections
    expect(html).toContain('Cyber THaD');
    expect(html).toContain('Protect what matters.');
    expect(html).toContain('href="/cybershield"');

    expect(html).toContain('AI Boardroom');
    expect(html).toContain('Your intelligent business leadership team.');
    expect(html).toContain('href="/ai-chiefs"');

    expect(html).toContain('HireSmart');
    expect(html).toContain('The intelligence behind every hire.');
    expect(html).toContain('href="/hiring"');
    expect(html).toContain('href="/hiresmart"');

    // Featured cards show product benefits before the company introduction.
    for (const label of ['Digital safety', 'AI business leadership', 'Jobs &amp; HireSmart ATS', 'Explore Cyber THaD', 'Explore AI Boardroom', 'Explore Hiring']) {
      expect(html).toContain(label);
      expect(html.indexOf(label)).toBeLessThan(html.indexOf('Technology that makes life and business simpler.'));
    }

    // About, Packages, Partners, Final CTA & discreet job seeker links
    expect(html).toContain('Technology that makes life and business simpler.');
    expect(html).toContain('More products. Better savings.');
    expect(html).toContain('Explore Workezzy Packages');
    expect(html).toContain('href="/packages"');
    expect(html).toContain('Grow with Workezzy.');
    expect(html).toContain('A smarter way to live, work and grow.');
    expect(html).toContain('Find Jobs');
    expect(html).toContain('href="/jobs"');
    expect(html).toContain('Candidate Login');
    expect(html).toContain('href="/candidate/login"');
  });

  it('renders /ai-chiefs with available and planned AI Boardroom, independent pricing, and workspace links', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/ai-chiefs']}>
        <AiChiefsPublic />
      </MemoryRouter>,
    );

    expect(html).toContain('AI CEO');
    expect(html).toContain('AI Chief Sales Officer');
    expect(html).toContain('Available');
    expect(html).toContain('Planned Future AI Boardroom Roles');
    expect(html).toContain('AI Finance Officer');
    expect(html).toContain('AI Operations Officer');
    expect(html).toContain('Independent Pricing');
    expect(html).toContain('Open AI CEO Workspace');
    expect(html).toContain('href="/agency/ai-ceo"');
  });

  it('renders /packages with all 7 category filters, regular vs discounted price, savings, billing period, and comparison', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/packages']}>
        <PackagesPublic initialPackages={DEFAULT_PUBLISHED_PACKAGES} />
      </MemoryRouter>,
    );

    for (const category of PACKAGE_CATEGORIES) {
      expect(html).toContain(category);
    }

    expect(html).toContain('Package Comparison');
    expect(html).toContain('Regular Price');
    expect(html).toContain('Discounted Price');
    expect(html).toContain('Billing Period');
    expect(html).toContain('Save ');
    expect(html).toContain('Annual');
  });

  it('renders /my-products as a neutral switcher showing only purchased divisions without HireSmartSidebar', () => {
    const cyberOnlyHtml = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/my-products']}>
        <MyProductsPage purchasedDivisions={['cybershield']} />
      </MemoryRouter>,
    );

    expect(cyberOnlyHtml).toContain('Cyber THaD');
    expect(cyberOnlyHtml).toContain('href="/cybershield/dashboard"');
    expect(cyberOnlyHtml).not.toContain('Open AI Boardroom');
    expect(cyberOnlyHtml).not.toContain('Open HireSmart');
    expect(cyberOnlyHtml).not.toContain('HireSmartSidebar');
    expect(cyberOnlyHtml).not.toContain('Talent Search');

    const aiChiefsOnlyHtml = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/my-products']}>
        <MyProductsPage purchasedDivisions={['ai_chiefs']} />
      </MemoryRouter>,
    );

    expect(aiChiefsOnlyHtml).toContain('AI Boardroom');
    expect(aiChiefsOnlyHtml).not.toContain('Open Cyber THaD');
    expect(aiChiefsOnlyHtml).not.toContain('Open HireSmart');
  });

  it('renders /admin/packages 7-step builder with Commercial Management nav and syncs Regular/Discounted/Discount% pricing', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/admin/packages']}>
        <PackageBuilderPage />
      </MemoryRouter>,
    );

    expect(html).toContain('Commercial Management');
    expect(html).toContain('Super Admin Package Builder');
    expect(html).toContain('1. Info');
    expect(html).toContain('2. Select Products');
    expect(html).toContain('3. Configure Entitlements');
    expect(html).toContain('4. Pricing');
    expect(html).toContain('5. Availability');
    expect(html).toContain('6. Customer Preview');
    expect(html).toContain('7. Save / Publish / Archive');

    // Live pricing sync checks
    const fromPercent = syncPricingFromPercent(50000, 25);
    expect(fromPercent.discountedPriceInr).toBe(37500);
    expect(fromPercent.savingsInr).toBe(12500);

    const fromDiscounted = syncPricingFromDiscounted(50000, 40000);
    expect(fromDiscounted.discountPercent).toBe(20);
    expect(fromDiscounted.savingsInr).toBe(10000);

    const fromRegular = syncPricingFromRegular(60000, 20);
    expect(fromRegular.discountedPriceInr).toBe(48000);
    expect(fromRegular.savingsInr).toBe(12000);
  });
});
