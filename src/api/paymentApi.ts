import api from './client';
import { getStoredReferralCode } from '../utils/referralAttribution';

export interface CreateOrderParams {
  scopeSource?: 'private_cv'|'external_app';
  itemType: 'job_assist' | 'requirement_slots' | 'profile_package' | 'screening_package' | 'wallet_topup' | 'academy_course_purchase' | 'seat_membership' | 'exchange_subscription' | 'ai_chiefs_subscription' | 'workezzy_bundle' | 'resume_pro' | 'career_intelligence_apply' | 'resume_pro_upgrade';
  quantity?: number;
  packageType?: 'pkg_10' | 'pkg_30' | 'pkg_50' | 'pkg_100' | 'screen_50' | 'screen_100' | 'screen_250' | 'screen_500' | 'screen_1000' | 'exchange_starter' | 'exchange_pro' | 'exchange_business';
  requirementId?: string;
  amountRupees?: number;
  courseId?: string;
  sku?: 'ai-cso'|'ai-ceo';
  period?: 'monthly'|'annual';
  bundleId?: string;
  bundleVersion?: number;
  quotedTotalPaise?: number;
  bundleReviewToken?: string;
  acceptedPolicyVersion?: string;
  policyAccepted?: boolean;
  policyVersion?: string;
  referralCode?: string;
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
  sku?: 'ai-cso'|'ai-ceo';
  period?: 'monthly'|'annual';
}

export const paymentApi = {
  createOrder: (data: CreateOrderParams) => {
    const referralCode = data.referralCode || getStoredReferralCode() || undefined;
    return api.post('/payments/create-order', { ...data, ...(referralCode ? { referralCode } : {}) });
  },
  verifyPayment: (data: VerifyPaymentParams) =>
    api.post('/payments/verify', data),
  getHistory: () =>
    api.get('/payments/history'),
  getReconciliation: () =>
    api.get('/payments/reconcile'),
  retryReconciliation: (orderId: string) =>
    api.post(`/payments/reconcile/${orderId}/retry`),
};
