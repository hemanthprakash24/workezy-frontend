import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

export function writeCrawlerFiles(dir,pages,origin){
 const write=(name,content)=>writeFileSync(resolve(dir,name),content.trimEnd()+'\n');
 const focus=['/','/about','/hiring','/hiresmart','/ai-chiefs','/ai-ceo','/ai-chief-sales-officer','/cybershield','/pricing','/downloads','/contact','/faq'];
 const list=focus.map(path=>pages.find(p=>p.path===path)).filter(Boolean);
 const line=p=>'- ['+p.heading+']('+origin+p.path+'): '+p.description;
 const summary='# Workezzy\n\n> '+pages[0].description+'\n\nOfficial entity: Workezzy (spelled with two z\'s; '+origin+'/) — an Indian technology company offering three independent software products: HireSmart, AI Boardroom, and Cyber THaD.\n\n## Company and products\n\n'+
  list.map(line).join('\n')+'\n\n## Other public resources\n\n'+pages.filter(p=>!focus.includes(p.path)).map(line).join('\n');
 write('llms.txt',summary);
 write('llms-full.txt',summary+'\n\n'+list.map(p=>['## '+p.heading,origin+p.path,p.description,
  ...(p.sections||[]).map(s=>'### '+s.heading+'\n\n'+s.text),
  ...(p.faqs||[]).map(q=>'### '+q.question+'\n\n'+q.answer)].join('\n\n')).join('\n\n'));
 const lastmod=new Date().toISOString().slice(0,10);
 const urls=pages.map(({path})=>{
  if(!/^\/[a-z0-9/-]*$/.test(path)||path.includes('//')||/^\/(admin|agency|candidate|api|my-products|app)(\/|$)/.test(path))throw Error('Unsafe sitemap path '+path);
  return '<url><loc>'+origin+path+'</loc><lastmod>'+lastmod+'</lastmod></url>';
 });
 write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.join('\n')+'\n</urlset>');
}
