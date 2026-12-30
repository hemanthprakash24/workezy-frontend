import api from './client';
import { cyberDisplay } from '../data/cyberBrand';

export type Product = { name: string; description: string };
export type Plan = { name:string; code:string; employees:number; devices:number; months:number; pricePaise:number };
export type Config = { plans:Plan[]; products:Product[]; enabled:number[] };
export type AdminState = Config & { subscriptions:{ agencyId:string; expiresAt:string; revoked:boolean }[] };
export type Example = { engine:number; name:string; input:Record<string,unknown> };
export type Result = { findings:string[]; decision:string; advice:string; tamilAdvice?:string; riskScore?:number; scope:string };
export type Dashboard = Config & {
  owner:boolean;
  myStatus:'accepted'|'invited'|null;
  notice:string;
  examples:Example[];
  subscription:null|{active:boolean; plan:Plan; expiresAt:string};
  seats:{userId:string;status:'invited'|'accepted';devices:number}[];
  devices:{id:string;label:string;kind:'mobile'|'computer'}[];
  incidents:{engine:number;findings:string[];at:string}[];
};

const path='/cybershield';
export const shield = {
  dashboard:()=>api.get<Dashboard>(path+'/dashboard').then(r=>r.data),
  demo:(engine:number)=>api.post<Result>(path+'/demo',{engine}).then(r=>r.data),
  analyze:(engine:number,deviceId:string,input:Record<string,unknown>)=>api.post<Result>(path+'/analyze',{engine,deviceId,input}).then(r=>r.data),
  invite:(email:string)=>api.post(path+'/invite',{email}),
  accept:()=>api.post(path+'/accept',{consent:true}),
  enrol:(label:string,kind:string)=>api.post(path+'/devices',{label,kind,consent:true}),
  remove:(kind:'seats'|'devices',id:string)=>api.delete(path+'/'+kind+'/'+encodeURIComponent(id)),
  offboard:(userId:string)=>api.post(path+'/offboard',{userId}).then(r=>r.data),
  sos:(payload:{incidentType:'digital_arrest'|'upi_fraud'|'remote_access'|'account_hack'|'other';summary:string;trustedContactName?:string})=>api.post(path+'/sos',payload).then(r=>r.data),
  audit:()=>api.get<{logs:{actorUserId:string;action:string;targetId?:string;at:string}[]}>(path+'/audit').then(r=>r.data),
  firewallEvaluate:(context:Record<string,unknown>)=>api.post(path+'/firewall/evaluate',context).then(r=>r.data),
  config:()=>api.get<AdminState>(path+'/admin').then(r=>r.data),
  save:({plans,products,enabled}:Config)=>api.put(path+'/admin',{plans,products,enabled}),
  revoke:(agencyId:string)=>api.post(path+'/admin/revoke',{agencyId}),
};
export const price=(p:Plan)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(p.pricePaise/100)+' / '+p.months+(p.months===1?' month':' months');
export const message=(e:unknown)=>{
  const detail=(e as {response?:{data?:{message?:unknown}}})?.response?.data?.message;
  return typeof detail==='string'?cyberDisplay(detail):'Could not complete this request. Refresh and try again.';
};
export const canCheck=(d:Dashboard,engine:number)=>!!d.subscription?.active&&Date.parse(d.subscription.expiresAt)>Date.now()&&
  d.myStatus==='accepted'&&d.devices.length>0&&d.enabled.includes(engine);
export const engineNames=['Scam Guard','Financial Cyber Guard','Document Guard','Identity Guard','Device Guard','Network Guard','Data Guard','Recovery Guard','Website and API Guard','Cloud Guard','Employee Guard','Vendor Guard','IoT and Smart Business Guard','AI Agent Guard','AI Chief Security Officer','Business Action Firewall'];
