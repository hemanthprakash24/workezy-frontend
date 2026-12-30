import React, { useMemo, useState } from 'react';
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
  loadPackagesCatalog,
  PACKAGE_CATEGORIES,
  PACKAGE_PRODUCT_OPTIONS,
  PackageCategory,
  PackageStatus,
  savePackagesCatalog,
  syncPricingFromDiscounted,
  syncPricingFromPercent,
  syncPricingFromRegular,
  WORK_DIVISIONS,
  WorkezzyPackage,
} from '../../data/workezzyCatalog';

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
  const [catalog, setCatalog] = useState<WorkezzyPackage[]>(() => loadPackagesCatalog());
  const [notice, setNotice] = useState<string>('');

  // Draft builder state
  const [name, setName] = useState('MSME Protect & Grow');
  const [code, setCode] = useState('msme-protect-grow');
  const [category, setCategory] = useState<PackageCategory>('Shop');
  const [tagline, setTagline] = useState('CyberShield Shop defense + AI Chief Sales Officer.');
  const [description, setDescription] = useState(
    'Complete digital protection and AI sales leadership for MSMEs and growing shops.',
  );
  const [badge, setBadge] = useState('Bundle Savings');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>(['cs-shop', 'ac-cso']);
  const [entitlements, setEntitlements] = useState<Record<string, string>>({
    'cs-shop': '5 seats · 10 devices · UPI/Tally guard',
    'ac-cso': '1 sales command seat · Client DNA',
  });
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>('Annual');
  const [regularPriceInr, setRegularPriceInr] = useState<number>(50000);
  const [discountedPriceInr, setDiscountedPriceInr] = useState<number>(37500);
  const [discountPercent, setDiscountPercent] = useState<number>(25);
  const [availabilityNote, setAvailabilityNote] = useState('Available for all Indian MSMEs & shops');

  const selectedProducts = useMemo(
    () => PACKAGE_PRODUCT_OPTIONS.filter((p) => selectedProductIds.includes(p.id)),
    [selectedProductIds],
  );

  const selectedDivisions = useMemo<DivisionId[]>(() => {
    const set = new Set<DivisionId>();
    selectedProducts.forEach((p) => set.add(p.division));
    return Array.from(set);
  }, [selectedProducts]);

  const savingsInr = Math.max(0, regularPriceInr - discountedPriceInr);

  const toggleProduct = (productId: string, defaultEntitlement: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
    setEntitlements((prev) =>
      prev[productId] ? prev : { ...prev, [productId]: defaultEntitlement },
    );
  };

  const handleRegularChange = (val: number) => {
    const synced = syncPricingFromRegular(val, discountPercent);
    setRegularPriceInr(synced.regularPriceInr);
    setDiscountedPriceInr(synced.discountedPriceInr);
    setDiscountPercent(synced.discountPercent);
  };

  const handleDiscountedChange = (val: number) => {
    const synced = syncPricingFromDiscounted(regularPriceInr, val);
    setRegularPriceInr(synced.regularPriceInr);
    setDiscountedPriceInr(synced.discountedPriceInr);
    setDiscountPercent(synced.discountPercent);
  };

  const handlePercentChange = (val: number) => {
    const synced = syncPricingFromPercent(regularPriceInr, val);
    setRegularPriceInr(synced.regularPriceInr);
    setDiscountedPriceInr(synced.discountedPriceInr);
    setDiscountPercent(synced.discountPercent);
  };

  const commitPackage = (targetStatus: PackageStatus) => {
    const pkg: WorkezzyPackage = {
      id: `pkg-${code || Date.now()}`,
      code: code || `pkg-${Date.now()}`,
      name: name.trim() || 'Untitled Package',
      category,
      tagline,
      description,
      divisions: selectedDivisions.length ? selectedDivisions : ['cybershield'],
      products: selectedProducts.map((p) => ({
        productId: p.id,
        name: p.name,
        division: p.division,
        entitlement: entitlements[p.id] || p.defaultEntitlement,
      })),
      billingPeriod,
      regularPriceInr,
      discountedPriceInr,
      discountPercent,
      status: targetStatus,
      badge: badge.trim() || undefined,
      availabilityNote,
    };

    const next = [pkg, ...catalog.filter((c) => c.code !== pkg.code)];
    setCatalog(next);
    savePackagesCatalog(next);
    setNotice(
      targetStatus === 'published'
        ? `Published "${pkg.name}" to /packages.`
        : targetStatus === 'archived'
        ? `Archived "${pkg.name}".`
        : `Saved "${pkg.name}" as draft.`,
    );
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
            <Link to="/admin/cybershield" className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-700 hover:bg-slate-50">
              CyberShield Management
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
                Select Products Across CyberShield, AI Chiefs &amp; HireSmart
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(['cybershield', 'ai_chiefs', 'hiresmart'] as DivisionId[]).map((divId) => (
                  <div key={divId} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                      {WORK_DIVISIONS[divId].name}
                    </p>
                    {PACKAGE_PRODUCT_OPTIONS.filter((p) => p.division === divId).map((prod) => (
                      <label key={prod.id} className="flex items-start gap-2 text-xs text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedProductIds.includes(prod.id)}
                          onChange={() => toggleProduct(prod.id, prod.defaultEntitlement)}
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
                    <label key={prod.id} className="block text-xs font-bold text-slate-700">
                      {prod.name} ({WORK_DIVISIONS[prod.division].shortName})
                      <input
                        type="text"
                        value={entitlements[prod.id] ?? prod.defaultEntitlement}
                        onChange={(e) =>
                          setEntitlements((prev) => ({ ...prev, [prod.id]: e.target.value }))
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-normal"
                      />
                    </label>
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
                    onChange={(e) => handleRegularChange(Number(e.target.value))}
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
                      <span>{p.name} — {entitlements[p.id] ?? p.defaultEntitlement}</span>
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
                Publishing makes this package immediately visible on the public <Link to="/packages" className="text-indigo-600 font-bold underline">/packages</Link> catalog.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => commitPackage('draft')}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
                >
                  <Save className="h-4 w-4" aria-hidden="true" /> Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => commitPackage('published')}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <Send className="h-4 w-4" aria-hidden="true" /> Publish Package
                </button>
                <button
                  type="button"
                  onClick={() => commitPackage('archived')}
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
                  <button
                    type="button"
                    onClick={() => {
                      const next = catalog.map((c) => (c.id === pkg.id ? { ...c, status: 'published' as const } : c));
                      setCatalog(next);
                      savePackagesCatalog(next);
                    }}
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                  >
                    Publish
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = catalog.map((c) => (c.id === pkg.id ? { ...c, status: 'archived' as const } : c));
                      setCatalog(next);
                      savePackagesCatalog(next);
                    }}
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
