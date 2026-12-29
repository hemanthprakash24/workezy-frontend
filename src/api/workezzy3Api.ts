import api from './client';

export type ExchangePlanId = 'exchange_starter' | 'exchange_pro' | 'exchange_business';

export const workezzy3Api = {
  // Exchange
  getExchangeCatalog: () => api.get('/exchange/catalog').then((r) => r.data),
  getExchangeSubscription: () => api.get('/exchange/subscription').then((r) => r.data),
  discoverExchangeRequirements: () => api.get('/exchange/discover').then((r) => r.data),
  getMyExchangeRequirements: () => api.get('/exchange/requirements/mine').then((r) => r.data),
  publishExchangeRequirement: (payload: {
    requirementId: string;
    proposedOwnerSplitPercent?: number;
    proposedPartnerSplitPercent?: number;
    compensationBand?: string;
  }) => api.post('/exchange/requirements/publish', payload).then((r) => r.data),
  getExchangeRequests: () => api.get('/exchange/requests').then((r) => r.data),
  sendExchangeRequest: (payload: {
    exchangeRequirementId: string;
    ownerSplitPercent?: number;
    partnerSplitPercent?: number;
    notes?: string;
    direction?: 'supply_to_demand' | 'demand_to_supply';
  }) => api.post('/exchange/requests', payload).then((r) => r.data),
  respondExchangeRequest: (
    requestId: string,
    payload: { action: 'accept' | 'counter' | 'decline'; ownerSplitPercent?: number; partnerSplitPercent?: number; notes?: string }
  ) => api.post(`/exchange/requests/${requestId}/respond`, payload).then((r) => r.data),
  getExchangeWorkspaces: () => api.get('/exchange/workspaces').then((r) => r.data),
  getExchangeWorkspaceDetail: (workspaceId: string) =>
    api.get(`/exchange/workspaces/${workspaceId}/detail`).then((r) => r.data),
  postExchangeMessage: (workspaceId: string, body: string) =>
    api.post(`/exchange/workspaces/${workspaceId}/messages`, { body }).then((r) => r.data),
  submitExchangeCandidate: (
    workspaceId: string,
    payload: { anonymizedCandidateCode?: string; candidateSummary: string; skillsMatched?: string[]; experienceYears?: number }
  ) => api.post(`/exchange/workspaces/${workspaceId}/submissions`, payload).then((r) => r.data),
  recordExchangePlacement: (workspaceId: string, submissionId: string, grossFeePaise: number) =>
    api.post(`/exchange/workspaces/${workspaceId}/submissions/${submissionId}/place`, { grossFeePaise }).then((r) => r.data),
  raiseExchangeDispute: (workspaceId: string, reason: string) =>
    api.post(`/exchange/workspaces/${workspaceId}/disputes`, { reason }).then((r) => r.data),

  // Super Admin Workezzy 3.0 Config
  getAdminWorkezzy3Config: () => api.get('/exchange/admin/config').then((r) => r.data),
  updateAdminWorkezzy3Config: (workezzy3: Record<string, any>) =>
    api.put('/exchange/admin/config', { workezzy3 }).then((r) => r.data),

  // AI CEO
  getAiCeoDashboard: () => api.get('/ai-ceo/dashboard').then((r) => r.data),
  saveAiCeoGoalPlan: (payload: { endMonth?:string;workdays?:number; team?:Array<{id:string;role:string;contacts:number}>;
    annualRevenueTargetRupees: number;
    achievedRevenueRupees?: number;
    averageFeePerPlacementRupees: number;
    offerToPlacementRatePercent: number;
    interviewToOfferRatePercent: number;
    approve?: boolean;
  }) => api.post('/ai-ceo/goals', payload).then((r) => r.data),
  completeAiCeoCheckin: (taskId: string, outcomeNotes?: string) =>
    api.post(`/ai-ceo/tasks/${taskId}/complete`, { outcomeNotes }).then((r) => r.data),
  approveAiCeoOutreach: (draftId: string) =>
    api.post(`/ai-ceo/outreach/${draftId}/approve`).then((r) => r.data),
  upsertAiCeoEmployee: (payload: {
    fullName: string;
    email: string;
    department: string;
    roleTitle: string;
    responsibilities?: string;
    managerId?: string;
    reportingManagerName?: string;
    contributorType?: 'ic' | 'team_lead';
    isTeamHandling?: boolean;
    clientsHandled?: string[];
    monthlySalaryRupees?: number;
    dailyTargetMetric?: string;
    dailyTargetCount?: number;
    teamDailyTargetCount?: number;
  }) => api.post('/ai-ceo/employees', payload).then((r) => r.data),
  createAiCeoAssignment: (payload: {
    managerName: string;
    assigneeEmployeeId?: string;
    taggedEmployeeIds?: string[];
    taggedTeamLeadIds?: string[];
    requirementId?: string;
    assignmentTitle: string;
    targetCount?: number;
    teamTargetCount?: number;
  }) => api.post('/ai-ceo/assignments', payload).then((r) => r.data),
  submitAiCeoStandup: (payload: {
    employeeId: string;
    completedSummary: string;
    achievedCount: number;
    leadsBroughtCount?: number;
    submissionsCount?: number;
    atsDiscrepancyReason?: string;
    visibleToSuperior?: boolean;
    blockers?: string;
  }) => api.post('/ai-ceo/standups', payload).then((r) => r.data),
  replyAiCeoStandup: (standupId: string, employeeReply: string) =>
    api.post(`/ai-ceo/standups/${standupId}/reply`, { employeeReply }).then((r) => r.data),
  upsertPromotionRule: (payload: {
    fromRole: string;
    nextLevelTitle: string;
    minPositionsClosed: number;
    minBillingRupees: number;
    criteriaSummary: string;
  }) => api.post('/ai-ceo/promotion-rules', payload).then((r) => r.data),
  createAnnouncement: (payload: {
    authorName: string;
    authorRole?: string;
    targetScope?: 'all' | 'team_lead' | 'department';
    targetDepartment?: string;
    targetTeamLeadId?: string;
    title: string;
    message: string;
  }) => api.post('/ai-ceo/announcements', payload).then((r) => r.data),
  updateEmployeePerformance: (employeeId: string, payload: Record<string, any>) =>
    api.put(`/ai-ceo/employees/${employeeId}/performance`, payload).then((r) => r.data),
  getMyGrowthDashboard: (employeeId?: string) =>
    api.get('/ai-ceo/my-growth', { params: employeeId ? { employeeId } : undefined }).then((r) => r.data),
  getSidebarPermissions: () => api.get('/ai-ceo/sidebar-permissions').then((r) => r.data),
  updateSidebarPermissions: (payload: {
    recruiterFeatures?: string[];
    teamLeadFeatures?: string[];
    userOverrides?: Record<string, string[]>;
  }) => api.put('/ai-ceo/sidebar-permissions', payload).then((r) => r.data),
  runAiCeoDailyPulse: () => api.post('/ai-ceo/pulse/run').then((r) => r.data),
  getAdminAiCeoRentals: () => api.get('/ai-ceo/admin/rentals').then((r) => r.data),
  updateAdminAiCeoRental: (
    agencyId: string,
    payload: {
      enabled: boolean;
      standaloneOnly?: boolean;
      planName?: string;
      monthlyPriceRupees?: number;
      maxEmployees?: number;
      durationDays?: number | null;
    }
  ) => api.put(`/ai-ceo/admin/rentals/${agencyId}`, payload).then((r) => r.data),

  // AI Career Agent
  getCareerAgentDashboard: () => api.get('/career-agent/dashboard').then((r) => r.data),
  getCareerAgentInterviewPrep: (requirementId: string) =>
    api.get(`/career-agent/interview-prep/${requirementId}`).then((r) => r.data),
  updateCareerAgentProfile: (payload: {
    targetRole?: string;
    targetSalaryMinLakhs?: number;
    targetLocations?: string[];
    consents?: {
      autoApplyEnabled?: boolean;
      reverseRecruitmentOptIn?: boolean;
      allowResumeOptimization?: boolean;
      allowInterviewPrep?: boolean;
    };
  }) => api.put('/career-agent/profile', payload).then((r) => r.data),
  queueCareerAgentApplication: (payload: { requirementId: string; mode?: 'review_first' | 'auto_apply' }) =>
    api.post('/career-agent/applications', payload).then((r) => r.data),
  approveCareerAgentApplication: (appId: string) =>
    api.post(`/career-agent/applications/${appId}/approve`).then((r) => r.data),
  respondCareerAgentInvite: (inviteId: string, decision: 'accepted' | 'declined') =>
    api.post(`/career-agent/invites/${inviteId}/respond`, { decision }).then((r) => r.data),
};
