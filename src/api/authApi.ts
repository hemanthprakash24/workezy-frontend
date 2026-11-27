import api from './client';

export const authApi = {
  login: (data: { email: string; password?: string; otpCode?: string }) =>
    api.post('/auth/login', data),
  sendOtp: (data: { email?: string; phone?: string }) =>
    api.post('/auth/send-otp', data),
  registerCandidate: (data: { email: string; fullName: string; phone?: string; password?: string }) =>
    api.post('/auth/register', { ...data, role: 'candidate' }),
  getMe: () => api.get('/auth/me'),
};
