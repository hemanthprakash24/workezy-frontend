import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import pages from '../seo-pages.json';

import {origin,metadata,buildSchema} from '../seo-data.mjs';
export const PREFERRED_ORIGIN=origin;
export interface SeoHeadProps {
 title: string;
 description: string;
 canonicalPath?: string;
 robots?: string;
 ogType?: 'website' | 'article';
 jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}
function meta(attr: 'name'|'property', key: string, value?: string) {
 let element=document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
 if (!value) { element?.remove(); return; }
 if (!element) { element=document.createElement('meta'); element.setAttribute(attr,key); document.head.appendChild(element); }
 element.content=value;
}
// The allowlist is the same one used for static HTML, sitemap and LLM guidance.
export const SeoRouteHead: React.FC = () => {
 const { pathname, search }=useLocation();
 useEffect(()=>{
  const page=pages.find(p=>p.path===(pathname.replace(/\/$/,'')||'/'));
  const hasReferralParam = new URLSearchParams(search).has('ref') || new URLSearchParams(search).has('referralCode');
  const {title,url,names,properties}=metadata(page);
  document.title=title;
  const effectiveNames = hasReferralParam ? { ...names, robots: 'noindex, nofollow' } : names;
  Object.entries(effectiveNames).forEach(([key,value])=>meta('name',key,value));
  Object.entries(properties).forEach(([key,value])=>meta('property',key,value));
  let canonical=document.head.querySelector<HTMLLinkElement>('link[rel=canonical]');
  if(url){if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical);}canonical.href=url;}
  else canonical?.remove();
  document.getElementById('workezzy-route-jsonld')?.remove();
  if(page){
   const script=document.createElement('script');
   script.id='workezzy-route-jsonld'; script.type='application/ld+json';
   script.text=JSON.stringify(buildSchema(page,pages)).replace(/</g,'\\u003c');
   document.head.appendChild(script);
  }
 },[pathname, search]);
 return null;
};
// Legacy callers retain their interface; a single route-level controller avoids
// stale or contradictory tags when navigating between public and private pages.
export const SeoHead: React.FC<SeoHeadProps> = () => null;
