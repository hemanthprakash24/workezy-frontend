import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import pages from '../seo-pages.json';

export const PREFERRED_ORIGIN = 'https://www.workezzy.co.in';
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
 const { pathname }=useLocation();
 useEffect(()=>{
  const page=pages.find(p=>p.path===(pathname.replace(/\/$/,'')||'/'));
  const title=page?.title||'Workezzy | Account and Workspace';
  const description=page?.description||'Workezzy account and workspace.';
  const url=page?PREFERRED_ORIGIN+page.path:undefined;
  document.title=title;
  meta('name','description',description);
  meta('name','robots',page?'index, follow, max-snippet:-1, max-image-preview:large':'noindex, nofollow');
  let canonical=document.head.querySelector<HTMLLinkElement>('link[rel=canonical]');
  if(url){if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical);}canonical.href=url;}
  else canonical?.remove();
  meta('property','og:type',page?'website':undefined);
  meta('property','og:site_name',page?'Workezzy':undefined);
  meta('property','og:url',url);
  meta('property','og:title',page?title:undefined);
  meta('property','og:description',page?description:undefined);
  meta('property','og:image',page?PREFERRED_ORIGIN+'/workezzy-logo.png':undefined);
  meta('name','twitter:card',page?'summary_large_image':undefined);
  meta('name','twitter:title',page?title:undefined);
  meta('name','twitter:description',page?description:undefined);
  document.getElementById('workezzy-route-jsonld')?.remove();
  if(page){
   const org=PREFERRED_ORIGIN+'/#organization', website=PREFERRED_ORIGIN+'/#website';
   const script=document.createElement('script');
   script.id='workezzy-route-jsonld'; script.type='application/ld+json';
   script.text=JSON.stringify({'@context':'https://schema.org','@graph':[
    {'@type':'Organization','@id':org,name:'Workezzy',url:PREFERRED_ORIGIN+'/',logo:PREFERRED_ORIGIN+'/workezzy-logo.png',description:pages[0].description},
    {'@type':'WebSite','@id':website,name:'Workezzy',url:PREFERRED_ORIGIN+'/',publisher:{'@id':org}},
    {'@type':'WebPage','@id':url+'#webpage',name:title,url,description,isPartOf:{'@id':website},about:{'@id':org}},...(page.path==='/'?[{'@type':'FAQPage',mainEntity:[{'@type':'Question',name:'What is Workezzy?',acceptedAnswer:{'@type':'Answer',text:pages[0].description}}]}]:[])
   ]});
   document.head.appendChild(script);
  }
 },[pathname]);
 return null;
};
// Legacy callers retain their interface; a single route-level controller avoids
// stale or contradictory tags when navigating between public and private pages.
export const SeoHead: React.FC<SeoHeadProps> = () => null;
