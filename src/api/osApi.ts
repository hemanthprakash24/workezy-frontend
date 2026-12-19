import apiClient from './client';

export const osApi = {
  // Candidate OS
  getCandidatePassport: () => apiClient.get('/candidates/passport'),
  createPassportSnapshot: () => apiClient.post('/candidates/passport/snapshot'),
  updateCandidateIntent: (data: Record<string, any>) => apiClient.put('/candidates/intent', data),
  getCandidateConsistency: () => apiClient.get('/candidates/consistency'),
  submitConsistencyClarification: (issueCode: string, explanation: string) =>
    apiClient.post('/candidates/consistency/clarify', { issueCode, explanation }),
  getAvailabilityConfirmation: () => apiClient.get('/candidates/availability-confirmation'),
  respondAvailabilityConfirmation: (response: 'active_looking' | 'not_looking') =>
    apiClient.post('/candidates/availability-confirmation/respond', { response }),
  getCandidatePipelineStatus: () => apiClient.get('/os/pipeline/candidate-status'),

  // Organization & Team
  getWorkspace: () => apiClient.get('/organization/workspace'),
  inviteMember: (data: { email: string; role: string; spend?: boolean }) =>
    apiClient.post('/organization/invites', data),
  suspendMember: (memberId: string) => apiClient.post(`/organization/members/${memberId}/suspend`),
  assignRequirement: (reqId: string, userId: string) =>
    apiClient.post(`/organization/requirements/${reqId}/assign`, { userId }),

  // Mailer & Feasibility
  getMailerForwarding: (requirementId: string) => apiClient.get(`/os/mailer/forwarding/${requirementId}`),
  getMailerMessages: (requirementId: string) => apiClient.get(`/os/mailer/messages/${requirementId}`),
  analyzeFeasibility: (requirementId: string) => apiClient.post(`/os/feasibility/${requirementId}/analyze`),

  // Custom Recruitment Pipeline
  getPipelineStatuses: () => apiClient.get('/os/pipeline/statuses'),
  createCustomStatus: (data: Record<string, any>) => apiClient.post('/os/pipeline/statuses', data),
  updateCustomStatus: (code: string, data: Record<string, any>) =>
    apiClient.put(`/os/pipeline/statuses/${code}`, data),
  getPipelineTemplates: () => apiClient.get('/os/pipeline/templates'),
  createPipelineTemplate: (data: Record<string, any>) => apiClient.post('/os/pipeline/templates', data),
  getPipelineDashboard: (params?: Record<string, any>) =>
    apiClient.get('/os/pipeline/dashboard', { params }),
  transitionStatus: (data: Record<string, any>) => apiClient.post('/os/pipeline/transition', data),
  bulkTransitionStatus: (data: Record<string, any>) => apiClient.post('/os/pipeline/bulk-transition', data),
  getPipelineHistory: (requirementId: string, candidateAssociationId: string) =>
    apiClient.get(`/os/pipeline/history/${requirementId}/${candidateAssociationId}`),

  // Outcomes, Client DNA & Revenue Intelligence
  getHiringOutcomes: (params?: Record<string, any>) => apiClient.get('/os/outcomes', { params }),
  getClientHiringDna: (clientId: string) => apiClient.get(`/os/client-dna/${clientId}`),
  reviewClientDnaRule: (clientId: string, ruleId: string, status: 'approved' | 'rejected') =>
    apiClient.patch(`/os/client-dna/${clientId}/rules/${ruleId}`, { status }),
  getRevenueSummary: () => apiClient.get('/os/revenue/summary'),
  createFeeAgreement: (data: Record<string, any>) => apiClient.post('/os/revenue/agreements', data),
  recordCollection: (data: Record<string, any>) => apiClient.post('/os/revenue/collections', data),
  getCommandCentre: (params?: Record<string, any>) => apiClient.get('/os/command-centre', { params }),
  upsertRevenueTarget: (data: Record<string, any>) => apiClient.put('/os/revenue/targets', data),
  createOrFinalizeInvoice: (data: Record<string, any>) => apiClient.post('/os/revenue/invoices', data),
  markInvoiceSent: (invoiceId: string) => apiClient.patch(`/os/revenue/invoices/${invoiceId}/send`),

  // Super Admin Global Status Master
  getAdminGlobalStatuses: () => apiClient.get('/os/admin/statuses'),
  createAdminGlobalStatus: (data: Record<string, any>) => apiClient.post('/os/admin/statuses', data),
  updateAdminGlobalStatus: (code: string, data: Record<string, any>) =>
    apiClient.put(`/os/admin/statuses/${code}`, data),
};
