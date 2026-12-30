import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DownloadsPage } from '../pages/DownloadsPage';

describe('trusted Windows distribution', () => {
  it('does not offer unsigned executable downloads and exposes independent web workspaces', () => {
    const html = renderToStaticMarkup(<MemoryRouter><DownloadsPage /></MemoryRouter>);
    expect(html).not.toMatch(/href="[^"]+\.exe"/);
    expect(html).toContain('Awaiting Super Admin approval');
    expect(html).toContain('Install Cyber THaD');
    expect(html).toContain('Install AI Chiefs');
    expect(html).toContain('Install HireSmart');
    expect(html).toContain('href="/cybershield/dashboard"');
    expect(html).toContain('href="/ai-chiefs/login?workspace=ai-ceo"');
    expect(html).toContain('href="/ai-chiefs/login?workspace=ai-cso"');
    expect(html).toContain('href="/hiresmart/login"');
    expect(html).toContain('href="/candidate/login"');
    expect(html).toContain('Install Mobile / Desktop Web App');
    expect(html).toContain('Do not bypass Chrome or Windows security warnings');
  });

  it('retires all legacy executable URLs with temporary redirects until signed packages are ready', () => {
    const { redirects } = JSON.parse(readFileSync('vercel.json','utf8'));
    for (const file of ['Workezzy-AI-Chiefs-Desktop.exe','Workezzy-HireSmart-Desktop.exe','Workezzy-CyberShield-Windows.exe']) {
      expect(redirects).toContainEqual({source:'/downloads/'+file,destination:'/downloads',permanent:false});
    }
    for(const page of ['src/pages/LandingPage.tsx','src/pages/CyberShieldPublic.tsx']) {
      expect(readFileSync(page,'utf8')).not.toContain('download="Workezzy-CyberShield-Windows.exe"');
    }
  });
});
