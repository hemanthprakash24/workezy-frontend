// Run once after production verification. The root-level IndexNow proof is intentionally public.
import {readFileSync,readdirSync} from 'node:fs';
import {pages,origin} from './generate-seo.mjs';
const filename=readdirSync('public').find(f=>/^[0-9a-f]{32}\.txt$/.test(f));
if (!filename)throw Error('Missing site ownership proof');
const key=readFileSync('public/'+filename,'utf8').trim();
const keyLocation=origin+'/'+filename;
const get=async url=>{
 const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(20000)});
 if(!res.ok)throw Error(url+' returned '+res.status);
 return res.text();
};
if ((await get(keyLocation)).trim()!==key||filename!==key+'.txt')throw Error('Verify production proof first');
const sitemap=await get(origin+'/sitemap.xml');
const urlList=pages.filter(p=>p.sections?.length||p.faqs?.length).map(p=>origin+p.path);
for(const url of urlList){
 if(!sitemap.includes('<loc>'+url+'</loc>')||!(await get(url)).includes('rel="canonical" href="'+url+'"'))throw Error('Unverified '+url);
}
if(!process.argv.includes('--submit'))console.log(urlList);
else {
 const res=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host:new URL(origin).host,key,keyLocation,urlList})});
 console.log('IndexNow',res.status,urlList.length,await res.text());
 if(![200,202].includes(res.status))process.exitCode=1;
}
