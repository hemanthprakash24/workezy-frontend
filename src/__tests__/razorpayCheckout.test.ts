import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import { paymentApi } from '../api/paymentApi';
import {
  startRazorpayCheckout,
  retryRazorpayVerification,
  isCheckoutInFlight,
  resetCheckoutLock,
} from '../utils/razorpayCheckout';

describe('Frontend Razorpay Checkout Integration & Security Suite', () => {
  const originalWindow = (globalThis as any).window;

  beforeEach(() => {
    resetCheckoutLock();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    resetCheckoutLock();
    if (originalWindow === undefined) {
      delete (globalThis as any).window;
    } else {
      (globalThis as any).window = originalWindow;
    }
    vi.restoreAllMocks();
  });

  function setupMockRazorpay(behavior: 'success' | 'cancel' | 'fail' = 'success') {
    const instances: any[] = [];
    class MockRazorpay {
      opts: any;
      listeners: Record<string, Function> = {};
      constructor(opts: any) {
        this.opts = opts;
        instances.push(this);
      }
      on(event: string, cb: Function) {
        this.listeners[event] = cb;
      }
      open() {
        if (behavior === 'success') {
          this.opts.handler({
            razorpay_order_id: this.opts.order_id,
            razorpay_payment_id: 'pay_test_123',
            razorpay_signature: 'sig_test_123',
          });
        } else if (behavior === 'cancel') {
          this.opts.modal?.ondismiss?.();
        } else if (behavior === 'fail') {
          this.listeners['payment.failed']?.({ error: { description: 'Card declined by test bank' } });
        }
      }
    }
    (globalThis as any).window = { Razorpay: MockRazorpay };
    return instances;
  }

  it('keeps verification pending on 202 and never grants access',async()=>{
    const payload={orderId:'pending',paymentId:'payment',signature:'test',itemType:'profile_package'};
    const success=vi.fn();
    const pending=vi.fn();
    vi.spyOn(paymentApi,'verifyPayment').mockResolvedValue({status:202,data:{pending:true,success:false}} as any);
    await retryRazorpayVerification(payload,success,pending);
    expect(success).not.toHaveBeenCalled();
    expect(pending).toHaveBeenCalledWith(expect.stringContaining('pending'),payload);
    expect(isCheckoutInFlight()).toBe(false);
  });

  it.each([
    { label: 'agency slot purchase', params: { itemType: 'requirement_slots' as const, quantity: 2 }, amount: 590000 },
    { label: 'requirement profile package', params: { itemType: 'profile_package' as const, packageType: 'pkg_30' as const, requirementId: 'req_1' }, amount: 117882 },
    { label: 'wallet top-up', params: { itemType: 'wallet_topup' as const, amountRupees: 2500 }, amount: 295000 },
    { label: 'candidate job assist', params: { itemType: 'job_assist' as const }, amount: 23600 },
  ])('executes full checkout and backend verification for $label', async ({ params, amount }) => {
    const instances = setupMockRazorpay('success');
    const createSpy = vi.spyOn(paymentApi, 'createOrder').mockResolvedValue({
      data: {
        success: true,
        order: {
          id: 'order_test_001',
          amount,
          currency: 'INR',
          keyId: 'rzp_test_workezzy_123',
          mode: 'razorpay_test_mode',
        },
      },
    } as any);
    const verifySpy = vi.spyOn(paymentApi, 'verifyPayment').mockResolvedValue({
      data: { success: true, message: 'Verified and fulfilled' },
    } as any);

    const onSuccess = vi.fn();
    const onError = vi.fn();

    await startRazorpayCheckout({
      orderParams: params,
      description: 'Test Checkout',
      onSuccess,
      onError,
    });

    expect(createSpy).toHaveBeenCalledWith(params);
    expect(instances).toHaveLength(1);
    expect(instances[0].opts.key).toBe('rzp_test_workezzy_123');
    expect(instances[0].opts.amount).toBe(amount);
    expect(verifySpy).toHaveBeenCalledWith(
      expect.objectContaining({
        orderId: 'order_test_001',
        paymentId: 'pay_test_123',
        signature: 'sig_test_123',
        itemType: params.itemType,
      })
    );
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(onError).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(isCheckoutInFlight()).toBe(false));
  });

  it('handles cancelled checkout cleanly and allows retry', async () => {
    setupMockRazorpay('cancel');
    vi.spyOn(paymentApi, 'createOrder').mockResolvedValue({
      data: {
        success: true,
        order: { id: 'order_cancel_1', amount: 23600, currency: 'INR', keyId: 'rzp_test_1', mode: 'razorpay_test_mode' },
      },
    } as any);
    const verifySpy = vi.spyOn(paymentApi, 'verifyPayment');
    const onCancel = vi.fn();
    const onSuccess = vi.fn();

    await startRazorpayCheckout({
      orderParams: { itemType: 'job_assist' },
      description: 'Job Assist',
      onSuccess,
      onCancel,
    });

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onSuccess).not.toHaveBeenCalled();
    expect(verifySpy).not.toHaveBeenCalled();
    expect(isCheckoutInFlight()).toBe(false);
  });

  it('handles failed gateway payment without granting entitlements', async () => {
    setupMockRazorpay('fail');
    vi.spyOn(paymentApi, 'createOrder').mockResolvedValue({
      data: {
        success: true,
        order: { id: 'order_fail_1', amount: 23600, currency: 'INR', keyId: 'rzp_test_1', mode: 'razorpay_test_mode' },
      },
    } as any);
    const verifySpy = vi.spyOn(paymentApi, 'verifyPayment');
    const onError = vi.fn();
    const onSuccess = vi.fn();

    await startRazorpayCheckout({
      orderParams: { itemType: 'job_assist' },
      description: 'Job Assist',
      onSuccess,
      onError,
    });

    expect(onError).toHaveBeenCalledWith('Card declined by test bank');
    expect(onSuccess).not.toHaveBeenCalled();
    expect(verifySpy).not.toHaveBeenCalled();
    expect(isCheckoutInFlight()).toBe(false);
  });

  it('provides retryPayload on verification network interruption and recovers via retryRazorpayVerification', async () => {
    setupMockRazorpay('success');
    vi.spyOn(paymentApi, 'createOrder').mockResolvedValue({
      data: {
        success: true,
        order: { id: 'order_net_1', amount: 295000, currency: 'INR', keyId: 'rzp_test_1', mode: 'razorpay_test_mode' },
      },
    } as any);
    vi.spyOn(paymentApi, 'verifyPayment')
      .mockRejectedValueOnce(new Error('Network Error'))
      .mockResolvedValueOnce({ data: { success: true, message: 'Recovered!' } } as any);

    let capturedRetry: any;
    const onSuccess = vi.fn();
    await startRazorpayCheckout({
      orderParams: { itemType: 'wallet_topup', amountRupees: 2500 },
      description: 'Wallet Top-up',
      onSuccess,
      onError: (_msg, retryPayload) => {
        capturedRetry = retryPayload;
      },
    });

    expect(onSuccess).not.toHaveBeenCalled();
    expect(capturedRetry).toBeDefined();
    expect(capturedRetry.orderId).toBe('order_net_1');

    await retryRazorpayVerification(capturedRetry, onSuccess);
    expect(onSuccess).toHaveBeenCalledWith({ success: true, message: 'Recovered!' });
  });

  it('blocks duplicate concurrent checkout submissions and recovers on refresh/resetCheckoutLock', async () => {
    (globalThis as any).window = {
      Razorpay: class {
        open() {
          // Intentionally keep modal open without calling handler/ondismiss
        }
        on() {}
      },
    };
    vi.spyOn(paymentApi, 'createOrder').mockResolvedValue({
      data: {
        success: true,
        order: { id: 'order_lock_1', amount: 23600, currency: 'INR', keyId: 'rzp_test_1', mode: 'razorpay_test_mode' },
      },
    } as any);

    await startRazorpayCheckout({
      orderParams: { itemType: 'job_assist' },
      description: 'Job Assist',
      onSuccess: vi.fn(),
    });
    expect(isCheckoutInFlight()).toBe(true);

    const dupError = vi.fn();
    await startRazorpayCheckout({
      orderParams: { itemType: 'job_assist' },
      description: 'Duplicate Attempt',
      onSuccess: vi.fn(),
      onError: dupError,
    });
    expect(dupError).toHaveBeenCalledWith('A payment checkout is already in progress.');

    // Simulate page refresh / navigation cleanup
    resetCheckoutLock();
    expect(isCheckoutInFlight()).toBe(false);
  });

  it('rejects unauthorized purchase attempts (403) and never grants entitlements on dummy_test_mode', async () => {
    vi.spyOn(paymentApi, 'createOrder').mockRejectedValueOnce({
      response: { status: 403, data: { message: 'Forbidden: Agency authorization required.' } },
    });

    const onError = vi.fn();
    const onSuccess = vi.fn();
    await startRazorpayCheckout({
      orderParams: { itemType: 'requirement_slots', quantity: 1 },
      description: 'Unauthorized Slot Attempt',
      onSuccess,
      onError,
    });

    expect(onError).toHaveBeenCalledWith('Forbidden: Agency authorization required.');
    expect(onSuccess).not.toHaveBeenCalled();

    // dummy_test_mode never grants entitlements
    vi.spyOn(paymentApi, 'createOrder').mockResolvedValueOnce({
      data: {
        success: true,
        order: { id: 'order_dummy_1', amount: 23600, currency: 'INR', keyId: 'rzp_test_workezzy_demo', mode: 'dummy_test_mode' },
      },
    } as any);
    const dummyErr = vi.fn();
    await startRazorpayCheckout({
      orderParams: { itemType: 'job_assist' },
      description: 'Dummy Mode',
      onSuccess,
      onError: dummyErr,
    });
    expect(dummyErr).toHaveBeenCalledWith(expect.stringContaining('dummy_test_mode'));
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('verifies all 4 React purchase views wire startRazorpayCheckout, display GST, use responsive grids, and never expose backend secrets', () => {
    const files = [
      path.resolve(__dirname, '../pages/agency/AgencyDashboard.tsx'),
      path.resolve(__dirname, '../pages/agency/RequirementDetail.tsx'),
      path.resolve(__dirname, '../pages/candidate/CandidateDashboard.tsx'),
    ];
    for (const f of files) {
      const content = fs.readFileSync(f, 'utf8');
      expect(content).toContain('startRazorpayCheckout');
      expect(content).toMatch(/GST \(18%\)|18% GST/);
      expect(content).not.toContain('RAZORPAY_KEY_SECRET');
      expect(content).not.toContain('RAZORPAY_WEBHOOK_SECRET');
    }
    const agencyDash = fs.readFileSync(files[0], 'utf8');
    const reqDetail = fs.readFileSync(files[1], 'utf8');
    expect(agencyDash).toContain('sm:grid-cols-2');
    expect(reqDetail).toContain('sm:grid-cols-2');
  });
});
