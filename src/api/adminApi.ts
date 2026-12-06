import api from './client';

export const adminApi = {
  getOverviewMetrics: () => api.get('/admin/overview-metrics'),
  getUsers: (role?: string) => api.get('/admin/users', { params: { role } }),
  updateUserStatus: (id: string, status: 'active' | 'suspended') =>
    api.put(`/admin/users/${id}/status`, { status }),
  getAgencies: () => api.get('/admin/agencies'),
  updateAgencyVerification: (id: string, verificationStatus: 'verified' | 'pending' | 'rejected') =>
    api.put(`/admin/agencies/${id}/verification`, { verificationStatus }),
  getPricingSettings: () => api.get('/admin/pricing-settings'),
  updatePricingSettings: (data: any) => api.put('/admin/pricing-settings', data),
  getAIStatus: () => api.get('/admin/ai-status'),
  testAIProvider: (data: { provider: string; model?: string; baseUrl?: string; timeoutMs?: number }) =>
    api.post('/admin/ai-test', data),
  getAuditLogs: () => api.get('/admin/audit-logs'),
  triggerJobAssistCycle: () => api.post('/admin/trigger-job-assist-cycle'),
  getCandidates: (params?: { search?: string; isConfirmed?: boolean; hasJobAssist?: boolean; page?: number; limit?: number }) =>
    api.get('/admin/candidates', { params }),
  getRequirements: (params?: { search?: string; status?: string; agencyId?: string; page?: number; limit?: number }) =>
    api.get('/admin/requirements', { params }),
  getApplications: (params?: { source?: string; status?: string; page?: number; limit?: number }) =>
    api.get('/admin/applications', { params }),
  getPayments: (params?: { status?: string; itemType?: string; page?: number; limit?: number }) =>
    api.get('/admin/payments', { params }),
};
