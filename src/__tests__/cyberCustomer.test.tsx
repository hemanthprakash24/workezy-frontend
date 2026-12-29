import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import {
  ACCOUNT_TYPE_OPTIONS,
  CyberShieldPublic,
  PARTNER_TYPE_OPTIONS,
} from '../pages/CyberShieldPublic';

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
  it('renders all 6 customer account types without requiring agency or candidate login', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/cybershield']}>
        <CyberShieldPublic />
      </MemoryRouter>,
    );

    expect(ACCOUNT_TYPE_OPTIONS).toHaveLength(6);
    for (const label of [
      'Individual',
      'Family Administrator',
      'Family Member',
      'Shop Owner',
      'Business Administrator',
      'Corporate Employee',
    ]) {
      expect(html).toContain(label);
    }
  });

  it('shows 100% paid-only messaging with zero free plans or trials and invitation-only checkout notice', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/cybershield']}>
        <CyberShieldPublic />
      </MemoryRouter>,
    );

    expect(html).toContain('100% Paid Plans');
    expect(html).toContain('Zero Free Plans');
    expect(html).toContain('Zero Free Trials');
    expect(html).toContain('Live checkout is disabled');
    expect(html).toContain('Personal Mobile &amp; Web Shield');
    expect(html).toContain('Family Shield');
    expect(html).toContain('Shop / MSME / Tally Shield');
    expect(html).toContain('Business &amp; Manufacturing Shield');
    expect(html).toContain('Enterprise Custom Shield');
    expect(html).not.toMatch(/start free trial|free plan available|subscribe now/i);
  });

  it('renders all 5 distribution partner types and zero-private-data boundary', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/cybershield']}>
        <CyberShieldPublic />
      </MemoryRouter>,
    );

    expect(PARTNER_TYPE_OPTIONS).toHaveLength(5);
    for (const partnerLabel of [
      'Mobile Phone Shops',
      'Computer Sales/Service Centres',
      'CCTV Installers',
      'Tally/ERP Providers',
      'Authorized Resellers',
    ]) {
      expect(html).toContain(partnerLabel);
    }
    expect(html).toContain('Zero private customer data');
  });

  it('renders English / Tamil toggle, Tamil warning button, quick analyzer, and Emergency SOS 1930', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/cybershield']}>
        <CyberShieldPublic />
      </MemoryRouter>,
    );

    expect(html).toContain('தமிழ் (Tamil)');
    expect(html).toContain('Listen Tamil Warning');
    expect(html).toContain('Scam / QR / Link Quick Analyzer');
    expect(html).toContain('Emergency SOS 1930');
  });
});
