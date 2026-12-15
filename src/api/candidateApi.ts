import api from './client';

export const candidateApi = {
  uploadResume: (file: File, options?: { async?: boolean }) => {
    const formData = new FormData();
    formData.append('resume', file);
    const qs = options?.async ? '?async=true' : '';
    return api.post(`/candidates/upload-resume${qs}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data', ...(globalThis.crypto?.randomUUID ? { 'Idempotency-Key': globalThis.crypto.randomUUID() } : {}) },
    });
  },
  getUploadStatus: (jobId: string) => api.get(`/candidates/upload-status/${jobId}`),
  reviewEmployment: (asOf: string, line: number, employerIndex: number) =>
    api.put('/candidates/review-employment', { asOf, line, employerIndex }),
  getProfile: () => api.get('/candidates/profile'),
  reviewHistory: (body:Record<string,unknown>)=>api.put('/candidates/review-history',body),
  updateProfile: (data: any) => api.put('/candidates/profile', data),
  confirmProfile: (review?: {asOf: string; experienceYears: number; reviewed: boolean}) =>
    api.post('/candidates/confirm-profile', review),
  updateConsent: (data: { consent?: any; preferences?: any }) =>
    api.put('/candidates/consent-preferences', data),
  getApplications: () => api.get('/candidates/applications'),
  subscribeJobAssist: (paymentData: { orderId: string; paymentId: string; signature: string }) =>
    api.post('/candidates/subscribe-job-assist', paymentData),
  toggleAutoApply: (allow: boolean) =>
    api.post('/candidates/toggle-auto-apply', { allow }),

  // Project & Skill management before confirming
  addProject: (data: any) => api.post('/candidates/projects', data),
  updateProject: (id: string, data: any) => api.put(`/candidates/projects/${id}`, data),
  deleteProject: (id: string) => api.delete(`/candidates/projects/${id}`),
  addSkill: (data: any) => api.post('/candidates/skills', data),
  updateSkill: (id: string, data: any) => api.put(`/candidates/skills/${id}`, data),
  deleteSkill: (id: string) => api.delete(`/candidates/skills/${id}`),
};
