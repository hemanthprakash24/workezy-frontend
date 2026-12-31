import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  CheckCircle2,
  Eye,
  Layers,
  Package,
  Save,
  Send,
  Shield,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  BillingPeriod,
  DivisionId,
  formatInr,

  PACKAGE_CATEGORIES,

  PackageCategory,
  PackageStatus,

  syncPricingFromDiscounted,
  syncPricingFromPercent,

  WORK_DIVISIONS,

} from '../../data/workezzyCatalog';
import { packagesApi, type CatalogProductOption, type ServerBundle } from '../../api/packagesApi';

const STEPS = [
  { num: 1, label: 'Info' },
  { num: 2, label: 'Select Products' },
  { num: 3, label: 'Configure Entitlements' },
  { num: 4, label: 'Pricing' },
  { num: 5, label: 'Availability' },
  { num: 6, label: 'Customer Preview' },
  { num: 7, label: 'Save / Publish / Archive' },
] as const;

export const PackageBuilderPage: React.FC = () => {
  const [step, setStep] = useState<number>(1);
  const [catalog,setCatalog]=useState<ServerBundle[]>([]);
  const [options,setOptions]=useState<CatalogProductOption[]>([]);
  const [notice,setNotice]=useState('');
  const [busy,setBusy]=useState(false);
  const [loaded,setLoaded]=useState(false);
  const [error,setError]=useState('');
  const [editing,setEditing]=useState<ServerBundle|null>(null);
  const [name,setName]=useState('');
  const [code,setCode]=useState('');
  const [category,setCategory]=useState<PackageCategory>('Shop');
  const [tagline,setTagline]=useState('');
  const [description,setDescription]=useState('');
  const [badge,setBadge]=useState('');
  const [selectedProductIds,setSelectedProductIds]=useState<string[]>([]);
  const [referencePrices,setReferencePrices]=useState<Record<string,number>>({});
  const [billingPeriod,setBillingPeriod]=useState<BillingPeriod>('Annual');
  const [discountedPriceInr,setDiscountedPriceInr]=useState(0);
  const [availabilityNote,setAvailabilityNote]=useState('');
  const [commercialApproved,setCommercialApproved]=useState(false);
  const [discountPercent,setDiscountPercent]=useState(0);

  const refresh=async()=>{
    try {
      const data=await packagesApi.adminList();
      setCatalog(data.packages);setOptions(data.options);setLoaded(true);setError('');
    } catch(e:any){setLoaded(false);setError(e?.response?.data?.message||'Could not load server catalogue. Retry before editing packages.');}
  };
  useEffect(()=>{void refresh();},[]);
  const selectedProducts=useMemo(()=>options.filter(p=>selectedProductIds.includes(p.id)),[options,selectedProductIds]);
  const regularPriceInr=selectedProducts.reduce((a,p)=>a+(referencePrices[p.id]||0),0);
  useEffect(()=>{
    const next=syncPricingFromPercent(regularPriceInr,discountPercent);setDiscountedPriceInr(next.discountedPriceInr);
  },[regularPriceInr]);
  const selectedDivisions = useMemo<DivisionId[]>(() => {
    const set = new Set<DivisionId>();
    selectedProducts.forEach((p) => set.add(p.division));
    return Array.from(set);
  }, [selectedProducts]);

  const savingsInr = Math.max(0, regularPriceInr - discountedPriceInr);

  const toggleProduct=(productId:string)=>{
    setSelectedProductIds(prev=>prev.includes(productId)?prev.filter(x=>x!==productId):[...prev,productId]);
  };
  const handleDiscountedChange=(val:number)=>{
    const synced=syncPricingFromDiscounted(regularPriceInr,val);setDiscountedPriceInr(synced.discountedPriceInr);setDiscountPercent(synced.discountPercent);
  };
  const handlePercentChange=(val:number)=>{
    const synced=syncPricingFromPercent(regularPriceInr,val);setDiscountedPriceInr(synced.discountedPriceInr);setDiscountPercent(synced.discountPercent);
  };
  const editPackage=(pkg:ServerBundle)=>{
    if(pkg.status==='archived')return;
    setEditing(pkg);setName(pkg.name);setCode(pkg.code);setCategory(pkg.category);setTagline(pkg.tagline);setDescription(pkg.description);
    setBadge(pkg.badge||'');setAvailabilityNote(pkg.availabilityNote||'');
    setSelectedProductIds(pkg.products.map(p=>p.productId));setReferencePrices(pkg.referencePrices);setBillingPeriod(pkg.billingPeriod);
    setDiscountedPriceInr(pkg.discountedPriceInr);setDiscountPercent(pkg.discountPercent);setCommercialApproved(pkg.commercialApproved);setStep(1);setNotice('');
  };
  const reset=()=>{
    setEditing(null);setName('');setCode('');setCategory('Shop');setTagline('');setDescription('');setBadge('');
    setAvailabilityNote('');setSelectedProductIds([]);setReferencePrices({});setBillingPeriod('Annual');
    setDiscountedPriceInr(0);setDiscountPercent(0);setCommercialApproved(false);setStep(1);
  };
  const changeStatus=async(id:string,status:'published'|'archived')=>{
    if(busy||!loaded)return;setBusy(true);setError('');setNotice('');
    try {const updated=status==='published'?await packagesApi.publish(id):await packagesApi.archive(id);setNotice(updated.name+' '+status+'.');await refresh();}
    catch(e:any){setError(e?.response?.data?.message||'Package update failed.');}finally{setBusy(false);}
  };
  const commitPackage=async(targetStatus:PackageStatus)=>{
    if(busy||!loaded)return;
    setError('');setNotice('');
    if(targetStatus==='archived'){if(editing)await changeStatus(editing.id,'archived');else setError('Save the package before archiving.');return;}
    if(!name.trim()||!code.trim()||!selectedProducts.length){setError('Enter package name, immutable code and choose at least one product.');return;}
    if(selectedProducts.some(p=>!p.billingPeriods.includes(billingPeriod.toLowerCase())||!Number.isFinite(referencePrices[p.id])||referencePrices[p.id]<=0)){
      setError('Choose a supported billing period and positive reference price for every selected product.');return;
    }
    if(targetStatus==='published'&&!commercialApproved){setError('Confirm commercial approval before publishing.');return;}
    setBusy(true);
    try {
      const saved=await packagesApi.save({packageCode:code.trim().toLowerCase(),packageName:name.trim(),shortDescription:tagline,fullDescription:description,targetCustomerType:category,
        badge,availabilityNote,commercialApproved,billingPeriod:billingPeriod.toLowerCase(),discountedSellingPricePaise:Math.round(discountedPriceInr*100),
        items:selectedProducts.map(p=>({division:p.division,serviceCode:p.id,label:p.name,quantity:1,regularPricePaise:Math.round(referencePrices[p.id]*100)}))},editing?.id,editing?.version);
      setEditing(saved);
      if(targetStatus==='published') { const published=await packagesApi.publish(saved.id);setEditing(published); }
      setNotice(saved.name+(targetStatus==='published'?' published. Checkout remains gated until verified.':' saved as draft.'));
      await refresh();
    }catch(e:any){setError(e?.response?.data?.message||'Package could not be saved. Retry.');await refresh();}finally{setBusy(false);}
  };
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Commercial Management Navigation */}
      <nav
        aria-label="Commercial Management Navigation"
        className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:px-8"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
            <Shield className="h-4 w-4 text-purple-600" aria-hidden="true" />
            <span>Commercial Management</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <Link to="/admin" className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-700 hover:bg-slate-50">
              Super Admin Console
            </Link>
            <Link to="/admin/packages" className="rounded-lg bg-purple-600 px-3 py-1.5 text-white">
              Package Builder
            </Link>
            <Link to="/admin/ai-chiefs-pricing" className="rounded-lg border border-slate-200 bg-white px-4 py-1.5 text-slate-700 hover:bg-slate-50">AI Boardroom Pricing</Link>
            <Link to="/admin/cybershield" className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-700 hover:bg-slate-50">
              Cyber THaD Management
            </Link>
            <Link to="/admin/growth" className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-700 hover:bg-slate-50">
              <span className="inline-flex items-center gap-1"><TrendingUp className="h-3.5 w-3.5" /> Growth Command</span>
            </Link>
            <Link to="/packages" className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-indigo-700 hover:bg-indigo-100">
              View Public Packages
            </Link>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Super Admin Package Builder
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              Create, price, preview, and publish cross-division Workezzy combination packages in 7 steps.
            </p>
          </div>
          <div className="flex gap-2"><button type="button" disabled={busy} onClick={reset} className="rounded-lg border px-3 py-2 text-xs">New Package</button><button type="button" disabled={busy} onClick={()=>void refresh()} className="rounded-lg border px-3 py-2 text-xs">Refresh Server Catalogue</button></div>
          {error && <p role="alert" className="text-red-700 text-sm">{error}</p>}
          {!loaded && !error && <p role="status">Loading server catalogue...</p>}
          {notice && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800">
              {notice}
            </div>
          )}
        </header>

        {/* 7-Step Stepper */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Package builder steps">
          {STEPS.map((s) => (
            <button
              key={s.num}
              type="button"
              role="tab"
              aria-selected={step === s.num}
              onClick={() => setStep(s.num)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                step === s.num
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {s.num}. {s.label}
            </button>
          ))}
        </div>

        {/* Step Content */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
          {step === 1 && (
            <section aria-label="Step 1: Info" className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block text-xs font-bold text-slate-700">
                Package Name
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-normal"
                />
              </label>
              <label className="block text-xs font-bold text-slate-700">
                Package Code
                <input
                  type="text"
                  value={code}
                  disabled={Boolean(editing)}
                  onChange={(e) => setCode(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-normal"
                />
              </label>
              <label className="block text-xs font-bold text-slate-700">
                Category
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PackageCategory)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-normal bg-white"
                >
                  {PACKAGE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-bold text-slate-700">
                Badge Label
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-normal"
                />
              </label>
              <label className="block text-xs font-bold text-slate-700 md:col-span-2">
                Tagline
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-normal"
                />
              </label>
              <label className="block text-xs font-bold text-slate-700 md:col-span-2">
                Description
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-normal"
                />
              </label>
            </section>
          )}

          {step === 2 && (
            <section aria-label="Step 2: Select Products" className="space-y-4">
              <h2 className="text-base font-extrabold text-slate-900">
                Select Products Across Cyber THaD, AI Boardroom &amp; HireSmart
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(['cybershield', 'ai_chiefs', 'hiresmart'] as DivisionId[]).map((divId) => (
                  <div key={divId} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                      {WORK_DIVISIONS[divId].name}
                    </p>
                    {options.filter((p) => p.division === divId).map((prod) => (
                      <label key={prod.id} className="flex items-start gap-2 text-xs text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedProductIds.includes(prod.id)}
                          onChange={() => toggleProduct(prod.id)}
                          className="mt-0.5"
                        />
                        <span>{prod.name}</span>
                      </label>
                    ))}
                  </div>
                ))}
              </div>
            </section>
          )}

          {step === 3 && (
            <section aria-label="Step 3: Configure Entitlements" className="space-y-4">
              <h2 className="text-base font-extrabold text-slate-900">Configure Product Entitlements</h2>
              {selectedProducts.length === 0 ? (
                <p className="text-xs text-slate-500">Select at least one product in Step 2.</p>
              ) : (
                <div className="space-y-3">
                  {selectedProducts.map((prod) => (
                    <div key={prod.id} className="rounded-xl border border-slate-200 p-3">
                      <p className="text-xs font-bold">{prod.name} ({WORK_DIVISIONS[prod.division].shortName})</p>
                      <p className="mt-1 text-xs text-slate-600">{prod.defaultEntitlement}; periods: {prod.billingPeriods.join(', ')}. {prod.checkoutReady ? 'Native checkout-supported SKU (subject to mode and current quote).' : 'Review-only SKU: live mixed-product activation is not supported.'}</p>
                      <label className="block mt-2 text-xs font-bold">
                        Product reference price (INR, before GST)
                        <input type="number" min={1} step="0.01" value={referencePrices[prod.id]??''}
                          onChange={e=>setReferencePrices(prev=>({...prev,[prod.id]:Number(e.target.value)}))}
                          className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-normal" />
                      </label>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {step === 4 && (
            <section aria-label="Step 4: Pricing" className="space-y-4">
              <h2 className="text-base font-extrabold text-slate-900">
                Pricing &amp; Live Regular / Discounted / Discount% Sync
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <label className="block text-xs font-bold text-slate-700">
                  Regular Price (INR)
                  <input
                    type="number"
                    min={0}
                    aria-label="Regular Price"
                    value={regularPriceInr}
                    readOnly
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-normal"
                  />
                </label>
                <label className="block text-xs font-bold text-slate-700">
                  Discounted Price (INR)
                  <input
                    type="number"
                    min={0}
                    aria-label="Discounted Price"
                    value={discountedPriceInr}
                    onChange={(e) => handleDiscountedChange(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-normal"
                  />
                </label>
                <label className="block text-xs font-bold text-slate-700">
                  Discount (%)
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.01"
                    aria-label="Discount Percent"
                    value={discountPercent}
                    onChange={(e) => handlePercentChange(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-normal"
                  />
                </label>
                <label className="block text-xs font-bold text-slate-700">
                  Billing Period
                  <select
                    value={billingPeriod}
                    onChange={(e) => setBillingPeriod(e.target.value as BillingPeriod)}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-normal bg-white"
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                    <option value="Annual">Annual</option>
                  </select>
                </label>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-bold text-emerald-900">
                Live Summary: Regular {formatInr(regularPriceInr)} → Discounted {formatInr(discountedPriceInr)} · Save{' '}
                {formatInr(savingsInr)} ({discountPercent}% off) / {billingPeriod}
              </div>
            </section>
          )}

          {step === 5 && (
            <section aria-label="Step 5: Availability" className="space-y-4">
              <h2 className="text-base font-extrabold text-slate-900">Availability &amp; Eligibility</h2>
              <label className="block text-xs font-bold text-slate-700">
                Availability Note
                <input
                  type="text"
                  value={availabilityNote}
                  onChange={(e) => setAvailabilityNote(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-normal"
                />
              </label>
            </section>
          )}

          {step === 6 && (
            <section aria-label="Step 6: Customer Preview" className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-700">
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>Customer Preview (as shown on /packages)</span>
              </div>
              <div className="max-w-md rounded-3xl border border-slate-200 bg-slate-50 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-indigo-50 border border-indigo-200 px-3 py-0.5 text-[11px] font-bold text-indigo-800">
                    {category}
                  </span>
                  {badge && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      <Sparkles className="h-3 w-3" /> {badge}
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900">{name}</h3>
                  <p className="mt-1 text-xs text-slate-600">{description}</p>
                </div>
                <div className="rounded-2xl bg-white border border-slate-200 p-4">
                  <span className="text-xs line-through text-slate-400 mr-2">{formatInr(regularPriceInr)}</span>
                  <span className="text-2xl font-extrabold text-slate-900">{formatInr(discountedPriceInr)}</span>
                  <span className="text-xs text-slate-500"> / {billingPeriod}</span>
                  <p className="mt-1 text-xs font-bold text-emerald-700">
                    Save {formatInr(savingsInr)} ({discountPercent}% off)
                  </p>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {selectedProducts.map((p) => (
                    <li key={p.id} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span>{p.name} — {p.defaultEntitlement}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {step === 7 && (
            <section aria-label="Step 7: Save, Publish, or Archive" className="space-y-4">
              <h2 className="text-base font-extrabold text-slate-900">Save Draft, Publish, or Archive</h2>
              <p className="text-xs text-slate-600">
                Publishing your approved package makes it visible on the public <Link to="/packages" className="text-indigo-600 font-bold underline">/packages</Link> catalog.
              </p>
              <label className="flex gap-2 items-start text-xs"><input type="checkbox" checked={commercialApproved} onChange={e=>setCommercialApproved(e.target.checked)} /> I commercially approve this catalogue offer. Only supported AI Boardroom combinations can use online payment, subject to current checkout mode and server quote; all other combinations are review-only.</label>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={busy || !loaded} onClick={() => void commitPackage('draft')}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
                >
                  <Save className="h-4 w-4" aria-hidden="true" /> Save Draft
                </button>
                <button
                  type="button"
                  disabled={busy || !loaded} onClick={() => void commitPackage('published')}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <Send className="h-4 w-4" aria-hidden="true" /> Publish Package
                </button>
                <button
                  type="button"
                  disabled={busy || !loaded} onClick={() => void commitPackage('archived')}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-900 cursor-pointer"
                >
                  <Archive className="h-4 w-4" aria-hidden="true" /> Archive
                </button>
              </div>
            </section>
          )}

          {/* Step Footer Navigation */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={step <= 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              ← Previous Step
            </button>
            <button
              type="button"
              disabled={step >= 7}
              onClick={() => setStep((s) => Math.min(7, s + 1))}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white disabled:opacity-40 cursor-pointer"
            >
              Next Step →
            </button>
          </div>
        </div>

        {/* Existing Catalog Overview */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Package className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Managed Packages ({catalog.length})
            </h2>
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Layers className="h-3.5 w-3.5" /> Draft / Published / Archived
            </span>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {catalog.map((pkg) => (
              <div key={pkg.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-900">
                    {pkg.name}{' '}
                    <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                      {pkg.status}
                    </span>
                  </p>
                  <p className="text-slate-500">
                    {pkg.category} · {pkg.billingPeriod} · Regular {formatInr(pkg.regularPriceInr)} →{' '}
                    {formatInr(pkg.discountedPriceInr)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" disabled={busy || pkg.status === 'archived'} onClick={()=>editPackage(pkg)} className="rounded-lg border px-2.5 py-1 font-bold">Edit</button>
                  <button
                    type="button"
                    disabled={busy || pkg.status === 'archived' || pkg.status === 'published' || !pkg.commercialApproved} onClick={() => void changeStatus(pkg.id,'published')}
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                  >
                    Publish
                  </button>
                  <button
                    type="button"
                    disabled={busy || pkg.status === 'archived'} onClick={() => void changeStatus(pkg.id,'archived')}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Archive
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
