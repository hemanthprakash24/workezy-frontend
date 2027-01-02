import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pages,render,origin} from './generate-seo.mjs';
const template=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('public route manifest uses unique canonical titles and descriptions',()=>{
 assert.equal(new Set(pages.map(p=>p.path)).size,pages.length);
 assert.equal(new Set(pages.map(p=>p.title)).size,pages.length);
 assert.equal(new Set(pages.map(p=>p.description)).size,pages.length);
 for(const p of pages){assert.match(p.title,/Workezzy/);const html=render(template,p);assert.ok(html.includes('href="'+origin+p.path+'"'));assert.match(html,/<h1>/);assert.match(html,/<meta name="robots" content="index, follow/);assert.match(html,/workezzy-route-jsonld/);assert.ok(!html.includes('@type":"JobPosting'));}
});
test('unknown and private SPA default cannot be indexed and has no public canonical',()=>{
 const html=render(template,null);assert.match(html,/noindex, nofollow/);assert.ok(!html.includes('rel="canonical"'));assert.ok(!html.includes('application/ld+json'));assert.match(html,/<div id="root"><\/div>/);
});
test('public route rewrites match generated output and exclude static assets',()=>{
 const config=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));for(const p of pages){const rule=config.rewrites.find(r=>r.source===p.path);assert.equal(rule?.destination,p.path==='/'?'/index.html':p.path+'.html');}
 assert.equal(config.rewrites.at(-1).destination,'/spa.html');assert.match(config.rewrites.at(-1).source,/xml\|txt/);
 const fallback=new RegExp('^'+config.rewrites.at(-1).source+'$');
 for(const path of ['/app','/agency/services','/agency/my-work','/my-work','/work/invite','/ai-chiefs/invite','/admin','/candidate','/cybershield/dashboard','/ai-chiefs/login'])assert.ok(fallback.test(path));
 assert.ok(!fallback.test('/nonexistent-public-page'));
});
test('the static entity graph and crawler files agree with the public catalog',()=>{
 const types=new Set();
 for(const page of pages){
  const html=render(template,page);
  const graph=JSON.parse(html.match(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/s)[1])['@graph'];
  for(const node of graph){
   types.add(node['@type']);
   if(node['@type']==='FAQPage')assert.deepEqual(node.mainEntity.map(q=>q.acceptedAnswer.text),page.faqs.map(q=>q.answer));
   if(node['@type']==='Product'){assert.equal(node.offers.priceCurrency,'INR');assert.ok(html.includes(node.offers.price.toFixed(2)))}
  }
  if(page.path==='/'){
   assert.deepEqual(graph.filter(n=>n['@type']==='SoftwareApplication').map(n=>n.name).sort(),['AI Boardroom','Cyber THaD','HireSmart']);
   assert.ok(graph.every(n=>n['@type']!=='SoftwareApplication'||n.operatingSystem==='Web Browser'));
   const org=graph.find(n=>n['@type']==='Organization');
   assert.equal(org?.name,'Workezzy');
   assert.equal(org?.url,origin+'/');
  }
  if(page.path==='/about'){
   const about=graph.find(n=>n['@type']==='AboutPage');
   assert.equal(about?.mainEntity?.['@id'],origin+'/#organization');
  }
 }
 for(const t of ['FAQPage','BreadcrumbList','Product','Organization','WebSite','SoftwareApplication'])assert.ok(types.has(t));
 for(const f of ['sitemap.xml','llms.txt','llms-full.txt'])assert.equal(readFileSync('dist/'+f,'utf8').replaceAll('\r',''),readFileSync('public/'+f,'utf8').replaceAll('\r',''));
});
test('compiled route HTML is present and sitemap includes only approved routes',()=>{
 const dist=resolve('dist');
 const locations=[...readFileSync(resolve(dist,'sitemap.xml'),'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>x[1]);assert.deepEqual(locations,pages.map(p=>origin+p.path));
 for(const page of pages){const html=readFileSync(resolve(dist,page.path==='/'?'index.html':page.path.slice(1)+'.html'),'utf8');assert.ok(html.includes('href="'+origin+page.path+'"'));assert.ok(!html.includes('SEO_HEAD_START'));assert.ok(html.includes(page.heading));}
 assert.doesNotMatch(readFileSync(resolve(dist,'sitemap.xml'),'utf8'),/<lastmod>/);
 assert.match(readFileSync(resolve(dist,'spa.html'),'utf8'),/noindex, nofollow/);
});
