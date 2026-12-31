import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { AiChiefsSidebar } from '../components/AiChiefsSidebar';
import { MyWorkPortalPage } from '../pages/agency/MyWorkPortalPage';
import { WorkInviteAcceptPage } from '../pages/WorkInviteAcceptPage';
import { getAiChiefsLoginDestination, getAiChiefsLoginPath } from '../utils/aiChiefsNavigation';

afterEach(() => useAuthStore.getState().logout());

describe('Workezzy Universal Employee Work Portal UI', () => {
  it('routes /agency/my-work and /my-work through AI Chiefs login without HireSmart', () => {
    expect(getAiChiefsLoginPath('/agency/my-work')).toBe('/ai-chiefs/login?workspace=my-work');
    expect(getAiChiefsLoginPath('/my-work')).toBe('/ai-chiefs/login?workspace=my-work');
    expect(getAiChiefsLoginDestination('my-work', null)).toBe('/agency/my-work');
  });

  it('shows My Work Portal in AiChiefsSidebar and renders MyWorkPortalPage for ai_chiefs_only', () => {
    useAuthStore.getState().setAuth('synthetic-token', {
      id: 'emp-1',
      agencyId: 'agency-1',
      email: 'emp@mill.test',
      fullName: 'Mill Employee',
      role: 'recruiter',
      productAccountType: 'ai_chiefs_only',
    });

    const sidebarHtml = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/agency/my-work']}>
        <AiChiefsSidebar />
      </MemoryRouter>
    );
    expect(sidebarHtml).toContain('My Work Portal');
    expect(sidebarHtml).not.toContain('Back to HireSmart');

    const portalHtml = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/agency/my-work']}>
        <MyWorkPortalPage />
      </MemoryRouter>
    );
    expect(portalHtml).toContain('My Work Portal');
    expect(portalHtml).toContain('Check In');
    expect(portalHtml).toContain('AI Leadership Inbox');
    expect(portalHtml).toContain('Leave &amp; Calendar');
  });

  it('renders branded WorkInviteAcceptPage', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/work/invite?token=abc123']}>
        <WorkInviteAcceptPage />
      </MemoryRouter>
    );
    expect(html).toContain('Join Workezzy Work Portal');
    expect(html).toContain('Accept &amp; Activate Account');
  });
});
