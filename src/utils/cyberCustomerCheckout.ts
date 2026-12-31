import api from '../api/cyberCustomerApi';
import { loadRazorpaySdk } from './razorpayCheckout';
import { POLICY_VERSION } from '../config/merchantConfig';
import { getStoredReferralCode } from './referralAttribution';
export interface CyberQuote {
  plan: { code: string; name: string; months:number; devices:number };
  bill: { basePriceRupees:number; gstAmountRupees:number; gstRatePercent:number; totalAmountRupees:number };
  checkoutEnabled:boolean; mode:'disabled'|'test'|'live'; checkoutReason?:string|null; renewalType?:'manual';
}
const header=(token:string)=>({headers:{Authorization:'Bearer '+token}});
const root='/cybershield/customer/checkout';
export async function getCyberQuote(token:string,planCode:string,referralCode?:string) {
  const code = referralCode || getStoredReferralCode() || undefined;
  const r=await api.post<CyberQuote>(root+'/quote',{planCode,...(code?{referralCode:code}:{})},header(token)); return r.data;
}
export async function getCyberPaymentStatus(token:string,orderId:string) {
  const r=await api.get(root+'/orders/'+encodeURIComponent(orderId),header(token));return r.data.order;
}
export async function openCyberCheckout(options:{token:string;planCode:string;requestId:string;accepted:boolean;email:string;fullName:string;referralCode?:string;onOrder:(id:string)=>void;onDone:()=>void;onPending:(message:string)=>void;onDismiss:()=>void}) {
  if(!options.accepted)throw new Error('Accept the purchase policies first.');
  const code = options.referralCode || getStoredReferralCode() || undefined;
  const r=await api.post(root+'/create-order',{planCode:options.planCode,requestId:options.requestId,policyAccepted:true,policyVersion:POLICY_VERSION,...(code?{referralCode:code}:{})},header(options.token));
  const order=r.data?.order;
  if(!order?.id||!order.keyId||!Number.isSafeInteger(order.amount)||order.amount<100||!['razorpay_live_mode','razorpay_test_mode'].includes(order.gatewayMode))throw new Error('Invalid payment order.');
  options.onOrder(order.id);
  if(!await loadRazorpaySdk()||!window.Razorpay)throw new Error('Unable to load Razorpay Checkout. Check status before retrying.');
  const checkout=new window.Razorpay({
    key:order.keyId,amount:order.amount,currency:'INR',name:'Workezzy',description:'Cyber THaD '+(options.planCode.endsWith('_monthly')?'monthly':'annual')+' term',order_id:order.id,
    prefill:{email:options.email,name:options.fullName},theme:{color:'#047857'},
    modal:{ondismiss:options.onDismiss},
    handler:async(response:{razorpay_order_id?:string;razorpay_payment_id:string;razorpay_signature:string})=>{
      try{
        if(response.razorpay_order_id&&response.razorpay_order_id!==order.id)throw new Error('Payment order mismatch.');
        const result=await api.post(root+'/verify',{orderId:order.id,paymentId:response.razorpay_payment_id,signature:response.razorpay_signature},header(options.token));
        if(result.status===202||result.data?.pending){options.onPending('Payment capture pending. Check status; do not pay again.');return;}
        if(!result.data?.success)throw new Error('Payment verification failed.');
        options.onDone();
      }catch{options.onPending('Payment confirmation unavailable. Check status; do not pay again.');}
    }
  });
  checkout.on('payment.failed',()=>options.onPending('Payment was not confirmed. Check order status before retrying.'));
  checkout.open();
}
