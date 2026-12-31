import React, { useEffect, useState } from 'react';
import { HireSmartSidebar } from '../../components/HireSmartSidebar';
import { workezzy3Api, ExchangePlanId } from '../../api/workezzy3Api';
import { paymentApi } from '../../api/paymentApi';
import { ReferralCodeBox } from '../../components/ReferralCodeBox';
import { Handshake, Lock, ShieldCheck, Send, CheckCircle2, XCircle, MessageSquare, AlertTriangle } from 'lucide-react';

export const ExchangePage: React.FC = () => {
  const [catalog, setCatalog] = useState<any>(null);
  const [subscription, setSubscription] = useState<any>(null);
  const [discoverList, setDiscoverList] = useState<any[]>([]);
  const [requests, setRequests] = useState<{ incoming: any[]; outgoing: any[] }>({ incoming: [], outgoing: [] });
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<any>(null);
  const [messageInput, setMessageInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [subscribingPlan, setSubscribingPlan] = useState<ExchangePlanId | null>(null);

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [catRes, subRes] = await Promise.all([
        workezzy3Api.getExchangeCatalog(),
        workezzy3Api.getExchangeSubscription(),
      ]);
      setCatalog(catRes);
      setSubscription(subRes.subscription || null);

      if (catRes.exchangeEnabled && subRes.subscription) {
        const [discRes, reqRes, wsRes] = await Promise.all([
          workezzy3Api.discoverExchangeRequirements().catch(() => ({ requirements: [] })),
          workezzy3Api.getExchangeRequests().catch(() => ({ incoming: [], outgoing: [] })),
          workezzy3Api.getExchangeWorkspaces().catch(() => ({ workspaces: [] })),
        ]);
        setDiscoverList(discRes.requirements || []);
        setRequests({ incoming: reqRes.incoming || [], outgoing: reqRes.outgoing || [] });
        setWorkspaces(wsRes.workspaces || []);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load Workezzy Exchange.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSubscribe = async (planId: ExchangePlanId) => {
    setSubscribingPlan(planId);
    setError(null);
    try {
      const orderRes = await paymentApi.createOrder({ itemType: 'exchange_subscription', packageType: planId });
      const order = orderRes.data;
      if ((window as any).Razorpay && order?.orderId) {
        const rzp = new (window as any).Razorpay({
          key: order.razorpayKeyId,
          order_id: order.orderId,
          amount: Math.round(order.totalAmountRupees * 100),
          currency: 'INR',
          name: 'Workezzy Exchange',
          description: `${planId} monthly subscription`,
          handler: async (resp: any) => {
            await paymentApi.verifyPayment({
              orderId: resp.razorpay_order_id,
              paymentId: resp.razorpay_payment_id,
              signature: resp.razorpay_signature,
              itemType: 'exchange_subscription',
              packageType: planId,
            });
            await loadAll();
          },
        });
        rzp.open();
      } else {
        setError('Payment checkout initialized; complete Razorpay verification to activate.');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to start Exchange subscription checkout.');
    } finally {
      setSubscribingPlan(null);
    }
  };

  const handleSendRequest = async (exchangeRequirementId: string) => {
    setError(null);
    try {
      await workezzy3Api.sendExchangeRequest({ exchangeRequirementId });
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not send Exchange request.');
    }
  };

  const handleRespond = async (requestId: string, action: 'accept' | 'decline') => {
    setError(null);
    try {
      await workezzy3Api.respondExchangeRequest(requestId, { action });
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not update request.');
    }
  };

  const openWorkspace = async (workspaceId: string) => {
    try {
      const detail = await workezzy3Api.getExchangeWorkspaceDetail(workspaceId);
      setActiveWorkspace(detail);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not open workspace.');
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorkspace?.workspace?._id || !messageInput.trim()) return;
    try {
      await workezzy3Api.postExchangeMessage(activeWorkspace.workspace._id, messageInput);
      setMessageInput('');
      await openWorkspace(activeWorkspace.workspace._id);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not send message.');
    }
  };

  const isSubscribed = Boolean(subscription && subscription.status === 'active');

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      <HireSmartSidebar />
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] flex items-center gap-2">
              <Handshake className="h-6 w-6 text-indigo-600" />
              Workezzy Exchange
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1">
              Collaborate with other subscribed agencies while keeping client names private. Every paid plan includes unlimited incoming requests.
            </p>
          </div>
          {isSubscribed && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs text-indigo-900">
              <div className="font-semibold uppercase tracking-wide">{subscription.plan.replace('_', ' ')}</div>
              <div>
                Outgoing used/reserved: {subscription.outgoingRequestsUsed + subscription.outgoingRequestsReserved} / {subscription.outgoingRequestsLimit}
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-700 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!loading && catalog && !catalog.exchangeEnabled && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
            Workezzy Exchange is currently paused by platform administration. Existing subscriptions remain protected.
          </div>
        )}

        {!loading && (!isSubscribed || !catalog?.exchangeEnabled) && (
          <section className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Lock className="h-4 w-4 text-indigo-600" />
                Subscribe to Unlock Workezzy Exchange
              </div>
              <p className="text-xs text-slate-600 mt-1">
                No free tier, trials, or teaser counts. Both agencies must be verified, opted-in, and actively subscribed.
              </p>
              <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                {(catalog?.benefits || []).map((b: string) => (
                  <li key={b} className="flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <ReferralCodeBox product="hiresmart" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(catalog?.plans || []).map((p: any) => (
                <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{p.name}</h3>
                    <div className="mt-2 text-2xl font-extrabold text-indigo-600">
                      ₹{p.monthlyPriceRupees}
                      <span className="text-xs font-normal text-slate-500"> / month + {p.gstRatePercent}% GST</span>
                    </div>
                    <p className="mt-2 text-xs text-slate-600">
                      <strong>{p.outgoingRequestsLimit}</strong> shared outgoing requests / month · Unlimited free incoming requests
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!catalog?.exchangeEnabled || subscribingPlan === p.id}
                    onClick={() => handleSubscribe(p.id)}
                    className="mt-4 w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {subscribingPlan === p.id ? 'Starting checkout...' : `Subscribe — ${p.name}`}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {!loading && isSubscribed && catalog?.exchangeEnabled && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="lg:col-span-2 space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-sm font-bold text-slate-900">Sanitized Partner Mandates (Client-Anonymous)</h2>
                {discoverList.length === 0 ? (
                  <p className="text-xs text-slate-500 mt-2">No open partner mandates available yet.</p>
                ) : (
                  <div className="mt-3 space-y-3">
                    {discoverList.map((item) => (
                      <div key={item._id} className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div>
                          <div className="font-semibold text-sm text-slate-900">{item.sanitizedTitle}</div>
                          <div className="text-xs text-slate-600 mt-0.5">
                            {item.experienceMin}–{item.experienceMax} yrs · {item.location} · Split {item.proposedOwnerSplitPercent}/{item.proposedPartnerSplitPercent}%
                          </div>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2">{item.anonymizedClientSummary}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSendRequest(item._id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 shrink-0"
                        >
                          <Send className="h-3.5 w-3.5" /> Request Collaboration
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-sm font-bold text-slate-900">Incoming &amp; Outgoing Requests (72h Expiry)</h2>
                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-xs font-semibold uppercase text-slate-500">Incoming (Free)</h3>
                    <div className="mt-2 space-y-2">
                      {requests.incoming.length === 0 && <p className="text-xs text-slate-400">No incoming requests.</p>}
                      {requests.incoming.map((r) => (
                        <div key={r._id} className="rounded-xl border border-slate-200 p-3 text-xs space-y-2">
                          <div className="font-semibold text-slate-800">Status: {r.status} · v{r.currentVersion}</div>
                          {['pending', 'countered'].includes(r.status) && (
                            <div className="flex gap-2">
                              <button type="button" onClick={() => handleRespond(r._id, 'accept')} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-white font-semibold">
                                <CheckCircle2 className="h-3 w-3" /> Accept
                              </button>
                              <button type="button" onClick={() => handleRespond(r._id, 'decline')} className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-white font-semibold">
                                <XCircle className="h-3 w-3" /> Decline
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold uppercase text-slate-500">Outgoing (Quota-Controlled)</h3>
                    <div className="mt-2 space-y-2">
                      {requests.outgoing.length === 0 && <p className="text-xs text-slate-400">No outgoing requests.</p>}
                      {requests.outgoing.map((r) => (
                        <div key={r._id} className="rounded-xl border border-slate-200 p-3 text-xs">
                          <div className="font-semibold text-slate-800">Status: {r.status} · v{r.currentVersion}</div>
                          <div className="text-slate-500">Expires: {new Date(r.expiresAt).toLocaleString()}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <aside className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <MessageSquare className="h-4 w-4 text-indigo-600" />
                  Collaboration Workspaces
                </h2>
                <div className="mt-3 space-y-2">
                  {workspaces.length === 0 && <p className="text-xs text-slate-400">No active workspaces yet.</p>}
                  {workspaces.map((ws) => (
                    <button
                      key={ws._id}
                      type="button"
                      onClick={() => openWorkspace(ws._id)}
                      className="w-full text-left rounded-xl border border-slate-200 p-3 text-xs hover:bg-slate-50"
                    >
                      <div className="font-semibold text-slate-900">Split {ws.agreedOwnerSplitPercent}/{ws.agreedPartnerSplitPercent}%</div>
                      <div className="text-slate-500">Status: {ws.status}</div>
                    </button>
                  ))}
                </div>
              </div>

              {activeWorkspace && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                  <div className="text-xs font-bold text-slate-900">Workspace Messages</div>
                  <div className="max-h-48 overflow-y-auto space-y-2">
                    {(activeWorkspace.messages || []).map((m: any) => (
                      <div key={m._id} className="rounded-lg bg-slate-50 p-2 text-xs text-slate-700">{m.body}</div>
                    ))}
                  </div>
                  <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      placeholder="Write sanitized message..."
                      className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                    />
                    <button type="submit" className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white">
                      Send
                    </button>
                  </form>
                </div>
              )}
            </aside>
          </div>
        )}
      </main>
    </div>
  );
};
