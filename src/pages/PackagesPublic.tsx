import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, Package, Sparkles } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { FaqAccordion, type FaqItem } from '../components/ui/DesignSystem';



const PACKAGE_FAQS: FaqItem[] = [
  {
    q: 'Are package prices and discounts fixed?',
    a: 'All published packages reflect Super Admin configured regular and discounted INR pricing with transparent savings.',
  },
  {
    q: 'Can I switch or upgrade my bundle later?',
    a: 'You can contact support for custom enterprise bundles. Online bundle checkout opens only after independent product activation is verified.',
  },
];
import {
  formatInr,

  PACKAGE_CATEGORIES,
  PackageCategory,
  WORK_DIVISIONS,
  WorkezzyPackage,
} from '../data/workezzyCatalog';
import { packagesApi } from '../api/packagesApi';

interface PackagesPublicProps {
  initialPackages?: WorkezzyPackage[];
}

export const PackagesPublic: React.FC<PackagesPublicProps> = ({ initialPackages }) => {
  const [searchParams] = useSearchParams();
  const initialCatParam = searchParams.get('category');
  const validInitialCat =
    initialCatParam && (PACKAGE_CATEGORIES as readonly string[]).includes(initialCatParam)
      ? (initialCatParam as PackageCategory)
      : 'All';
  const [selectedCategory, setSelectedCategory] = useState<'All' | PackageCategory>(validInitialCat);
  const [payingPkgId, setPayingPkgId] = useState<string | null>(null);
  const [payFeedback, setPayFeedback] = useState<string | null>(null);



  const [serverPackages,setServerPackages]=useState<WorkezzyPackage[]>([]);
  const [loading,setLoading]=useState(!initialPackages);
  const [catalogError,setCatalogError]=useState('');
  useEffect(()=>{
    if(initialPackages)return;
    let cancelled=false;
    setLoading(true);
    packagesApi.publicList().then(rows=>{if(!cancelled){setServerPackages(rows);setLoading(false);}})
      .catch(()=>{if(!cancelled){setCatalogError('Catalogue temporarily unavailable. Please try again later.');setLoading(false);}});
    return ()=>{cancelled=true;};
  },[initialPackages]);

  const handlePayPackage=async(pkg:WorkezzyPackage)=>{
    setPayingPkgId(pkg.id);setPayFeedback('Checking the current server quote...');
    try{
      const quote=await packagesApi.quote(pkg.id);
      setPayFeedback(pkg.name+' - INR '+(quote.totalPayablePaise/100).toFixed(2)+' inclusive of GST. '+quote.checkoutReason);
    }catch(e:any){setPayFeedback(e?.response?.data?.message||'Server quote unavailable. No payment has been taken.');}
  };
  const allPackages=useMemo(()=>(initialPackages??serverPackages).filter(p=>p.status==='published'),[initialPackages,serverPackages]);
  const filteredPackages = useMemo(() => {
    if (selectedCategory === 'All') return allPackages;
    return allPackages.filter((pkg) => pkg.category === selectedCategory);
  }, [allPackages, selectedCategory]);

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A] min-h-screen">
      <SeoHead
        title="Workezzy Packages — Combination Bundles & Savings"
        description="Compare published Workezzy combination packages across Personal, Family, Shop, Manufacturing, Enterprise, Recruitment, and AI Leadership."
        canonicalPath="/packages"
      />

      {/* Corporate Gradient Header */}
      <section className="bg-gradient-to-br from-[#10162F] via-[#1E2554] to-[#4C1D95] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/35 bg-indigo-500/15 px-3.5 py-1 text-xs font-bold text-indigo-200">
            <Package className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Workezzy Combination Packages</span>
          </div>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight">
            Packages Built for Life &amp; Business
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-300">
            Bundle Cyber THaD, AI Chiefs, and HireSmart with transparent regular vs discounted pricing, configured bundle savings, and clear billing periods.
          </p>
        </div>
      </section>

      {/* Category Filter Bar */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Package categories">
          {(['All', ...PACKAGE_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Package Cards */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {payFeedback && (
          <div className="mb-6 rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-900">
            {payFeedback}
          </div>
        )}
        {loading ? (<p role="status" className="p-6">Loading approved packages...</p>) : catalogError ? (<p role="alert" className="p-6 text-red-700">{catalogError}</p>) : filteredPackages.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No published packages in the {selectedCategory} category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPackages.map((pkg) => {
              const savingsInr = Math.max(0, pkg.regularPriceInr - pkg.discountedPriceInr);
              return (
                <article
                  key={pkg.id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-indigo-50 border border-indigo-200 px-3 py-0.5 text-[11px] font-bold text-indigo-800">
                        {pkg.category}
                      </span>
                      {pkg.badge && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                          <Sparkles className="h-3 w-3" aria-hidden="true" /> {pkg.badge}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-4 text-xl font-extrabold text-slate-900">{pkg.name}</h2>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{pkg.description}</p>

                    {/* Pricing Block */}
                    <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <div>
                          <span className="text-xs text-slate-400 line-through mr-2">
                            {formatInr(pkg.regularPriceInr)}
                          </span>
                          <span className="text-2xl font-extrabold text-slate-900">
                            {formatInr(pkg.discountedPriceInr)}
                          </span>
                        </div>
                        <span className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                          {pkg.billingPeriod}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs font-bold text-emerald-700">
                        Save {formatInr(savingsInr)} ({pkg.discountPercent.toFixed(0)}% off)
                      </p>
                    </div>

                    {/* Divisions */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {pkg.divisions.map((divId) => (
                        <span
                          key={divId}
                          className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                        >
                          {WORK_DIVISIONS[divId].shortName}
                        </span>
                      ))}
                    </div>

                    {/* Entitlements */}
                    <ul className="mt-4 space-y-2 text-xs text-slate-700">
                      {pkg.products.map((prod) => (
                        <li key={prod.productId} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>
                            <strong className="text-slate-900">{prod.name}</strong> — {prod.entitlement}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      aria-expanded={payingPkgId === pkg.id}
                      onClick={() => handlePayPackage(pkg)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#6246EA] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#5237D6] transition cursor-pointer disabled:opacity-60"
                    >
                      <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                      {`Review ${formatInr(pkg.discountedPriceInr)} plan`}
                    </button>
                    <Link
                      to="/my-products"
                      className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                    >
                      My Products
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Side-by-Side Comparison */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs overflow-x-auto">
          <h2 className="text-xl font-extrabold text-slate-900 mb-4">Package Comparison</h2>
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider">
                <th className="py-3 pr-4">Package</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Divisions</th>
                <th className="py-3 pr-4">Billing Period</th>
                <th className="py-3 pr-4">Regular Price</th>
                <th className="py-3 pr-4">Discounted Price</th>
                <th className="py-3">You Save</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPackages.map((pkg) => {
                const savingsInr = Math.max(0, pkg.regularPriceInr - pkg.discountedPriceInr);
                return (
                  <tr key={pkg.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-4 font-bold text-slate-900">{pkg.name}</td>
                    <td className="py-3 pr-4 text-slate-700">{pkg.category}</td>
                    <td className="py-3 pr-4 text-slate-700">
                      {pkg.divisions.map((d) => WORK_DIVISIONS[d].shortName).join(' + ')}
                    </td>
                    <td className="py-3 pr-4 text-slate-700">{pkg.billingPeriod}</td>
                    <td className="py-3 pr-4 line-through text-slate-400">{formatInr(pkg.regularPriceInr)}</td>
                    <td className="py-3 pr-4 font-extrabold text-slate-900">{formatInr(pkg.discountedPriceInr)}</td>
                    <td className="py-3 font-bold text-emerald-700">{formatInr(savingsInr)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Packages FAQ & Support */}
      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8 space-y-6">
        <h2 className="text-2xl font-extrabold text-slate-900 text-center">Packages FAQ</h2>
        <FaqAccordion items={PACKAGE_FAQS} />
        <div className="text-center text-xs text-slate-500">
          Looking for a custom multi-division plan?{' '}
          <Link to="/contact" className="font-bold text-[#6246EA] hover:underline">
            Contact Support
          </Link>
        </div>
      </section>
    </div>
  );
};
