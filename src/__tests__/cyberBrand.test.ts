import { describe, expect, it } from 'vitest';
import { cyberDisplay } from '../data/cyberBrand';
import { translateDashboardText } from '../data/cyberDashboardText';
import { WORK_DIVISIONS, DEFAULT_PUBLISHED_PACKAGES } from '../data/workezzyCatalog';

describe('Cyber THaD display brand', () => {
  it('normalizes legacy backend copy and uses the exact new display brand', () => {
    expect(cyberDisplay('CyberShield AI')).toBe('Cyber THaD');
    expect(cyberDisplay('Workezzy CYBERSHIELD')).toBe('Workezzy Cyber THaD');
    expect(translateDashboardText('en', 'An active paid CyberShield subscription is required.')).toBe('An active paid Cyber THaD subscription is required.');
    for (const lang of ['hi', 'ta', 'ml', 'te', 'kn'] as const) {
      const translated = translateDashboardText(lang, 'An active paid CyberShield subscription is required.');
      expect(translated).toContain('Cyber THaD');
      expect(translated).not.toContain('CyberShield');
    }
  });

  it('keeps old URL and internal product IDs while rendering updated catalog names', () => {
    expect(WORK_DIVISIONS.cybershield.name).toBe('Cyber THaD');
    expect(WORK_DIVISIONS.cybershield.publicPath).toBe('/cybershield');
    expect(WORK_DIVISIONS.cybershield.workspacePath).toBe('/cybershield/dashboard');
    const cyberProducts = DEFAULT_PUBLISHED_PACKAGES.flatMap(pkg => pkg.products).filter(p => p.division === 'cybershield');
    expect(cyberProducts.length).toBeGreaterThan(0);
    expect(cyberProducts.every(p => p.name.includes('Cyber THaD'))).toBe(true);
  });
});