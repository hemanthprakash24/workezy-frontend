import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bot, Briefcase, Layers, Package, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { DivisionId, WORK_DIVISIONS } from '../data/workezzyCatalog';
import { useAuthStore } from '../store/authStore';

interface MyProductsPageProps {
  purchasedDivisions?: DivisionId[];
}

const PURCHASED_DIVISIONS_STORAGE_KEY = 'workezzy_purchased_divisions';

function resolvePurchasedDivisions(
  propDivisions?: DivisionId[],
  role?: string,
): DivisionId[] {
  if (propDivisions) return propDivisions;

  try {
    if (typeof window !== 'undefined') {
      const raw =
        window.sessionStorage?.getItem(PURCHASED_DIVISIONS_STORAGE_KEY) ??
        window.localStorage?.getItem(PURCHASED_DIVISIONS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (d): d is DivisionId => d === 'cybershield' || d === 'ai_chiefs' || d === 'hiresmart',
          );
        }
      }
    }
  } catch {}

  if (role === 'super_admin') {
    return ['cybershield', 'ai_chiefs', 'hiresmart'];
  }
  if (role === 'agency_admin' || role === 'recruiter') {
    return ['hiresmart'];
  }
  return [];
}

const DIVISION_ICON: Record<DivisionId, React.ElementType> = {
  cybershield: ShieldCheck,
  ai_chiefs: Bot,
  hiresmart: Briefcase,
};

export const MyProductsPage: React.FC<MyProductsPageProps> = ({ purchasedDivisions }) => {
  const { user, isAuthenticated } = useAuthStore();

  const activeDivisions = useMemo(
    () => resolvePurchasedDivisions(purchasedDivisions, user?.role),
    [purchasedDivisions, user?.role],
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <SeoHead
        title="My Products — Workezzy Product Switcher"
        description="Neutral product switcher for your purchased Workezzy divisions: CyberShield AI, AI Chiefs, and HireSmart."
        canonicalPath="/my-products"
      />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <header className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Workezzy Product Switcher</span>
              </div>
              <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900">
                My Products
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {isAuthenticated && user
                  ? `Signed in as ${user.fullName || user.email}. Open any of your purchased Workezzy divisions below.`
                  : 'Access your purchased Workezzy divisions in their dedicated, neutral workspaces.'}
              </p>
            </div>
            <Link
              to="/packages"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100 transition"
            >
              <Package className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Browse Workezzy Packages
            </Link>
          </div>
        </header>

        {activeDivisions.length > 0 ? (
          <section aria-label="Purchased divisions" className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {activeDivisions.map((divId) => {
              const meta = WORK_DIVISIONS[divId];
              const Icon = DIVISION_ICON[divId];
              return (
                <article
                  key={divId}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-800">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        Purchased
                      </span>
                    </div>
                    <h2 className="mt-4 text-xl font-extrabold text-slate-900">{meta.name}</h2>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{meta.description}</p>
                  </div>
                  <Link
                    to={meta.workspacePath}
                    className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white hover:bg-slate-800 transition"
                  >
                    Open {meta.shortName} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </section>
        ) : (
          <section className="rounded-3xl border border-slate-200 bg-white p-8 text-center space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">No Active Division Selected Yet</h2>
            <p className="mx-auto max-w-xl text-xs sm:text-sm text-slate-600">
              Your workspace stays completely neutral — we only show the divisions you have purchased. Explore our divisions or sign in to view your active subscriptions.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/cybershield"
                className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
              >
                Explore CyberShield AI
              </Link>
              <Link
                to="/ai-chiefs"
                className="rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-amber-700 transition"
              >
                Explore AI Chiefs
              </Link>
              <Link
                to="/hiresmart"
                className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 transition"
              >
                Explore HireSmart
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
