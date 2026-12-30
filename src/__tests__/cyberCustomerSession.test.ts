import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import cyberCustomerApi from '../api/cyberCustomerApi';
import { clearCyberCustomerSession, cyberCustomerTokenExpiry, CYBER_CUSTOMER_SESSION_KEY, getCyberCustomerSession, onCyberCustomerSessionChange, saveCyberCustomerSession } from '../store/cyberCustomerSession';
import { filterScopedProducts } from '../pages/MyProductsPage';

function jwt(scope:string,expiresAt:number) {
  return 'eyJhbGciOiJIUzI1NiJ9.'+btoa(JSON.stringify({scope,cyberCustomerId:'synthetic-customer',exp:Math.floor(expiresAt/1000)})).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_')+'.synthetic_signature_not_verified_here';
}
describe('Independent Cyber customer tab session',()=>{
  let store:Map<string,string>;
  let localWrite:ReturnType<typeof vi.fn>;
  const originalAdapter=cyberCustomerApi.defaults.adapter;
  beforeEach(()=>{
    vi.useFakeTimers();store=new Map();localWrite=vi.fn();
    const target=new EventTarget();
    vi.stubGlobal('window',Object.assign(target,{
      sessionStorage:{getItem:(k:string)=>store.get(k)||null,setItem:(k:string,v:string)=>store.set(k,v),removeItem:(k:string)=>store.delete(k)},
      localStorage:{setItem:localWrite},
      setTimeout:(fn:()=>void,ms:number)=>globalThis.setTimeout(fn,ms),
      clearTimeout:(timer:any)=>globalThis.clearTimeout(timer),
    }));
  });
  afterEach(()=>{
    clearCyberCustomerSession();cyberCustomerApi.defaults.adapter=originalAdapter;vi.unstubAllGlobals();vi.useRealTimers();
  });
  it('persists only scoped unexpired customer tokens, restores and clears on deadline without affecting agency',()=>{
    const customer=jwt('cybershield_customer',Date.now()+5000);
    const agency=jwt('agency',Date.now()+60000);
    store.set('workessy_token_agency',agency);
    expect(saveCyberCustomerSession(agency)).toBe(false);
    expect(cyberCustomerTokenExpiry(jwt('cybershield_customer',Date.now()-1000))).toBeNull();
    expect(saveCyberCustomerSession(customer)).toBe(true);
    expect(store.get(CYBER_CUSTOMER_SESSION_KEY)).toBe(customer);
    expect(getCyberCustomerSession()).toBe(customer);
    expect(localWrite).not.toHaveBeenCalled();
    const changed=vi.fn();const unsub=onCyberCustomerSessionChange(changed);
    vi.advanceTimersByTime(6000);
    expect(getCyberCustomerSession()).toBe('');
    expect(changed).toHaveBeenCalled();
    expect(store.get('workessy_token_agency')).toBe(agency);
    unsub();
  });
  it('does not attach agency authorization, clears only matching customer on 401, and preserves newer sessions',async()=>{
    const oldToken=jwt('cybershield_customer',Date.now()+60000);
    const newer=jwt('cybershield_customer',Date.now()+120000);
    const agency=jwt('agency',Date.now()+60000);
    store.set('workessy_token_agency',agency);
    saveCyberCustomerSession(newer);
    cyberCustomerApi.defaults.adapter=async config=>{
      const auth=config.headers.get('Authorization');
      if(config.url==='/customer/login')expect(auth).toBeUndefined();
      throw Object.assign(new Error('unauthorized'),{config,response:{status:401}});
    };
    await expect(cyberCustomerApi.post('/customer/login',{})).rejects.toThrow();
    expect(getCyberCustomerSession()).toBe(newer);
    await expect(cyberCustomerApi.get('/customer/dashboard',{headers:{Authorization:'Bearer '+oldToken}})).rejects.toThrow();
    expect(getCyberCustomerSession()).toBe(newer);
    await expect(cyberCustomerApi.get('/customer/dashboard',{headers:{Authorization:'Bearer '+newer}})).rejects.toThrow();
    expect(getCyberCustomerSession()).toBe('');
    expect(store.get('workessy_token_agency')).toBe(agency);
  });
  it('never infers linked accounts or cross-scoped access from returned rows',()=>{
    const rows=[
      {division:'hiresmart',productCode:'hiresmart',access:'account_access'},
      {division:'cybershield',productCode:'cybershield',access:'subscription'},
      {division:'ai_chiefs',productCode:'ai-cso',access:'subscription'},
    ];
    expect(filterScopedProducts({subscriberKind:'agency',activeProducts:rows},'cyber_customer')).toEqual([]);
    expect(filterScopedProducts({subscriberKind:'customer',activeProducts:rows},'agency')).toEqual([]);
    expect(filterScopedProducts({subscriberKind:'customer',activeProducts:rows},'cyber_customer').map(x=>[x.productCode,x.accountScope])).toEqual([['cybershield','cyber_customer']]);
    expect(filterScopedProducts({subscriberKind:'agency',activeProducts:rows},'agency').map(x=>[x.productCode,x.accountScope])).toEqual([['hiresmart','agency'],['ai-cso','agency']]);
  });
});