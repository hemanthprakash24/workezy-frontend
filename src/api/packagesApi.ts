import api from './client';
import { PACKAGE_CATEGORIES, WORK_DIVISIONS, type BillingPeriod, type DivisionId, type PackageCategory, type ProductOption, type WorkezzyPackage } from '../data/workezzyCatalog';

export interface CatalogProductOption extends ProductOption {
  id:string; label:string; billingPeriods:string[]; checkoutReady:boolean; limits:Record<string,number>;
}
export interface ServerBundle extends WorkezzyPackage {
  version:number; commercialApproved:boolean; gstPct:number; totalPayableInr:number; checkoutAvailable:boolean; checkoutReason:string;
  referencePrices:Record<string,number>;
}
const periods:Record<string,BillingPeriod>={monthly:'Monthly',quarterly:'Quarterly',annual:'Annual'};
export function fromServerBundle(raw:any):ServerBundle {
  const validItems=(raw.items||[]).filter((i:any)=>Object.prototype.hasOwnProperty.call(WORK_DIVISIONS,i.division));
  return {
    id:String(raw._id),code:String(raw.packageCode||raw._id),name:raw.packageName,
    category:PACKAGE_CATEGORIES.includes(raw.targetCustomerType as PackageCategory)?raw.targetCustomerType:'Enterprise',
    tagline:raw.shortDescription||'',description:raw.fullDescription||'',badge:raw.badge,availabilityNote:raw.availabilityNote,
    divisions:[...new Set(validItems.map((i:any)=>i.division))] as DivisionId[],
    products:validItems.map((i:any)=>({productId:i.serviceCode,name:i.label,division:i.division,
      entitlement:Object.entries(i.limits||{}).map(([k,v])=>String(v)+' '+k.replace(/([A-Z])/g,' $1').toLowerCase()).join('; ')||'Fixed registered product'})),
    billingPeriod:periods[raw.billingPeriod]||'Annual',regularPriceInr:raw.totalRegularPricePaise/100,
    discountedPriceInr:raw.discountedSellingPricePaise/100,discountPercent:raw.discountPct,
    status:raw.status,version:raw.version,commercialApproved:raw.commercialApproved,
    gstPct:raw.gstPct??18,totalPayableInr:(raw.totalPayablePaise??(raw.discountedSellingPricePaise+Math.round(raw.discountedSellingPricePaise*(raw.gstPct??18)/100)))/100,
    checkoutAvailable:raw.checkoutAvailable===true,checkoutReason:raw.checkoutReason||'Bundle checkout is not yet available.',
    referencePrices:Object.fromEntries(validItems.map((i:any)=>[i.serviceCode,i.regularPricePaise/100])),
  };
}
export interface OwnerBundleQuote {
  packageId:string;packageVersion:number;reviewToken:string;period:'monthly'|'annual';basePaise:number;taxPaise:number;totalPaise:number;
  lines:Array<{sku:'ai-ceo'|'ai-cso';months:1|12;maxEmployees?:number;basePaise:number;taxPaise:number;item:{label:string;serviceCode:string}}>;
}
export interface BundleDraftInput {
  packageCode?:string;packageName:string;shortDescription:string;fullDescription:string;targetCustomerType:PackageCategory;
  badge:string;availabilityNote:string;commercialApproved:boolean;billingPeriod:string;discountedSellingPricePaise:number;
  items:Array<{division:DivisionId;serviceCode:string;label:string;quantity:1;regularPricePaise:number}>;
}
export const packagesApi={
  async publicList(){const {data}=await api.get('/packages/public');return (data.packages||[]).map(fromServerBundle) as ServerBundle[];},
  async adminList(){const {data}=await api.get('/packages/admin');return {packages:(data.packages||[]).map(fromServerBundle) as ServerBundle[],options:(data.options||[]).map((o:any)=>({...o,name:o.label})) as CatalogProductOption[]};},
  async save(input:BundleDraftInput,id?:string,expectedVersion?:number){
    const {packageCode,...update}=input;
    const {data}=id?await api.put('/packages/admin/'+encodeURIComponent(id),{...update,expectedVersion}):await api.post('/packages/admin',input);
    return fromServerBundle(data.package);
  },
  async publish(id:string){const {data}=await api.post('/packages/admin/'+encodeURIComponent(id)+'/publish');return fromServerBundle(data.package);},
  async archive(id:string){const {data}=await api.post('/packages/admin/'+encodeURIComponent(id)+'/archive');return fromServerBundle(data.package);},
  async ownerQuote(id:string){const {data}=await api.get('/payments/bundle/quote',{params:{packageId:id}});return data as {quote:OwnerBundleQuote;checkoutAvailable:boolean;checkoutReason:string;mode:string};},
  async quote(id:string){const {data}=await api.get('/packages/public/'+encodeURIComponent(id)+'/quote');return data.quote as {totalPayablePaise:number;taxPaise:number;checkoutAvailable:boolean;checkoutReason:string};}
};
