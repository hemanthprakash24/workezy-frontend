import api from './client';

export const agencyApi = {
  registerAgency: (data: any) => api.post('/agency/register', data),
  getDashboardStats: () => api.get('/agency/dashboard-stats'),
  getClients: () => api.get('/agency/clients'),
  getClientDetail: (id: string) => api.get(`/agency/clients/${id}`),
  createClient: (data: any) => api.post('/agency/clients', data),
  getSlots: () => api.get('/agency/slots'),
  purchaseSlots: (quantity: number) => api.post('/agency/slots/purchase', { quantity }),
  extendSlot: (slotId: string) => api.post(`/agency/slots/${slotId}/extend`),
  getWallet: () => api.get('/agency/wallet'),
  addWalletFunds: (amountRupees: number) => api.post('/agency/wallet/add-funds', { amountRupees }),

  // Requirement management
  analyzeJd: (title: string, description: string) =>
    api.post('/requirements/analyze-jd', { title, description }),
  createRequirement: (data: any) => api.post('/requirements', data),
  updateRequirement: (id: string, data: any) => api.put(`/requirements/${id}`, data),
  getRequirements: () => api.get('/requirements'),
  getRequirementDetail: (id: string) => api.get(`/requirements/${id}`),
  runMatch: (id: string) => api.post(`/requirements/${id}/match`),
  getMatches: (id: string, tier?: string) =>
    api.get(`/requirements/${id}/matches`, { params: { tier } }),
  purchasePackage: (id: string, packageType: 'pkg_30' | 'pkg_50') =>
    api.post(`/requirements/${id}/purchase-package`, { packageType }),
  revealProfiles: (id: string, candidateIds: string[]) =>
    api.post(`/requirements/${id}/reveal-profiles`, { candidateIds }),
  getRequirementApplications: (id: string) =>
    api.get(`/requirements/${id}/applications`),
  closeRequirement: (id: string, reason?: string) =>
    api.post(`/requirements/${id}/close`, { reason }),
};
