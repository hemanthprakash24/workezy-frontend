import { paymentApi, CreateOrderParams, VerifyPaymentParams } from '../api/paymentApi';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, any>) => {
      open: () => void;
      on: (event: string, cb: (resp: any) => void) => void;
    };
  }
}

let sdkLoadPromise: Promise<boolean> | null = null;
let checkoutInFlight = false;

export function isCheckoutInFlight(): boolean {
  return checkoutInFlight;
}

export function resetCheckoutLock(): void {
  checkoutInFlight = false;
  sdkLoadPromise = null;
}

export function loadRazorpaySdk(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (sdkLoadPromise) return sdkLoadPromise;

  sdkLoadPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      sdkLoadPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return sdkLoadPromise;
}

export interface CheckoutExecutionOptions {
  orderParams: CreateOrderParams;
  description: string;
  prefill?: { name?: string; email?: string; contact?: string };
  themeColor?: string;
  onSuccess: (verificationResponse: any) => void | Promise<void>;
  onCancel?: () => void;
  onError?: (message: string, retryPayload?: VerifyPaymentParams) => void;
}

export async function retryRazorpayVerification(
  payload: VerifyPaymentParams,
  onSuccess: (verificationResponse: any) => void | Promise<void>,
  onError?: (message: string, retryPayload?: VerifyPaymentParams) => void
): Promise<void> {
  if (checkoutInFlight) {
    onError?.('Payment verification is already in progress.', payload);
    return;
  }
  checkoutInFlight = true;
  try {
    const verifyRes = await paymentApi.verifyPayment(payload);
    if (verifyRes.status === 202 || verifyRes.data?.pending) {
      onError?.('Payment capture is pending. Retry verification for this order without paying again.', payload);
      return;
    }
    if (!verifyRes.data?.success) {
      throw new Error(verifyRes.data?.message || 'Payment verification failed.');
    }
    await onSuccess(verifyRes.data);
  } catch (err: any) {
    const isNetworkError = !err?.response;
    onError?.(
      err?.response?.data?.message || err?.message || 'Verification failed due to network interruption. Please retry.',
      isNetworkError ? payload : undefined
    );
  } finally {
    checkoutInFlight = false;
  }
}

export async function startRazorpayCheckout(opts: CheckoutExecutionOptions): Promise<void> {
  if (checkoutInFlight) {
    opts.onError?.('A payment checkout is already in progress.');
    return;
  }
  checkoutInFlight = true;

  try {
    const { data } = await paymentApi.createOrder(opts.orderParams);
    const order = data?.order;
    if (!order?.id) {
      throw new Error('Failed to create server-side payment order.');
    }

    if (order.mode === 'dummy_test_mode') {
      checkoutInFlight = false;
      opts.onError?.(
        `Order ${order.id} created in dummy_test_mode (₹${order.bill?.totalAmountRupees ?? (order.amount / 100)} incl. 18% GST). Configure Razorpay Test Mode keys (rzp_test_*) on the backend to open live Checkout.`
      );
      return;
    }

    const sdkReady = await loadRazorpaySdk();
    if (!sdkReady || !window.Razorpay) {
      throw new Error('Unable to load Razorpay Checkout SDK. Please check your network connection and retry.');
    }

    const rzp = new window.Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency || 'INR',
      name: 'Workezzy',
      description: opts.description,
      order_id: order.id,
      prefill: opts.prefill,
      theme: { color: opts.themeColor || '#2563eb' },
      modal: {
        ondismiss: () => {
          checkoutInFlight = false;
          opts.onCancel?.();
        },
      },
      handler: async (response: {
        razorpay_order_id?: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        const verifyPayload: VerifyPaymentParams = {
          orderId: response.razorpay_order_id || order.id,
          paymentId: response.razorpay_payment_id,
          signature: response.razorpay_signature,
          itemType: opts.orderParams.itemType,
          quantity: opts.orderParams.quantity,
          packageType: opts.orderParams.packageType,
          requirementId: opts.orderParams.requirementId,
          amountRupees: opts.orderParams.amountRupees,
        };

        try {
          const verifyRes = await paymentApi.verifyPayment(verifyPayload);
          if (verifyRes.status === 202 || verifyRes.data?.pending) {
            opts.onError?.('Payment capture is pending. Retry verification for this order without paying again.', verifyPayload);
            return;
          }
          if (!verifyRes.data?.success) {
            throw new Error(verifyRes.data?.message || 'Payment verification failed.');
          }
          await opts.onSuccess(verifyRes.data);
        } catch (err: any) {
          const isNetworkError = !err?.response;
          opts.onError?.(
            err?.response?.data?.message || err?.message || 'Payment verification failed.',
            isNetworkError ? verifyPayload : undefined
          );
        } finally {
          checkoutInFlight = false;
        }
      },
    });

    rzp.on('payment.failed', (failure: any) => {
      checkoutInFlight = false;
      opts.onError?.(failure?.error?.description || 'Payment failed at Razorpay gateway.');
    });

    rzp.open();
  } catch (err: any) {
    checkoutInFlight = false;
    opts.onError?.(err?.response?.data?.message || err?.message || 'Unable to initiate payment.');
  }
}
