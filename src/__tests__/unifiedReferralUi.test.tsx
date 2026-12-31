import { describe, expect, it, beforeEach } from 'vitest';
import {
  captureReferralFromUrl,
  clearStoredReferralCode,
  getStoredReferralCode,
  saveReferralCode,
} from '../utils/referralAttribution';
import { generateQrMatrix, generateQrSvg } from '../utils/qrCode';
import { metadata } from '../seo-data.mjs';
import pages from '../seo-pages.json';

describe('Unified Referral Frontend Utilities & SEO', () => {
  beforeEach(() => {
    const store: Record<string, string> = {};
    (globalThis as any).window = {
      sessionStorage: {
        getItem: (k: string) => store[k] || null,
        setItem: (k: string, v: string) => { store[k] = v; },
        removeItem: (k: string) => { delete store[k]; },
      },
      localStorage: {
        getItem: (k: string) => store[k] || null,
        setItem: (k: string, v: string) => { store[k] = v; },
        removeItem: (k: string) => { delete store[k]; },
      },
    };
  });

  it('captures ?ref= from URL, normalizes it, and preserves it across navigation/auth', () => {
    expect(captureReferralFromUrl('?ref=ravi_tn01', '/cybershield')).toBe('RAVI_TN01');
    expect(getStoredReferralCode()).toBe('RAVI_TN01');
    saveReferralCode('balaji_shp');
    expect(getStoredReferralCode()).toBe('BALAJI_SHP');
    clearStoredReferralCode();
    expect(getStoredReferralCode()).toBe('');
  });

  it('generates valid QR matrix and SVG for product referral URLs', () => {
    const url = 'https://www.workezzy.co.in/cybershield?ref=RAVI_TN01';
    const matrix = generateQrMatrix(url);
    expect(matrix.length).toBeGreaterThanOrEqual(21);
    expect(matrix.length).toBe(matrix[0].length);
    const svg = generateQrSvg(url);
    expect(svg).toContain('<svg');
    expect(svg).toContain('<rect');
  });

  it('sets noindex on authenticated/admin routes while preserving public SEO pages', () => {
    const partnerPage = pages.find((p: any) => p.path === '/partners');
    const adminPage = pages.find((p: any) => p.path === '/admin/partners');
    const dashboardPage = pages.find((p: any) => p.path === '/cybershield/dashboard');
    const homePage = pages.find((p: any) => p.path === '/');
    expect(metadata(adminPage).names.robots).toBe('noindex, nofollow');
    expect(metadata(dashboardPage).names.robots).toBe('noindex, nofollow');
    expect(metadata(partnerPage).names.robots).toContain('index, follow');
    expect(metadata(homePage).names.robots).toContain('index, follow');
  });
});
