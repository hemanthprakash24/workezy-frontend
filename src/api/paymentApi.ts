import api from './client';

export interface CreateOrderParams {
  itemType: 'job_assist' | 'requirement_slots' | 'profile_package' | 'wallet_topup' | 'academy_course_purchase';
  quantity?: number;
  packageType?: 'pkg_10' | 'pkg_30' | 'pkg_50' | 'pkg_100';
  requirementId?: string;
  amountRupees?: number;
  courseId?: string;
  policyAccepted?: boolean;
  policyVersion?: string;
}

export interface VerifyPaymentParams {
  orderId: string;
  paymentId: string;
  signature: string;
  itemType: string;
  quantity?: number;
  packageType?: string;
  requirementId?: string;
  amountRupees?: number;
  courseId?: string;
}

export const paymentApi = {
  createOrder: (data: CreateOrderParams) =>
    api.post('/payments/create-order', data),
  verifyPayment: (data: VerifyPaymentParams) =>
    api.post('/payments/verify', data),
  getHistory: () =>
    api.get('/payments/history'),
  getReconciliation: () =>
    api.get('/payments/reconcile'),
  retryReconciliation: (orderId: string) =>
    api.post(`/payments/reconcile/${orderId}/retry`),
};
