import api from './client';

export const authApi = {
  login: (data: { email: string; password?: string; otpCode?: string; mfaCode?: string }) =>
    api.post('/auth/login', data),
  sendOtp: (data: { email?: string; phone?: string }) =>
    api.post('/auth/send-otp', data),
  forgotPassword: (data: { email: string }) =>
    api.post('/auth/forgot-password', data),
  resetPassword: (data: { email: string; otpCode: string; newPassword: string }) =>
    api.post('/auth/reset-password', data),
  registerCandidate: (data: { email: string; fullName: string; phone?: string; password?: string }) =>
    api.post('/auth/register', { ...data, role: 'candidate' }),
  getMe: () => api.get('/auth/me'),
};
