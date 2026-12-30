import { readFileSync,writeFileSync,mkdirSync } from 'node:fs';
import { resolve,dirname } from 'node:path';
export const origin='https://www.workezzy.co.in';
export const pages=JSON.parse(readFileSync(new URL('../src/seo-pages.json',import.meta.url),'utf8'));
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=path=>origin+path;
const organization={'@type':'Organization','@id':origin+'/#organization',name:'Workezzy',url:origin+'/',logo:origin+'/workezzy-logo.png',description:pages[0].description};
const website={'@type':'WebSite','@id':origin+'/#website',name:'Workezzy',url:origin+'/',publisher:{'@id':organization['@id']}};
export function schema(page){return {'@context':'https://schema.org','@graph':[organization,website,{'@type':'WebPage','@id':url(page.path)+'#webpage',name:page.title,url:url(page.path),description:page.description,isPartOf:{'@id':website['@id']},about:{'@id':organization['@id']}},...(page.path==='/'?[{'@type':'FAQPage',mainEntity:[{'@type':'Question',name:'What is Workezzy?',acceptedAnswer:{'@type':'Answer',text:pages[0].description}}]}]:[])]};}
export function render(template,page){
 const title=page?.title||'Workezzy | Account and Workspace';
 const description=page?.description||'Workezzy account and workspace.';
 const canonical=page?'<link rel="canonical" href="'+url(page.path)+'">':'';
 const robots=page?'index, follow, max-snippet:-1, max-image-preview:large':'noindex, nofollow';
 const metadata='<title>'+escape(title)+'</title><meta name="description" content="'+escape(description)+'"><meta name="robots" content="'+robots+'">'+canonical+
 (page?'<meta property="og:type" content="website"><meta property="og:site_name" content="Workezzy"><meta property="og:url" content="'+url(page.path)+'"><meta property="og:title" content="'+escape(title)+'"><meta property="og:description" content="'+escape(description)+'"><meta property="og:image" content="'+origin+'/workezzy-logo.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+escape(title)+'"><meta name="twitter:description" content="'+escape(description)+'"><script id="workezzy-route-jsonld" type="application/ld+json">'+JSON.stringify(schema(page)).replace(/</g,'\\u003c')+'</script>':'');
 const links=pages.filter(p=>p.path!==page?.path).map(p=>'<li><a href="'+p.path+'">'+escape(p.heading)+'</a></li>').join('');
 const body=page?'<main style="max-width:64rem;margin:2rem auto;padding:1.5rem"><h1>'+escape(page.heading)+'</h1><p>'+escape(description)+'</p><p>Official Workezzy website: <a href="/">www.workezzy.co.in</a></p>'+(page.path==='/'?'<section><h2>What is Workezzy?</h2><p>'+escape(description)+'</p></section>':'')+'<nav aria-label="Workezzy public pages"><h2>Explore Workezzy</h2><ul>'+links+'</ul></nav></main>':'';
 return template.replace(/<!-- SEO_HEAD_START -->[\s\S]*?<!-- SEO_HEAD_END -->/,metadata).replace('<div id="root"></div>','<div id="root">'+body+'</div>');
}
export function generate(dir){
 const template=readFileSync(resolve(dir,'index.html'),'utf8');
 if(!template.includes('<!-- SEO_HEAD_START -->'))throw new Error('SEO template marker missing');
 for(const page of pages){
 const file=resolve(dir,page.path==='/'?'index.html':page.path.slice(1)+'.html');
 mkdirSync(dirname(file),{recursive:true});writeFileSync(file,render(template,page));
 }
 writeFileSync(resolve(dir,'spa.html'),render(template,null));
 writeFileSync(resolve(dir,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(p=>'<url><loc>'+url(p.path)+'</loc></url>').join('\n')+'\n</urlset>\n');
 const llms='# Workezzy\n\n> '+pages[0].description+'\n\nOfficial canonical website: '+origin+'/\n\n## Public pages\n'+pages.map(p=>'- ['+p.heading+']('+url(p.path)+'): '+p.description).join('\n')+'\n';
 writeFileSync(resolve(dir,'llms.txt'),llms);
 writeFileSync(resolve(dir,'llms-full.txt'),llms);
}
