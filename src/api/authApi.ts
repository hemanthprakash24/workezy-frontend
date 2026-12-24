import api from './client';

export const authApi = {
  login: (data: { email: string; password?: string; otpCode?: string; mfaCode?: string }) =>
    api.post('/auth/login', data),
  sendOtp: (data: { email?: string; phone?: string }) =>
    api.post('/auth/send-otp', data),
  forgotPassword: (data: { email: string }) =>
    api.post('/auth/forgot-password', data, { withCredentials: true }),
  verifyResetOtp: (data: { email: string; otpCode: string }) =>
    api.post('/auth/verify-reset-otp', data, { withCredentials: true }),
  resetPassword: (data: {
    email: string;
    newPassword: string;
    confirmPassword: string;
    resetAuthToken?: string;
  }) => api.post('/auth/reset-password', data, { withCredentials: true }),
  registerCandidate: (data: { email: string; fullName: string; phone?: string; password?: string }) =>
    api.post('/auth/register', { ...data, role: 'candidate' }),
  getMe: () => api.get('/auth/me'),
};
