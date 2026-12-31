// Single public metadata implementation for the Vite build and the React router.
export const origin = 'https://www.workezzy.co.in';
export const share = origin + '/workezzy-social.png';
const products = {
  '/hiresmart': ['HireSmart', 'BusinessApplication'],
  '/ai-chiefs': ['AI Boardroom', 'BusinessApplication'],
  '/ai-ceo': ['AI CEO', 'BusinessApplication'],
  '/ai-chief-sales-officer': ['AI Chief Sales Officer', 'BusinessApplication'],
  '/cybershield': ['Cyber THaD', 'SecurityApplication']
};
const ref = id => ({'@id':id});
const org = origin + '/#organization', site = origin + '/#website';
export function metadata(page) {
  const title=page?.title || 'Workezzy | Account and Workspace';
  const description=page?.description || 'Workezzy account and workspace.';
  const url=page ? origin+page.path : undefined;
  const robots=page?'index, follow, max-snippet:-1, max-image-preview:large':'noindex, nofollow';
  const alt='Workezzy products — HireSmart, AI Boardroom and Cyber THaD';
  return {title,url,names:{
    description,robots,
    'twitter:card':page?'summary_large_image':undefined,
    'twitter:title':page?.title,'twitter:description':page?.description,
    'twitter:image':page?share:undefined,'twitter:image:alt':page?alt:undefined
  },properties:{
    'og:type':page?'website':undefined,'og:site_name':page?'Workezzy':undefined,
    'og:url':url,'og:title':page?.title,'og:description':page?.description,
    'og:image':page?share:undefined,'og:image:alt':page?alt:undefined
  }};
}
export function buildSchema(page,pages) {
  const url=origin+page.path;
  const orgInfo={'@type':'Organization','@id':org,name:'Workezzy',url:origin+'/',
    logo:origin+'/workezzy-logo.png',description:pages.find(p=>p.path==='/').description,
    areaServed:{'@type':'Country',name:'India'},
    knowsAbout:['Intelligent Recruitment Software','AI Business Management','Cybersecurity and Scam Prevention'],
    contactPoint:{'@type':'ContactPoint',contactType:'customer support',url:origin+'/contact',availableLanguage:['en','hi','ta','ml','te','kn']}};
  const founder=pages.find(p=>p.path==='/about')?.founder;
  if(typeof founder==='string' && founder.trim()) orgInfo.founder={'@type':'Person',name:founder};
  const graph=[orgInfo,{'@type':'WebSite','@id':site,name:'Workezzy',url:origin+'/',inLanguage:'en-IN',publisher:ref(org),about:ref(org)}];
  const questions=page.faqs??page.faq??[];
  const pageType={'/about':'AboutPage','/contact':'ContactPage'}[page.path] || 'WebPage';
  const item={'@type':questions.length?'FAQPage':pageType,'@id':url+'#webpage',
    name:page.title,url,description:page.description,isPartOf:ref(site),publisher:ref(org),about:ref(org)};
  graph.push(item);
  if(page.path!=='/') {
    const paths=['/'];
    if(['/ai-ceo','/ai-chief-sales-officer'].includes(page.path)) paths.push('/ai-chiefs');
    paths.push(page.path);
    item.breadcrumb=ref(url+'#breadcrumbs');
    graph.push({'@type':'BreadcrumbList','@id':url+'#breadcrumbs',itemListElement:paths.map((path,i)=>({
      '@type':'ListItem',position:i+1,name:i?pages.find(p=>p.path===path).heading:'Workezzy',item:origin+path
    }))});
  }
  const mainProducts=['/hiresmart','/ai-chiefs','/cybershield'];
  const paths=page.path==='/'?mainProducts:products[page.path]?[page.path]:[];
  const links=[];
  for(const path of paths) {
    const p=pages.find(entry=>entry.path===path);
    if(!p) continue;
    const [name,applicationCategory]=products[path];
    const id=origin+path+'#software';
    graph.push({'@type':'SoftwareApplication','@id':id,name,url:origin+path,applicationCategory,
      operatingSystem:'Web Browser',description:p.description,publisher:ref(org),provider:ref(org),
      ...(mainProducts.includes(path)?{}:{isPartOf:ref(origin+'/ai-chiefs#software')})});
    links.push(ref(id));
  }
  if(links.length) item.about=page.path==='/'?[ref(org),...links]:links[0];
  const offers=(page.offers??[]).map((offer,i)=>{
    if(!Number.isFinite(offer.price)||offer.price<=0 || !offer.name) throw Error('Invalid public offer on '+page.path);
    return {'@type':'Product','@id':url+'#package-'+(i+1),name:offer.name,brand:ref(org),url,
      offers:{'@type':'Offer',price:offer.price,priceCurrency:'INR',url,seller:ref(org)}};
  });
  graph.push(...offers);
  if(questions.length) item.mainEntity=questions.map(({question,answer})=>({
    '@type':'Question',name:question,acceptedAnswer:{'@type':'Answer',text:answer}
  }));
  else if(offers.length) item.mainEntity=offers.map(o=>ref(o['@id']));
  else if(links.length===1) item.mainEntity=links[0];
  else if(page.path==='/about') item.mainEntity=ref(org);
  return {'@context':'https://schema.org','@graph':graph};
}
