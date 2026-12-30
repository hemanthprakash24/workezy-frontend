import api from './client';

export const agencyApi = {
  registerAgency: (data: any) => api.post('/agency/register', data),
  registerAiChiefs: (data: any) => api.post('/agency/register-ai-chiefs', data),
  getDashboardStats: () => api.get('/agency/dashboard-stats'),
  getCreditsSummary: () => api.get('/agency/credits-summary'),
  assignPackage: (kind: string, packageId: string, requirementId: string) =>
    api.post('/agency/assign-package', { kind, packageId, requirementId }),
  screenPendingApplications: (id: string) => api.post(`/requirements/${id}/screen-pending`),
  getClients: () => api.get('/agency/clients'),
  getClientDetail: (id: string) => api.get(`/agency/clients/${id}`),
  createClient: (data: any) => api.post('/agency/clients', data),
  getSlots: () => api.get('/agency/slots'),
  purchaseSlots: (quantity: number, paymentMethod: 'wallet' = 'wallet') =>
    api.post('/agency/slots/purchase', { quantity, paymentMethod }),
  extendSlot: (slotId: string) => api.post(`/agency/slots/${slotId}/extend`),
  getWallet: () => api.get('/agency/wallet'),

  // Requirement management
  uploadJd: (formData: FormData, onUploadProgress?: (pct: number) => void) =>
    api.post('/requirements/upload-jd', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (evt) => {
        if (onUploadProgress && evt.total) {
          onUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      },
    }),
  analyzeJd: (title: string, description: string, preserveManualTitle: boolean, requirementId: string) =>
    api.post('/requirements/analyze-jd', { title, description, preserveManualTitle, requirementId }),
  getJdAnalyzeStatus: (jobId: string) => api.get(`/requirements/analyze-status/${jobId}`),
  resolveSynonyms: (requirementId: string, skill?: string, title?: string) =>
    api.get('/requirements/resolve-synonyms', { params: { skill, title, requirementId } }),
  normalizeSkills: (payload: { requirementId: string; rawText?: string; skills?: string[] }) =>
    api.post('/requirements/normalize-skills', payload),
  createRequirement: (data: any) => api.post('/requirements', data),
  createFreePosting: (data: any) => api.post('/requirements/free-posting', data),
  updateRequirement: (id: string, data: any) => api.put(`/requirements/${id}`, data),
  getRequirements: () => api.get('/requirements'),
  getRequirementDetail: (id: string) => api.get(`/requirements/${id}`),
  runMatch: (id: string) => api.post(`/requirements/${id}/match`),
  previewMatches: (id: string) => api.post(`/requirements/${id}/match`, {countsOnly:true}),
  membershipBenefits: () => api.get('/growth/membership/benefits'),
  redeemRevealBenefit: (requirementId:string, version:number) => api.post('/growth/membership/redeem-benefit', {
    requirementId, packageType:'profile_pkg_10', idempotencyKey:`reveal:${requirementId}:${version}`
  }),
  getMatches: (
    id: string,
    tier?: string,
    page?: number,
    limit?: number,
    filters?: {
      booleanQuery?: string;
      minExp?: number;
      maxExp?: number;
      location?: string;
      noticePeriodMax?: number;
      maxSalaryLPA?: number;
      freshnessDays?: number;
    }
  ) =>
    api.get(`/requirements/${id}/matches`, { params: { tier, page, limit, ...filters } }),
  purchasePackage: (id: string, packageType: 'pkg_10' | 'pkg_30' | 'pkg_50' | 'pkg_100', paymentMethod: 'wallet' = 'wallet') =>
    api.post(`/requirements/${id}/purchase-package`, { packageType, paymentMethod }),
  unlockCategory: (id: string, scoreCategory: string, count: number) =>
    api.post('/requirements/' + id + '/reveal-profiles', {scoreCategory, count}),
  revealProfiles: (id: string, matchIds: string[]) =>
    api.post(`/requirements/${id}/reveal-profiles`, { matchIds }),
  getRequirementApplications: (id: string) =>
    api.get(`/requirements/${id}/applications`),
  updateApplicationStatus: (id: string, appId: string, status: string, notes?: string) =>
    api.patch(`/requirements/${id}/applications/${appId}/status`, { status, notes }),
  updateMatchRecruiterStatus: (
    id: string,
    candidateId: string,
    recruiterStatus: 'none' | 'shortlisted' | 'offered' | 'rejected'
  ) =>
    api.patch(`/requirements/${id}/matches/${candidateId}/status`, { recruiterStatus }),
  closeRequirement: (id: string, reason?: string) =>
    api.post(`/requirements/${id}/close`, { reason }),
  getNotificationPreferences: () =>
    api.get('/agency/notification-preferences'),
  updateNotificationPreferences: (
    applicationEmails: 'immediate' | 'daily_summary' | 'disabled'
  ) =>
    api.patch('/agency/notification-preferences', { applicationEmails }),
};

export const privateCvApi = {
  getCredits: () => api.get('/agency/private-cvs/credits'),
  uploadResumes: (files: File[], requirementId?:string) => {
    const formData = new FormData();
    if(requirementId) formData.append('requirementId',requirementId);
    files.forEach((f) => formData.append('files', f));
    return api.post('/agency/private-cvs/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  listCandidates: (params?: { status?: string; search?: string }) =>
    api.get('/agency/private-cvs', { params }),
  matchRequirement: (requirementId: string) =>
    api.post(`/agency/private-cvs/match/${requirementId}`),
  updateStatus: (id: string, recruiterStatus: 'none' | 'shortlisted' | 'rejected', notes?: string) =>
    api.patch(`/agency/private-cvs/${id}/status`, { recruiterStatus, notes }),
  downloadCv: (id: string) => api.get(`/agency/private-cvs/${id}/download`),
  retryExtraction: (id: string) => api.post(`/agency/private-cvs/${id}/retry`),
  deleteCandidate: (id: string) => api.delete(`/agency/private-cvs/${id}`),
};
