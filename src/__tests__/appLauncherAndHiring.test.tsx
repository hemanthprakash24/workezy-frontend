import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppLauncherPage } from '../pages/AppLauncherPage';
import { HiringGatewayPage } from '../pages/HiringGatewayPage';
import { HireSmartSidebar } from '../components/HireSmartSidebar';
import { AI_CHIEFS_CATALOG } from '../data/workezzyCatalog';

describe('Workezzy app product launcher and Hiring gateway', () => {
  it('renders exactly three independent product links, without corporate marketing', () => {
    const html = renderToStaticMarkup(<MemoryRouter><AppLauncherPage /></MemoryRouter>);
    expect(html.match(/href="/g)?.length).toBe(3);
    for (const path of ['/cybershield','/ai-chiefs','/hiring']) expect(html).toContain(`href="${path}"`);
    for (const name of ['Cyber THaD','AI Boardroom','Hiring']) expect(html).toContain(name);
    expect(html).not.toContain('About Workezzy');
  });
  it('offers public jobs and recruiter login independently', () => {
    const html = renderToStaticMarkup(<MemoryRouter><HiringGatewayPage /></MemoryRouter>);
    expect(html).toContain('Candidate');
    expect(html).toContain('HireSmart (Recruiter)');
    for (const path of ['/jobs','/candidate/login','/agency/login','/hiresmart']) expect(html).toContain(`href="${path}"`);
  });
  it('links HireSmart workspace to existing employee work portal', () => {
    const html = renderToStaticMarkup(<MemoryRouter><HireSmartSidebar /></MemoryRouter>);
    expect(html).toContain('href="/agency/my-work"');
    expect(html).toContain('My Work Portal');
  });
  it('highlights daily targets and accountable sales leadership', () => {
    const sales = AI_CHIEFS_CATALOG.find(c => c.id === 'ai-cso');
    expect(JSON.stringify(sales)).toMatch(/daily sales goals/i);
    expect(JSON.stringify(sales)).toMatch(/recovery/i);
    expect(JSON.stringify(sales)).toMatch(/human decisions/i);
  });
});
