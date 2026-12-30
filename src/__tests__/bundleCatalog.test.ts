import { describe,it,expect } from 'vitest';
import { fromServerBundle } from '../api/packagesApi';
import { filterVerifiedProducts } from '../pages/MyProductsPage';
describe('Server-owned bundle view mapping',()=>{
  it('keeps server prices, immutable ID and typed products',()=>{
    const row=fromServerBundle({_id:'abc',packageCode:'server-only',packageName:'CSO',targetCustomerType:'AI Leadership',
      items:[{division:'ai_chiefs',serviceCode:'ac-cso',label:'AI Chief Sales Officer',quantity:1,regularPricePaise:399900,limits:{workspaces:1}}],
      status:'published',billingPeriod:'monthly',totalRegularPricePaise:399900,discountedSellingPricePaise:350000,discountPct:12.48,gstPct:18,totalPayablePaise:413000,version:2,checkoutAvailable:false});
    expect(row.code).toBe('server-only');
    expect(row.totalPayableInr).toBe(4130);
    expect(row.products[0].entitlement).toBe('1 workspaces');
    expect(row.checkoutAvailable).toBe(false);
  });
  it('excludes unknown/expired products and does not inject HireSmart or CEO for CSO account',()=>{
    const rows=filterVerifiedProducts([
      {division:'ai_chiefs',productCode:'ai-cso',access:'subscription',workspacePath:'/agency/ai-ceo',expiresAt:new Date(Date.now()+86400000).toISOString()},
      {division:'hiresmart',productCode:'hiresmart',access:'fake'},
      {division:'ai_chiefs',productCode:'ai-ceo',access:'subscription',expiresAt:new Date(Date.now()-86400000).toISOString()},
      {division:'cybershield',productCode:'ai-cso',access:'subscription'},
    ]);
    expect(rows.map(x=>x.productCode)).toEqual(['ai-cso']);
    expect(rows[0].workspacePath).toBe('/agency/ai-cso');
  });
});
