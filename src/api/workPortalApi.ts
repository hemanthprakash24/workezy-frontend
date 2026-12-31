import api from './client';

export const workPortalApi = {
  getPresets: () => api.get('/work/presets').then((r) => r.data),
  acceptInvite: (payload: { token: string; password: string; fullName?: string }) =>
    api.post('/work/invitations/accept', payload).then((r) => r.data),

  getContext: () => api.get('/work/context').then((r) => r.data),
  getOrgConfig: () => api.get('/work/org/config').then((r) => r.data),
  updateOrgConfig: (payload: Record<string, any>) => api.put('/work/org/config', payload).then((r) => r.data),
  listEmployees: () => api.get('/work/org/employees').then((r) => r.data),
  inviteEmployee: (payload: Record<string, any>) => api.post('/work/org/employees/invite', payload).then((r) => r.data),

  getMyWork: (date?: string) =>
    api.get('/work/my-work', { params: date ? { date } : undefined }).then((r) => r.data),
  checkIn: (payload: { workMode?: string; notes?: string }) =>
    api.post('/work/attendance/check-in', payload).then((r) => r.data),
  checkOut: (payload: { notes?: string }) =>
    api.post('/work/attendance/check-out', payload).then((r) => r.data),
  saveMorningPlan: (payload: Record<string, any>) =>
    api.put('/work/morning-plan', payload).then((r) => r.data),
  recordActivity: (payload: Record<string, any>) =>
    api.post('/work/activities', payload).then((r: any) => r.data),
  reconcileActivity: (id: string, payload: { collectionStage: 'payment_verified' | 'refunded'; valuePaise?: number; referenceNote?: string }) =>
    api.post(`/work/activities/${id}/reconcile`, payload).then((r: any) => r.data),
  createLead: (payload: Record<string, any>) =>
    api.post('/work/leads', payload).then((r) => r.data),
  submitEod: (payload: Record<string, any>) =>
    api.post('/work/eod', payload).then((r) => r.data),
  getTeamEvidence: (params?: { date?: string; employeeUserId?: string }) =>
    api.get('/work/team/evidence', { params }).then((r) => r.data),

  listMyLeaves: () => api.get('/work/leaves/my').then((r) => r.data),
  requestLeave: (payload: Record<string, any>) => api.post('/work/leaves', payload).then((r) => r.data),
  decideLeave: (id: string, payload: { decision: 'approved' | 'rejected'; comment?: string }) =>
    api.post(`/work/leaves/${id}/decide`, payload).then((r) => r.data),
  cancelLeave: (id: string, note?: string) =>
    api.post(`/work/leaves/${id}/cancel`, { note }).then((r) => r.data),
  getMorningLeaveBrief: (date?: string) =>
    api.get('/work/leaves/brief/morning', { params: date ? { date } : undefined }).then((r) => r.data),

  runEveningReview: (payload?: { targetDate?: string; isRecovery?: boolean }) =>
    api.post('/work/coverage/evening-review', payload || {}).then((r) => r.data),
  listCoveragePlans: () => api.get('/work/coverage/plans').then((r) => r.data),
  confirmCoveragePlan: (id: string, payload?: Record<string, any>) =>
    api.post(`/work/coverage/plans/${id}/confirm`, payload || {}).then((r) => r.data),

  runLeadershipPulse: (payload?: { date?: string; isRecovery?: boolean }) =>
    api.post('/work/leadership/pulse', payload || {}).then((r) => r.data),
  listThreads: () => api.get('/work/leadership/threads').then((r) => r.data),
  replyThread: (id: string, payload: { message: string; commitmentText?: string; commitmentDueAt?: string; isHumanOverride?: boolean }) =>
    api.post(`/work/leadership/threads/${id}/reply`, payload).then((r) => r.data),
  calculateGoals: (payload: Record<string, any>) =>
    api.post('/work/leadership/goals/calculate', payload).then((r) => r.data),
  generateDailyReports: (date?: string) =>
    api.post('/work/leadership/reports/daily', date ? { date } : {}).then((r) => r.data),
  listDailyReports: () => api.get('/work/leadership/reports').then((r) => r.data),
};
