import { OrganizationPanel } from '../../components/OrganizationPanel';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Wallet, Receipt, ShieldCheck, ArrowRight } from 'lucide-react';
import { agencyApi } from '../../api/agencyApi';
import { HireSmartSidebar } from '../../components/HireSmartSidebar';

export const CreditsAndBilling: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    agencyApi
      .getCreditsSummary()
      .then((res) => {
        if (res.data?.success) setData(res.data);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl flex flex-col lg:flex-row gap-6">
        <HireSmartSidebar />

        <div className="flex-1 min-w-0 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0F172A]">Credits &amp; Billing</h1>
              <p className="text-xs text-[#64748B] mt-1">
                Separate CV reveal entitlements, common Smart Screening credits, monetary wallet, and GST invoices.
              </p>
            </div>
            <Link
              to="/agency/services"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
            >
              Buy Packages <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <OrganizationPanel />
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
              Loading credit entitlements and billing ledger...
            </div>
          ) : (
            <>
              {/* Separate Balances */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-700 uppercase">CV Reveal Credits</span>
                    <CreditCard className="h-4 w-4 text-indigo-600" />
                  </div>
                  <p className="text-3xl font-black text-slate-900 mt-2">{data?.availableRevealCredits ?? 0}</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Valid across {data?.revealPackages?.filter((p: any) => p.status === 'active').length ?? 0} active Talent Search package(s)
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-700 uppercase">Smart Screening Credits</span>
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  </div>
                  <p className="text-3xl font-black text-slate-900 mt-2">
                    {data?.screeningSummary?.availableCredits ?? 0}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Common balance for Application Screening &amp; Private CV Screening
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600 uppercase">Wallet Balance (INR)</span>
                    <Wallet className="h-4 w-4 text-slate-600" />
                  </div>
                  <p className="text-3xl font-black text-slate-900 mt-2">
                    ₹{(data?.walletBalanceRupees ?? 0).toLocaleString()}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {data?.pricing?.walletExpiryDays ?? 60}-day credit lot validity
                  </p>
                </div>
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

              {/* Screening Consumption History */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
                <h2 className="text-sm font-bold text-slate-900">Recent Screening Credit Ledger</h2>
                {(data?.screeningHistory?.length ?? 0) === 0 ? (
                  <p className="text-xs text-slate-500">No screening credit consumption recorded yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                        <tr>
                          <th className="py-2 pr-4">Channel</th>
                          <th className="py-2 pr-4">Status</th>
                          <th className="py-2 pr-4">Credits</th>
                          <th className="py-2">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.screeningHistory.map((item: any) => (
                          <tr key={item._id}>
                            <td className="py-2 pr-4 font-medium text-slate-800">{String(item.purpose).replace(/_/g, ' ')}</td>
                            <td className="py-2 pr-4 uppercase text-[10px] font-bold">{item.status}</td>
                            <td className="py-2 pr-4">{item.credits}</td>
                            <td className="py-2 text-slate-500">{new Date(item.createdAt).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Payment History & GST Invoices */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-indigo-600" /> Payment History &amp; GST Invoices
                </h2>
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
                            <td className="py-2 pr-4">{String(p.itemType).replace(/_/g, ' ')}</td>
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
        </div>
      </div>
    </div>
  );
};
