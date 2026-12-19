import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { HireSmartSidebar } from '../components/HireSmartSidebar';
import { CandidateOsPanel } from '../components/CandidateOsPanel';
import { HiringPipelinePage } from '../pages/agency/HiringPipelinePage';
import { PipelineSettingsPage } from '../pages/agency/PipelineSettingsPage';
import { HiringIntelligenceHub } from '../pages/agency/HiringIntelligenceHub';

vi.mock('../api/osApi', () => ({
  osApi: {
    getCandidatePassport: vi.fn().mockResolvedValue({ data: { passport: null, availabilityConfirmation: null } }),
    getCandidateConsistency: vi.fn().mockResolvedValue({ data: { report: null } }),
    getCandidatePipelineStatus: vi.fn().mockResolvedValue({ data: { statuses: [] } }),
    getPipelineDashboard: vi.fn().mockResolvedValue({ data: { statuses: [], countsByCode: {}, records: [] } }),
    getPipelineStatuses: vi.fn().mockResolvedValue({ data: { statuses: [] } }),
    getHiringOutcomes: vi.fn().mockResolvedValue({ data: { totalDistinctAssociations: 0, conversionRates: {} } }),
    getRevenueSummary: vi.fn().mockResolvedValue({ data: { potentialPlacementFees: 0 } }),
  },
}));

describe('Checkpoint 5 — Workezzy 2.0 Hiring Intelligence OS UI', () => {
  it('renders HireSmartSidebar with all four required navigation groups', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/agency/pipeline']}>
        <HireSmartSidebar />
      </MemoryRouter>
    );
    expect(html).toContain('Workspace');
    expect(html).toContain('Recruitment Intelligence');
    expect(html).toContain('Hiring Management');
    expect(html).toContain('Organization');
    expect(html).toContain('Hiring Pipeline');
    expect(html).toContain('Mailer Intelligence');
    expect(html).toContain('Requirement Feasibility');
    expect(html).toContain('Revenue Intelligence');
    expect(html).toContain('Team Management');
    expect(html).toContain('Pipeline Settings');
  });

  it('renders HiringPipelinePage, PipelineSettingsPage, HiringIntelligenceHub, and CandidateOsPanel cleanly', () => {
    const pipelineHtml = renderToStaticMarkup(
      <MemoryRouter>
        <HiringPipelinePage />
      </MemoryRouter>
    );
    expect(pipelineHtml).toContain('Hiring Pipeline');

    const settingsHtml = renderToStaticMarkup(
      <MemoryRouter>
        <PipelineSettingsPage />
      </MemoryRouter>
    );
    expect(settingsHtml).toContain('Recruitment Pipeline Settings');

    const revenueHtml = renderToStaticMarkup(
      <MemoryRouter>
        <HiringIntelligenceHub mode="revenue" />
      </MemoryRouter>
    );
    expect(revenueHtml).toContain('Agency Revenue Intelligence');

    const candHtml = renderToStaticMarkup(
      <MemoryRouter>
        <CandidateOsPanel />
      </MemoryRouter>
    );
    expect(candHtml).toContain('Live Intent');
    expect(candHtml).toContain('Skill Passport');
  });
});
