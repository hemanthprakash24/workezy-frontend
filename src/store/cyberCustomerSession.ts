// Separate browser-tab session; never write a Cyber customer JWT into agency/candidate storage.
// Decoding here checks scope and deadline only. Server APIs always verify the JWT signature and account.
export const CYBER_CUSTOMER_SESSION_KEY='workezzy_cyber_customer_session_v1';
const eventName='workezzy:cyber-customer-session';
let fallback='';
let expiryTimer:number|undefined;
export function cyberCustomerTokenExpiry(token:string, now=Date.now()):number|null{
  try{
    const parts=token.split('.');
    if(parts.length!==3 || !parts.every(Boolean))return null;
    const payload=parts[1].replace(/-/g,'+').replace(/_/g,'/');
    const claims=JSON.parse(atob(payload.padEnd(Math.ceil(payload.length/4)*4,'=')));
    if(claims.scope!=='cybershield_customer'||typeof claims.cyberCustomerId!=='string'||!claims.cyberCustomerId||!Number.isSafeInteger(claims.exp))return null;
    const expiry=claims.exp*1000;
    return Number.isSafeInteger(expiry)&&expiry>now?expiry:null;
  }catch{return null;}
}
function rawToken():string{
  if(typeof window==='undefined')return '';
  try{return window.sessionStorage.getItem(CYBER_CUSTOMER_SESSION_KEY)||fallback;}
  catch{return fallback;}
}
function notify(){
  if(typeof window!=='undefined')window.dispatchEvent(new Event(eventName));
}
export function clearCyberCustomerSession(expectedToken?:string){
  const current=rawToken();
  if(expectedToken!==undefined&&expectedToken!==current)return;
  fallback='';
  if(typeof window!=='undefined'){
    try{window.sessionStorage.removeItem(CYBER_CUSTOMER_SESSION_KEY);}catch{}
    if(expiryTimer!==undefined){window.clearTimeout(expiryTimer);expiryTimer=undefined;}
  }
  if(current)notify();
}
function scheduleExpiry(token:string,expiry:number){
  if(typeof window==='undefined')return;
  if(expiryTimer!==undefined)window.clearTimeout(expiryTimer);
  const delay=Math.min(2_147_000_000,Math.max(0,expiry-Date.now()));
  expiryTimer=window.setTimeout(()=>{
    if(rawToken()!==token)return;
    const next=cyberCustomerTokenExpiry(token);
    if(next===null)clearCyberCustomerSession(token);
    else scheduleExpiry(token,next);
  },delay);
}
export function getCyberCustomerSession():string{
  const token=rawToken();
  const expiry=token&&cyberCustomerTokenExpiry(token);
  if(!expiry){if(token)clearCyberCustomerSession(token);return '';}
  scheduleExpiry(token,expiry);
  return token;
}
export function saveCyberCustomerSession(token:string):boolean{
  const expiry=cyberCustomerTokenExpiry(token);
  if(expiry===null || typeof window==='undefined')return false;
  try{window.sessionStorage.setItem(CYBER_CUSTOMER_SESSION_KEY,token);fallback='';}
  catch{fallback=token;}
  scheduleExpiry(token,expiry);
  notify();
  return true;
}
export function onCyberCustomerSessionChange(listener:()=>void){
  if(typeof window==='undefined')return ()=>{};
  window.addEventListener(eventName,listener);
  return ()=>window.removeEventListener(eventName,listener);
}