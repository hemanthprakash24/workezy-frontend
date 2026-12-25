import api from './client';

export const adminApi = {
  getOverviewMetrics: () => api.get('/admin/overview-metrics'),
  getUsers: (role?: string) => api.get('/admin/users', { params: { role } }),
  updateUserStatus: (id: string, status: 'active' | 'suspended') =>
    api.put(`/admin/users/${id}/status`, { status }),
  getAgencies: () => api.get('/admin/agencies'),
  updateAgencyVerification: (id: string, verificationStatus: 'verified' | 'pending' | 'rejected') =>
    api.put(`/admin/agencies/${id}/verification`, { verificationStatus }),
  updateAgencyEmail: (id: string, email: string) =>
    api.patch(`/admin/agencies/${id}/email`, { email }),
  getPricingSettings: () => api.get('/admin/pricing-settings'),
  updatePricingSettings: (data: any) => api.put('/admin/pricing-settings', data),
  getAIStatus: () => api.get('/admin/ai-status'),
  testAIProvider: (data: { provider: string; model?: string; baseUrl?: string; timeoutMs?: number }) =>
    api.post('/admin/ai-test', data),
  getLaunchControls: () => api.get('/admin/launch-controls'),
  updateLaunchControls: (data: Record<string, any>) => api.put('/admin/launch-controls', data),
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
  getRefundRequests: (status?: string) =>
    api.get('/payments/refund-requests', { params: status ? { status } : undefined }),
  reviewRefundRequest: (
    id: string,
    payload: { action: 'approve' | 'reject' | 'initiate'; approvedAmountRupees?: number; decisionReason: string }
  ) => api.post(`/payments/refund-requests/${id}/review`, payload),
  getSupportTickets: (status?: string) =>
    api.get('/support/admin/tickets', { params: status ? { status } : undefined }),
  updateSupportTicket: (id: string, payload: { status?: string; adminNotes?: string }) =>
    api.patch(`/support/admin/tickets/${id}`, payload),
};
