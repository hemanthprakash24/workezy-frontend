import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Wallet, Receipt, ShieldCheck, ArrowRight, Users, Clock, KeyRound } from 'lucide-react';
import { agencyApi } from '../../api/agencyApi';
import api from '../../api/client';
import { HireSmartSidebar } from '../../components/HireSmartSidebar';
import { ReferralCodeBox } from '../../components/ReferralCodeBox';

export const CreditsAndBilling: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [wallet, setWallet] = useState<any>(null);
  const [orgSummary, setOrgSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      agencyApi.getCreditsSummary().catch(() => null),
      agencyApi.getWallet().catch(() => null),
      api.get('/organization').catch(() => null),
    ])
      .then(([credRes, walletRes, orgRes]) => {
        if (credRes?.data?.success) setData(credRes.data);
        if (walletRes?.data?.success) setWallet(walletRes.data);
        if (orgRes?.data) setOrgSummary(orgRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const activeRevealPackages = (data?.revealPackages || []).filter((p: any) => p.status === 'active');
  const activeWalletLots = (wallet?.lots || []).filter((l: any) => l.remainingRupees > 0);
  const walletTransactions = wallet?.transactions || [];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-6">
        <HireSmartSidebar />

        <main className="flex-1 min-w-0 space-y-6">
          {/* Page Header */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0F172A]">Credits &amp; Billing</h1>
              <p className="text-xs text-[#64748B] mt-1">
                Organization wallet balance, CV reveal credits, Smart Screening credits, result unlock entitlements, and Workezzy GST invoices.
              </p>
            </div>
            <Link
              to="/agency/services"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 shrink-0"
            >
              Buy Packages <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
              Loading credit entitlements and billing ledger...
            </div>
          ) : (
            <>
              {/* Compact Membership Summary Bar (Separated from Team Management) */}
              {orgSummary && (
                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Users className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900 capitalize">
                        {orgSummary.plan || 'solo'} Membership · {orgSummary.usedSeats ?? 1} / {orgSummary.seats ?? 1} Seats
                      </div>
                      <div className="text-xs text-slate-500">
                        {orgSummary.expiresAt
                          ? `Valid until ${new Date(orgSummary.expiresAt).toLocaleDateString('en-IN')}`
                          : 'Single-seat workspace · Upgrade in Team Management to add colleagues'}
                      </div>
                    </div>
                  </div>
                  <Link
                    to="/agency/team"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 hover:border-indigo-200 transition"
                  >
                    Manage Team &amp; Membership <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}

              {/* Primary Credit & Wallet Entitlements */}
              <ReferralCodeBox product="hiresmart" className="mb-4" />
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600 uppercase">Wallet Balance (INR)</span>
                    <Wallet className="h-4 w-4 text-slate-600" />
                  </div>
                  <p className="text-3xl font-black text-slate-900 mt-2">
                    ₹{(data?.walletBalanceRupees ?? wallet?.balanceRupees ?? 0).toLocaleString('en-IN')}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {data?.pricing?.walletExpiryDays ?? 60}-day credit lot validity ({activeWalletLots.length} active lot{activeWalletLots.length === 1 ? '' : 's'})
                  </p>
                </div>

                <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-700 uppercase">CV Reveal Credits</span>
                    <CreditCard className="h-4 w-4 text-indigo-600" />
                  </div>
                  <p className="text-3xl font-black text-slate-900 mt-2">{data?.availableRevealCredits ?? 0}</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {activeRevealPackages.length} active Talent Search package{activeRevealPackages.length === 1 ? '' : 's'}
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-700 uppercase">Screening Input Credits</span>
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  </div>
                  <p className="text-3xl font-black text-slate-900 mt-2">
                    {data?.screeningSummary?.availableCredits ?? 0}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Shared across Application Screening &amp; Private CV Screening
                  </p>
                </div>

                <div className="rounded-2xl border border-violet-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-violet-700 uppercase">Result Unlock Entitlements</span>
                    <KeyRound className="h-4 w-4 text-violet-600" />
                  </div>
                  <p className="text-3xl font-black text-slate-900 mt-2">
                    {activeRevealPackages.reduce((acc: number, p: any) => acc + Number(p.remainingCredits || 0), 0)}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Per-requirement reveal &amp; RaaS result unlock capacity
                  </p>
                </div>
              </div>

              {/* Active Credit Validity & Expiry */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-indigo-600" /> Credit Expiry &amp; Active Entitlements
                </h2>
                {activeWalletLots.length === 0 && activeRevealPackages.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No active credit lots or reveal packages with expiry dates.{' '}
                    <Link to="/agency/services" className="font-semibold text-indigo-600 hover:underline">
                      Explore HireSmart Services →
                    </Link>
                  </p>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2">
                    {activeWalletLots.map((lot: any, idx: number) => (
                      <div key={lot._id || idx} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs">
                        <div className="font-bold text-slate-900">
                          Wallet Credit Lot · ₹{Number(lot.remainingRupees || 0).toLocaleString('en-IN')} remaining
                        </div>
                        <div className="text-slate-500 mt-0.5">
                          Source: {lot.source || 'topup'} · Expires{' '}
                          {lot.expiresAt ? new Date(lot.expiresAt).toLocaleDateString('en-IN') : 'N/A'}
                        </div>
                      </div>
                    ))}
                    {activeRevealPackages.map((pkg: any, idx: number) => (
                      <div key={pkg._id || idx} className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3.5 text-xs">
                        <div className="font-bold text-slate-900">
                          CV Reveal Pack ({pkg.packageType || 'package'}) · {pkg.remainingCredits} / {pkg.totalCredits} remaining
                        </div>
                        <div className="text-slate-500 mt-0.5">
                          Valid until {pkg.expiresAt ? new Date(pkg.expiresAt).toLocaleDateString('en-IN') : 'Requirement Active'}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Legacy Purchased Slots (shown only when slot gate enabled or legacy slots exist) */}
              {(data?.pricing?.launchControls?.requireSlotForRequirement || (data?.purchasedSlots?.length ?? 0) > 0) && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h2 className="text-sm font-bold text-slate-900 mb-2">
                    Legacy Requirement Slots ({data?.availableSlots ?? 0} available / {data?.purchasedSlots?.length ?? 0} total)
                  </h2>
                  <p className="text-xs text-slate-500">
                    All previously purchased requirement slots remain preserved with original validity.
                  </p>
                </div>
              )}

              {/* Wallet & Screening Transaction History */}
              <div className="grid gap-6 xl:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
                  <h2 className="text-sm font-bold text-slate-900">Wallet Transaction History</h2>
                  {walletTransactions.length === 0 ? (
                    <p className="text-xs text-slate-500">No monetary wallet transactions recorded yet.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                          <tr>
                            <th className="py-2 pr-3">Description</th>
                            <th className="py-2 pr-3">Type</th>
                            <th className="py-2 pr-3">Amount</th>
                            <th className="py-2">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {walletTransactions.slice(0, 20).map((tx: any, i: number) => (
                            <tr key={tx._id || i}>
                              <td className="py-2 pr-3 font-medium text-slate-800">{tx.description || tx.reason || 'Wallet entry'}</td>
                              <td className="py-2 pr-3 uppercase text-[10px] font-bold">{tx.type}</td>
                              <td className="py-2 pr-3 font-semibold">₹{Number(tx.amountRupees || 0).toLocaleString('en-IN')}</td>
                              <td className="py-2 text-slate-500">{tx.createdAt ? new Date(tx.createdAt).toLocaleDateString('en-IN') : '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
                  <h2 className="text-sm font-bold text-slate-900">Screening Credit Ledger</h2>
                  {(data?.screeningHistory?.length ?? 0) === 0 ? (
                    <p className="text-xs text-slate-500">No screening credit consumption recorded yet.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                          <tr>
                            <th className="py-2 pr-3">Channel</th>
                            <th className="py-2 pr-3">Status</th>
                            <th className="py-2 pr-3">Credits</th>
                            <th className="py-2">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {data.screeningHistory.map((item: any) => (
                            <tr key={item._id}>
                              <td className="py-2 pr-3 font-medium text-slate-800">{String(item.purpose).replace(/_/g, ' ')}</td>
                              <td className="py-2 pr-3 uppercase text-[10px] font-bold">{item.status}</td>
                              <td className="py-2 pr-3">{item.credits}</td>
                              <td className="py-2 text-slate-500">{new Date(item.createdAt).toLocaleString('en-IN')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment History & Workezzy GST Invoices */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-indigo-600" /> Payment History &amp; Workezzy GST Invoices
                </h2>
                <p className="text-xs text-slate-500">
                  Platform service invoices issued by Workezzy (separate from agency client placement invoices in Revenue Intelligence).
                </p>
                {(data?.payments?.length ?? 0) === 0 ? (
                  <p className="text-xs text-slate-500">No payments recorded yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                        <tr>
                          <th className="py-2 pr-4">Invoice</th>
                          <th className="py-2 pr-4">Item</th>
                          <th className="py-2 pr-4">Base + GST</th>
                          <th className="py-2 pr-4">Total</th>
                          <th className="py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.payments.map((p: any) => (
                          <tr key={p._id}>
                            <td className="py-2 pr-4 font-mono text-[11px]">{p.invoiceNumber}</td>
                            <td className="py-2 pr-4 capitalize">{String(p.itemType).replace(/_/g, ' ')}</td>
                            <td className="py-2 pr-4">₹{p.amountRupees} + ₹{p.gstAmountRupees}</td>
                            <td className="py-2 pr-4 font-bold">₹{p.totalAmountRupees}</td>
                            <td className="py-2 uppercase text-[10px] font-bold">{p.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};
