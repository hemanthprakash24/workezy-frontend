import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { approvedNativeStoreUrl, DownloadsPage } from '../pages/DownloadsPage';

describe('trusted native distribution', () => {
  it('does not offer unsigned executable downloads and exposes independent web workspaces', () => {
    const html = renderToStaticMarkup(<MemoryRouter><DownloadsPage /></MemoryRouter>);
    expect(html).not.toMatch(/href="[^"]+\.(exe|apk)"/);
    expect(html).toContain('Upcoming Protection Upgrades');
    expect(html).toContain('Install Cyber THaD');
    expect(html).toContain('Install AI Boardroom');
    expect(html).toContain('Install HireSmart');
    expect(html).toContain('href="/cybershield/dashboard"');
    expect(html).toContain('href="/ai-chiefs/login"');
    expect(html).toContain('href="/hiresmart/login"');
    expect(html).toContain('Cyber THaD Security');
    expect(html).toContain('Clear Protection Disclosure:');
    expect(html).toContain('Earlier Windows and Android preview binaries are withdrawn.');
    expect(html).toContain('does not replace built-in device antivirus or continuously monitor your device');
  });

  it('retires all legacy native binaries without deleting their archived bytes', () => {
    const { redirects } = JSON.parse(readFileSync('vercel.json','utf8'));
    for (const file of ['Workezzy-AI-Chiefs-Desktop.exe','Workezzy-HireSmart-Desktop.exe','Workezzy-CyberShield-Windows.exe','workezzy-cybershield-android.apk']) {
      expect(redirects).toContainEqual({source:'/downloads/'+file,destination:'/downloads',permanent:false});
      expect(existsSync('public/downloads/'+file)).toBe(false);
      expect(existsSync('clients/release-archive/'+file)).toBe(true);
      expect(readFileSync('nginx.conf','utf8')).toContain('location = /downloads/'+file+' { return 302 /downloads; }');
    }
    for(const page of ['src/pages/LandingPage.tsx','src/pages/CyberShieldPublic.tsx']) {
      expect(readFileSync(page,'utf8')).not.toContain('download="Workezzy-CyberShield-Windows.exe"');
    }
  });

  it('rejects legacy direct downloads, malformed links, unrelated packages and unapproved listings', () => {
    for (const unsafe of [
      '/downloads/workezzy-cybershield-android.apk',
      'https://workezzy.co.in/downloads/workezzy-cybershield-android.apk',
      'https://play.google.com.example/store/apps/details?id=co.workezzy.shield',
      'https://play.google.com/store/apps/details?id=co.workezzy.shield&id=other.app',
      'https://play.google.com/store/apps/details?id=other.app',
      'http://play.google.com/store/apps/details?id=co.workezzy.shield',
      'https://play.google.com:444/store/apps/details?id=co.workezzy.shield',
      'https://user@play.google.com/store/apps/details?id=co.workezzy.shield',
      'javascript:alert(1)',
    ]) expect(approvedNativeStoreUrl('android', true, unsafe)).toBeNull();
    for (const unsafe of [
      'https://workezzy.co.in/downloads/Workezzy-CyberShield-Windows.exe',
      'https://apps.microsoft.com.example/detail/9NBLGGH4NNS1',
      'https://apps.microsoft.com/detail/archive.exe',
      'http://apps.microsoft.com/detail/9NBLGGH4NNS1',
    ]) expect(approvedNativeStoreUrl('windows', true, unsafe)).toBeNull();
    expect(approvedNativeStoreUrl('android', false, 'https://play.google.com/store/apps/details?id=co.workezzy.shield')).toBeNull();
    expect(approvedNativeStoreUrl('windows', false, 'https://apps.microsoft.com/detail/9NBLGGH4NNS1')).toBeNull();
  });

  it('permits approved official store listing links with unrelated query parameters removed', () => {
    expect(approvedNativeStoreUrl('android', true, 'https://play.google.com/store/apps/details?id=co.workezzy.shield&hl=en'))
      .toBe('https://play.google.com/store/apps/details?id=co.workezzy.shield');
    expect(approvedNativeStoreUrl('windows', true, 'https://apps.microsoft.com/detail/9NBLGGH4NNS1?hl=en'))
      .toBe('https://apps.microsoft.com/detail/9NBLGGH4NNS1');
  });
});
