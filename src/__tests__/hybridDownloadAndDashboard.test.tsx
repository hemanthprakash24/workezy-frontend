import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { DownloadsPage } from '../pages/DownloadsPage';
import { CyberShieldDashboardPage } from '../pages/cybershield/CyberShieldDashboardPage';
import CyberShieldAdmin from '../pages/admin/CyberShieldAdmin';

vi.mock('../api/client', () => ({
  default: {
    get: vi.fn(async () => ({ data: {} })),
    post: vi.fn(async () => ({ data: {} })),
    put: vi.fn(async () => ({ data: {} })),
    delete: vi.fn(async () => ({ data: {} })),
  },
  warmupBackend: vi.fn(),
}));

vi.mock('../api/cyberCustomerApi', () => ({
  default: {
    get: vi.fn(async () => ({ data: {} })),
    post: vi.fn(async () => ({ data: {} })),
    put: vi.fn(async () => ({ data: {} })),
    delete: vi.fn(async () => ({ data: {} })),
  },
}));

describe('Hybrid Downloads, Dashboard & Super Admin Update Centre', () => {
  it('renders simplified commercial cards, Install buttons, one-click Smart Protection, and Upcoming Protection Upgrades without jargon on DownloadsPage', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/downloads']}>
        <DownloadsPage />
      </MemoryRouter>,
    );

    expect(html).toContain('Cyber THaD Security');
    expect(html).toContain('AI Boardroom');
    expect(html).toContain('HireSmart');
    expect(html).toContain('Install Cyber THaD');
    expect(html).toContain('Install AI Boardroom');
    expect(html).toContain('Install HireSmart');
    expect(html).toContain('Set daily check preferences');
    expect(html).not.toContain('Activate Smart Protection');
    expect(html).toContain('Upcoming Protection Upgrades');
    expect(html).not.toContain('PWA');
    expect(html).not.toContain('hybrid architecture');
    expect(html).not.toContain('unsigned installers');
    expect(html).not.toContain('Super Admin');
    expect(html).not.toMatch(/href="[^"]+\.(exe|apk)"/);
  });

  it('renders one-click Activate Smart Protection, collapsed Advanced Help, Repair Centre, and Daily Report on CyberShieldDashboardPage', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/cybershield/dashboard']}>
        <CyberShieldDashboardPage />
      </MemoryRouter>,
    );

    expect(html).toContain('Cyber THaD Smart Protection');
    expect(html).toContain('Activate Smart Protection');
    expect(html).toContain('Advanced Settings &amp; Optional Antivirus Help');
    expect(html).toContain('Smart Security Repair Centre');
    expect(html).toContain('Daily Customer Security Report');
    expect(html).toContain('Unverified — Local/Customer-Confirmed Only');
    expect(html).not.toContain('Task Scheduler');
    expect(html).not.toContain('MpCmdRun.exe');
  });

  it('renders Hybrid Update Centre controls in Super Admin CyberShieldAdmin', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/admin/cybershield']}>
        <CyberShieldAdmin />
      </MemoryRouter>,
    );

    expect(html).toContain('Hybrid Update Centre');
    expect(html).toContain('Approve Native Windows App');
    expect(html).toContain('Approve Native Android App');
    expect(html).toContain('Approve Microsoft Edge Extension');
    expect(html).toContain('Approve Mozilla Firefox Extension');
    expect(html).toContain('Approve Google Chrome Extension');
    expect(html).toContain('Notify Eligible Customers of Native Upgrade');
  });

  it('wires all required hybrid API endpoints across DownloadsPage, CyberShieldDashboardPage, and CyberShieldAdmin', () => {
    const downloadsSrc = readFileSync('src/pages/DownloadsPage.tsx', 'utf8');
    expect(downloadsSrc).toContain('/cybershield/public/release-status');
    expect(downloadsSrc).toContain('nativeWindowsApproved');
    expect(downloadsSrc).toContain('nativeAndroidApproved');
    expect(downloadsSrc).toContain('browserEdgeApproved');
    expect(downloadsSrc).toContain('browserFirefoxApproved');
    expect(downloadsSrc).toContain('browserChromeApproved');

    const dashboardSrc = readFileSync('src/pages/cybershield/CyberShieldDashboardPage.tsx', 'utf8');
    expect(dashboardSrc).toContain('/cybershield/customer/hybrid/sync');
    expect(dashboardSrc).toContain('/cybershield/customer/hybrid/config');
    expect(dashboardSrc).toContain('/cybershield/customer/hybrid/defender-confirmation');
    expect(dashboardSrc).toContain('/cybershield/customer/hybrid/repair-centre');
    expect(dashboardSrc).toContain('/cybershield/customer/hybrid/daily-report');
    expect(dashboardSrc).toContain('/cybershield/public/release-status');
    expect(dashboardSrc).toContain('/cybershield/customer/hybrid/repair-centre/${encodeURIComponent(issueId)}/resolve');

    const adminSrc = readFileSync('src/pages/admin/CyberShieldAdmin.tsx', 'utf8');
    expect(adminSrc).toContain('/cybershield/admin/release-config');
    expect(adminSrc).toContain('/cybershield/admin/release-config/notify-upgrade');
  });
});
