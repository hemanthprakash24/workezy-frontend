import {Link, useLocation} from 'react-router-dom';
import pages from '../seo-pages.json';

const destinations = [
  ['/hiresmart','HireSmart'], ['/ai-chiefs','AI Boardroom'], ['/ai-ceo','AI CEO'],
  ['/ai-chief-sales-officer','AI Chief Sales Officer'], ['/cybershield','Cyber THaD'],
  ['/pricing','Pricing'], ['/downloads','Downloads'], ['/about','About'], ['/contact','Contact'], ['/faq','FAQ']
];

export function PublicGuide(){
  const {pathname} = useLocation();
  const page = pages.find(p => p.path === pathname.replace(/\/$/,''));
  if(!page) return null;
  const questions = page.faqs;
  return <article className="bg-slate-50">
    <header className="bg-slate-950 text-white">
      <div className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
        <Link to={questions ? '/' : '/ai-chiefs'} className="font-semibold text-indigo-200 hover:underline">{questions?'Workezzy':'AI Boardroom'}</Link>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">{page.heading}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-200">{page.description}</p>
        {!questions && <Link to="/ai-chiefs" className="mt-6 inline-block rounded-xl bg-white px-5 py-3 font-semibold text-indigo-800">Compare AI Boardroom plans</Link>}
      </div>
    </header>
    {questions && <div className="mx-auto max-w-5xl divide-y divide-slate-200 px-5 py-6">
      {questions.map(({question,answer})=><section key={question} className="py-5">
        <h2 className="text-lg font-bold text-slate-900">{question}</h2>
        <p className="mt-2 max-w-3xl break-words leading-7 text-slate-700">{answer}</p>
      </section>)}
    </div>}
  </article>
}

export function ProductNotes(){
  const {pathname} = useLocation();
  const page = pages.find(p=>p.path === (pathname.replace(/\/$/,'')||'/'));
  if(!page?.sections) return null;
  return <div className="border-t border-slate-200 bg-white">
    <div className="mx-auto max-w-5xl px-5 py-9">
      <div className={'grid gap-6 '+(page.sections.length===3?'md:grid-cols-3':'sm:grid-cols-2')}>
        {page.sections.map(({heading,text})=><section key={heading}>
          <h2 className="text-base font-bold text-slate-950">{heading}</h2>
          <p className="mt-2 break-words text-sm leading-6 text-slate-700">{text}</p>
        </section>)}
      </div>
      <nav aria-label="Explore Workezzy" className={'flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-indigo-700 '+(page.sections.length?'mt-7 border-t border-slate-200 pt-5':'')}>
        {destinations.filter(([url])=>url!==page.path).map(([url,name])=><Link key={url} className="hover:underline" to={url}>{name}</Link>)}
      </nav>
    </div>
  </div>
}
