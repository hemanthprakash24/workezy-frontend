import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {origin,buildSchema,metadata} from '../src/seo-data.mjs';
import {writeCrawlerFiles} from './crawler-files.mjs';
export {origin};
export const pages=JSON.parse(readFileSync(new URL('../src/seo-pages.json',import.meta.url),'utf8'));
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const schema=page=>buildSchema(page,pages);

function article(page){
  const sections=(page.sections??[]).map(s=>'<section><h2>'+escape(s.heading)+'</h2><p>'+escape(s.text)+'</p></section>').join('');
  const questions=(page.faqs??page.faq??[]).map(f=>'<section><h2>'+escape(f.question)+'</h2><p>'+escape(f.answer)+'</p></section>').join('');
  const prices=(page.offers??[]).map(o=>'<li>'+escape(o.name)+' · ₹'+o.price.toFixed(2)+'</li>').join('');
  const links=pages.filter(p=>p.path!==page.path).map(p=>'<li><a href="'+escape(p.path)+'">'+escape(p.heading)+'</a></li>').join('');
  return '<main id="workezzy-summary" style="max-width:66rem;margin:auto;padding:1.5rem;font:1rem/1.65 system-ui;overflow-wrap:anywhere">'+
    '<a href="/" style="color:#4338ca">www.workezzy.co.in</a><h1>'+escape(page.heading)+'</h1><p>'+escape(page.description)+'</p>'+
    sections+(prices?'<section><h2>Package totals in INR</h2><ul>'+prices+'</ul></section>':'')+questions+
    '<nav aria-label="Workezzy public pages"><h2>Explore Workezzy</h2><ul style="columns:15rem;color:#4338ca">'+links+'</ul></nav></main>';
}
function tags(attr,values){
  return Object.entries(values).filter(([,value])=>value).map(([key,value])=>'<meta '+attr+'="'+key+'" content="'+escape(value)+'">').join('');
}
export function render(template,page){
  const {title,url,names,properties}=metadata(page);
  const visual=page?.path==='/'?'<link rel="preload" as="image" href="/images/workezzy/hero-ecosystem.jpg" media="(min-width: 640px)" fetchpriority="high"><link rel="preload" as="image" href="/images/workezzy/cybershield-showcase.jpg" media="(max-width: 639px)" fetchpriority="high">':'';
  const graph=page?'<script id="workezzy-route-jsonld" type="application/ld+json">'+JSON.stringify(schema(page)).replace(/</g,'\\u003c')+'</script>':'';
  const head='<title>'+escape(title)+'</title>'+tags('name',names)+tags('property',properties)+
    (url?'<link rel="canonical" href="'+escape(url)+'">':'')+visual+graph;
  return template.replace(/<!-- SEO_HEAD_START -->[\s\S]*?<!-- SEO_HEAD_END -->/,()=>head)
    .replace('<div id="root"></div>',()=>'<div id="root">'+(page?article(page):'')+'</div>');
}
export function generate(dir){
  const template=readFileSync(resolve(dir,'index.html'),'utf8');
  if(!template.includes('<!-- SEO_HEAD_START -->')||!template.includes('<div id="root"></div>')) throw Error('SEO template marker missing');
  for(const page of pages){
    if(!/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(page.path)) throw Error('Invalid SEO path');
    const file=resolve(dir,page.path==='/'?'index.html':page.path.slice(1)+'.html');
    mkdirSync(dirname(file),{recursive:true});
    writeFileSync(file,render(template,page));
  }
  writeFileSync(resolve(dir,'spa.html'),render(template,null));
  // Vercel supplies the 404 status for unmatched routes. No client-side catch-all redirect.
  writeFileSync(resolve(dir,'404.html'),'<!doctype html><html lang="en"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Workezzy</title><main style="margin:10vh auto;padding:2rem;max-width:38rem;font:1rem/1.6 system-ui"><h1>Page not found</h1><p>This link may have moved.</p><a href="/">Explore Workezzy products</a> · <a href="/contact">Contact support</a></main></html>');
  writeCrawlerFiles(dir,pages,origin);
}
