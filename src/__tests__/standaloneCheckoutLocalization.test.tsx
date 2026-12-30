import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { DASHBOARD_TEXT, translateDashboardText } from '../data/cyberDashboardText';
import { CyberShieldDashboardPage } from '../pages/cybershield/CyberShieldDashboardPage';
import { AiChiefsPublic } from '../pages/AiChiefsPublic';
import { PackagesPublic } from '../pages/PackagesPublic';
import type { CyberLang } from '../data/cyberShieldI18n';
const state = vi.hoisted(() => ({ lang: 'en' as CyberLang }));
vi.mock('../data/cyberShieldI18n', async (original) => ({
  ...await original<typeof import('../data/cyberShieldI18n')>(),
  getSavedCyberLang: () => state.lang,
}));
vi.mock('../api/client', () => ({ default: { get: vi.fn(), post: vi.fn() }, warmupBackend: vi.fn() }));
function dashboard(path = '/cybershield/dashboard') {
  return renderToStaticMarkup(<MemoryRouter initialEntries={[path]}><CyberShieldDashboardPage /></MemoryRouter>);
}
afterEach(() => { state.lang = 'en'; });
describe('Standalone purchase safety and language coverage', () => {
  for (const lang of ['hi','ta','ml','te','kn'] as const) {
    it('localizes dashboard action, input and account labels in ' + lang, () => {
      state.lang = lang;
      const html = dashboard();
      for (const key of ['Check a Call','Safety Warning','Check Now','Email Address','Password','Sign In','Individual']) {
        const translated = translateDashboardText(lang,key);
        expect(translated).not.toBe(key);
        expect(html).toContain(translated);
        expect(html).not.toContain('>' + key + '<');
      }
    });
  }
  it('defines every translation row for six supported languages', () => {
    for (const value of Object.values(DASHBOARD_TEXT)) {
      expect(Object.values(value)).toHaveLength(6);
      for (const text of Object.values(value)) expect(text.trim().length).toBeGreaterThan(0);
    }
  });
  it('preserves the selected Cyber THaD plan and offers account registration without payment', () => {
    const html = dashboard('/cybershield/dashboard?plan=personal_annual');
    expect(html).toContain('Selected plan');
    expect(html).toContain('Personal Mobile &amp; Web Shield');
    expect(html).toContain('Create Account');
    expect(html).toContain('Registration and sign-in do not require payment.');
  });
  it('does not advertise a wallet top-up as an AI Chiefs purchase', () => {
    const html = renderToStaticMarkup(<MemoryRouter><AiChiefsPublic/></MemoryRouter>);
    expect(html).toContain('Review');
    expect(html).not.toContain('Pay ₹');
    expect(html).not.toContain('Pay &amp; Activate');
    const bundles = renderToStaticMarkup(<MemoryRouter><PackagesPublic/></MemoryRouter>);
    expect(bundles).toContain('Loading approved packages');
    expect(bundles).not.toContain('Pay ₹');
  });
});
