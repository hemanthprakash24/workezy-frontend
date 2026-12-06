import api from './client';

export const candidateApi = {
  uploadResume: (file: File) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/candidates/upload-resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getProfile: () => api.get('/candidates/profile'),
  updateProfile: (data: any) => api.put('/candidates/profile', data),
  confirmProfile: () => api.post('/candidates/confirm-profile'),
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
  deleteSkill: (id: string) => api.delete(`/candidates/skills/${id}`),
};
