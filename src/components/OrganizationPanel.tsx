import React, { useEffect, useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CheckCircle2, Mail, ShieldCheck, UserPlus, Users, AlertCircle } from 'lucide-react';
import api from '../api/client';
import {startRazorpayCheckout,retryRazorpayVerification} from '../utils/razorpayCheckout';
import type {VerifyPaymentParams} from '../api/paymentApi';

type OrgMember = {
  userId: string;
  fullName?: string;
  email: string;
  role: string;
  active: boolean;
  spend: boolean;
};

type PendingInvite = {
  _id: string;
  email: string;
  role: string;
  createdAt?: string;
  expiresAt?: string;
};

type SeatConfig = {
  freeSeatsPerOrg: number;
  pricePerAdditionalSeatRupees: number;
  includedServicesPerPaidSeat: number;
  eligiblePackageTypes: string[];
  benefitValidityDays: number;
  maxOrganizationSeats: number;
  billingIntervalDays: number;
};
type SeatQuote = {
  totalSeats: number; freeSeats: number; paidSeats:number; includedServices:number;
  basePriceRupees:number; gstRatePercent:number; gstAmountRupees:number; totalPayableRupees:number;
};
type QuoteResult={quote:SeatQuote;checkoutEnabled:boolean;blockedReason?:string};
const inr=(n:number)=>n.toLocaleString('en-IN',{style:'currency',currency:'INR'});
type OrgState = {
  organizationName?: string;
  verificationStatus?: string;
  walletBalanceRupees?: number;
  plan?: string;
  seats?: number;
  usedSeats?: number;
  availableSeats?: number;
  expiresAt?: string;
  graceExpiresAt?: string;
  nextPlan?: string;
  role?: string;
  userId?: string;
  permissions?: string[];
  members?: OrgMember[];
  pendingInvitations?: PendingInvite[];
  membership?: {config:SeatConfig;gstRatePercent:number;enabled:boolean;checkoutEnabled:boolean};
  review?: string;
  teamsFeatureEnabled?: boolean;
  enabled?: boolean;
};

const field = 'min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900';
const button = 'rounded-lg bg-indigo-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50';
const roles = ['recruiter', 'manager', 'administrator', 'finance'];

export function AcceptInvitation() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function accept(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    try {
      await api.post('/organization/accept', Object.fromEntries(new FormData(form)));
      form.reset();
      setMessage('Invitation accepted. Sign in to continue.');
    } catch (err: any) {
      setMessage(
        err?.response?.data?.message || 'Invitation unavailable. Check the code and seat availability.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={accept} className="mx-auto my-16 grid max-w-md gap-4 rounded-xl border bg-white p-6">
      <h1 className="text-xl font-bold">Join a HireSmart team</h1>
      <input
        className={field}
        aria-label="Invitation code"
        name="token"
        required
        placeholder="Invitation code"
        autoComplete="off"
      />
      <input
        className={field}
        aria-label="Full name"
        name="fullName"
        required
        placeholder="Full name"
      />
      <input
        className={field}
        aria-label="New password"
        name="password"
        type="password"
        required
        minLength={12}
        placeholder="New password (12+ characters)"
        autoComplete="new-password"
      />
      <button className={button} disabled={busy}>
        Join team
      </button>
      <p role="status">{message}</p>
      <Link to="/agency/login" className="text-sm font-medium text-indigo-600 hover:underline">
        Sign in
      </Link>
    </form>
  );
}

export const OrganizationPanel: React.FC = () => {
  const [org, setOrg] = useState<OrgState | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('recruiter');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [selectedSeats,setSelectedSeats]=useState<number>(2);
  const [seatQuote,setSeatQuote]=useState<QuoteResult|null>(null);
  const [policyAccepted,setPolicyAccepted]=useState(false);
  const [paymentRetry,setPaymentRetry]=useState<VerifyPaymentParams|null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/organization');
      setOrg(res.data);
      setSelectedSeats(Math.max(res.data.seats??1,(res.data.membership?.config?.freeSeatsPerOrg??1)+1));
      setSeatQuote(null);
      setPolicyAccepted(false);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Team information unavailable.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  async function change(path: string, data: object) {
    if (busy) return;
    setBusy(true);
    setStatus('');
    setError('');
    try {
      await api.request({
        method: path.startsWith('members/') ? 'patch' : 'post',
        url: '/organization/' + path,
        data,
      });
      setStatus('Team update saved.');
      await load();
    } catch (err: any) {
      setError(
        err?.response?.data?.message || 'Unable to confirm the change. Refresh to verify.'
      );
    } finally {
      setBusy(false);
    }
  }

  if (loading && !org) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
        Loading team and workspace details...
      </div>
    );
  }

  if (!org) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error || 'Organization workspace details are unavailable.'}
      </div>
    );
  }

  const permissions = org.permissions || [];
  const canManage = permissions.includes('manage');
    const totalSeats = Number(org.seats ?? 1);
  const members = org.members || [];
  const pendingInvites = org.pendingInvitations || [];
  const usedSeats = Number(org.usedSeats ?? Math.max(1, members.filter((m) => m.active).length));
  const availableSeats = Number(
    org.availableSeats ?? Math.max(0, totalSeats - usedSeats - pendingInvites.length)
  );
  const isSolo = totalSeats <= 1;
  const planLabel=isSolo?'Free (1 seat)':totalSeats+'-seat';
  const teamsEnabled = Boolean(org.enabled);
  const canInviteNow = canManage && teamsEnabled && availableSeats > 0 && org.review === 'verified';

  let inviteBlockReason = '';
  if (!canManage) {
    inviteBlockReason = 'Only the workspace owner or administrator can invite or manage team members.';
  } else if (isSolo) {
    inviteBlockReason =
      'Your workspace has one seat. Purchase additional seats to invite team members.';
  } else if (!teamsEnabled) {
    inviteBlockReason =
      'Multi-seat invitations are currently paused at workspace configuration level. Contact support or Super Admin to enable team invitations.';
  } else if (org.review !== 'verified') {
    inviteBlockReason =
      'Organization verification must be completed before sending external team invitations.';
  } else if (org.expiresAt && new Date(org.expiresAt)<=new Date()) {
    inviteBlockReason='Renew your membership before inviting additional team members.';
  } else if (availableSeats <= 0) {
    inviteBlockReason = `All ${totalSeats} seats are currently occupied or reserved by pending invitations. Upgrade your plan or suspend an inactive member to free a seat.`;
  }



  const reviewSeats=async()=>{
    if(busy || paymentRetry)return;
    setBusy(true);setStatus('');setError('');setSeatQuote(null);setPolicyAccepted(false);
    try{
      const res=await api.get('/organization/membership/quote',{params:{seats:selectedSeats}});
      setSeatQuote(res.data);
    }catch(err:any){setError(err?.response?.data?.message||'Unable to review seat membership.');}
    finally{setBusy(false);}
  };
  const paymentSuccess=async()=>{
    setPaymentRetry(null);setBusy(false);setStatus('Seat membership verified.');await load();
  };
  const paymentError=(message:string,retry?:VerifyPaymentParams)=>{
    setError(message);setPaymentRetry(retry??null);setBusy(false);
  };
  const paySeats=async()=>{
    if(busy||!seatQuote?.checkoutEnabled||!policyAccepted||paymentRetry)return;
    setBusy(true);setError('');setStatus('');
    await startRazorpayCheckout({
      orderParams:{itemType:'seat_membership',quantity:seatQuote.quote.totalSeats,
        policyAccepted:true,policyVersion:'v1.0-2026-12-15'},
      description:'HireSmart membership: '+seatQuote.quote.totalSeats+' total seats',
      onSuccess:paymentSuccess,onError:paymentError,onCancel:()=>setBusy(false)
    });
  };
  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canInviteNow) return;
    await change('invitations', { email: email.trim(), role });
    setEmail('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Workspace Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {org.organizationName || 'Workezzy Organization'}
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Workspace role:{' '}
                <span className="font-semibold capitalize text-slate-800">{org.role || 'owner'}</span> ·
                Verification:{' '}
                <span className="font-semibold capitalize text-slate-800">
                  {org.verificationStatus || org.review || 'pending'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold capitalize text-indigo-700">
              {planLabel} Membership
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              {usedSeats} / {totalSeats} Seats Used
            </span>
          </div>
        </div>

        {/* 4 Summary Metrics */}
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
            <div className="text-xs font-medium text-slate-500">Current Membership</div>
            <div className="mt-1 text-xl font-bold capitalize text-slate-900">{planLabel}</div>
            <div className="mt-1 text-xs text-slate-500">
              {org.expiresAt
                ? `Valid until ${new Date(org.expiresAt).toLocaleDateString('en-IN')}`
                : 'Single-seat workspace'}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
            <div className="text-xs font-medium text-slate-500">Used Seats</div>
            <div className="mt-1 text-xl font-bold text-slate-900">
              {usedSeats} of {totalSeats}
            </div>
            <div className="mt-1 text-xs text-slate-500">Active workspace members</div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
            <div className="text-xs font-medium text-slate-500">Available Seats</div>
            <div className="mt-1 text-xl font-bold text-slate-900">{availableSeats}</div>
            <div className="mt-1 text-xs text-slate-500">
              {isSolo
                ? 'Upgrade required to add members'
                : `${pendingInvites.length} pending invite(s)`}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
            <div className="text-xs font-medium text-slate-500">Organization Wallet</div>
            <div className="mt-1 text-xl font-bold text-slate-900">
              {org.walletBalanceRupees===undefined?'Not permitted':inr(org.walletBalanceRupees)}
            </div>
            <div className="mt-1 text-xs text-slate-500">Shared RaaS wallet balance</div>
          </div>
        </div>

        {/* Permissions Badges */}
        {permissions.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-slate-500">Your permissions:</span>
            {permissions.map((perm) => (
              <span
                key={perm}
                className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-medium capitalize text-emerald-700"
              >
                <ShieldCheck className="h-3 w-3" /> {perm}
              </span>
            ))}
          </div>
        )}

        {teamsEnabled && org.role !== 'owner' && (
          <div className="mt-4">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (confirm('Accept a pending ownership transfer?')) {
                  void change('transfer/confirm', {});
                }
              }}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Accept ownership transfer
            </button>
          </div>
        )}
      </div>

      {/* Feedback */}
      {status && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{status}</span>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Invite Team Member + Solo/Seat Notice */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-indigo-600" />
            <h3 className="text-base font-bold text-slate-900">Invite Team Member</h3>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Available seats: {availableSeats}
          </span>
        </div>

        {inviteBlockReason && (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {inviteBlockReason}
          </div>
        )}

        <form onSubmit={handleInvite} className="mt-4 grid gap-3 sm:grid-cols-[1fr_180px_auto]">
          <div>
            <label htmlFor="invite-email" className="mb-1 block text-xs font-semibold text-slate-700">
              Colleague Work Email
            </label>
            <input
              id="invite-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="colleague@agency.com"
              disabled={!canInviteNow || busy}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-500"
            />
          </div>
          <div>
            <label htmlFor="invite-role" className="mb-1 block text-xs font-semibold text-slate-700">
              Workspace Role
            </label>
            <select
              id="invite-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              disabled={!canInviteNow || busy}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-500"
            >
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={!canInviteNow || busy}
              className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 sm:w-auto"
            >
              {busy ? 'Sending...' : 'Send Invitation'}
            </button>
          </div>
        </form>
      </div>

      {/* Existing Team Members */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-600" />
            <h3 className="text-base font-bold text-slate-900">Team Members ({members.length})</h3>
          </div>
          <span className="text-xs text-slate-500">Roles &amp; wallet spend access</span>
        </div>

        {members.length === 0 ? (
          <div className="py-6 text-center text-sm text-slate-500">
            No member records visible for your current role.
          </div>
        ) : (
          <div className="mt-4 space-y-2">
            {members.map((m) => {
              const isSelf = m.userId === org.userId || m.role === 'owner';
              const canEditMember = canManage && teamsEnabled && !isSelf;
              return (
                <div
                  key={m.userId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 px-4 py-3 text-sm"
                >
                  <div>
                    <div className="font-semibold text-slate-900">
                      {m.fullName || m.email}{' '}
                      {m.userId === org.userId && (
                        <span className="text-xs font-normal text-indigo-600">(You)</span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500">{m.email}</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700">
                      {m.role}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        m.active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {m.active ? 'Active' : 'Suspended'}
                    </span>
                    {canEditMember && (
                      <>
                        <select
                          aria-label={`Role for ${m.email}`}
                          value={m.role}
                          disabled={busy}
                          onChange={(e) => void change('members/' + m.userId, { role: e.target.value })}
                          className="rounded-md border border-slate-300 px-2 py-1 text-xs"
                        >
                          {roles.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void change('members/' + m.userId, { active: !m.active })}
                          className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          {m.active ? 'Suspend' : 'Activate'}
                        </button>
                        {org.role === 'owner' && (
                          <>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void change('members/' + m.userId, { spend: !m.spend })
                              }
                              className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              {m.spend ? 'Remove spending' : 'Allow spending'}
                            </button>
                            <button
                              type="button"
                              disabled={busy || !m.active}
                              onClick={() => {
                                if (confirm('Offer ownership to ' + m.email + '?')) {
                                  void change('transfer', { userId: m.userId });
                                }
                              }}
                              className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              Offer ownership
                            </button>
                          </>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Pending Invitations */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Mail className="h-5 w-5 text-indigo-600" />
          <h3 className="text-base font-bold text-slate-900">
            Pending Invitations ({pendingInvites.length})
          </h3>
        </div>
        {pendingInvites.length === 0 ? (
          <div className="py-5 text-sm text-slate-500">
            No pending invitations.{' '}
            {isSolo
              ? 'Upgrade from Solo to invite team members.'
              : 'Send an invitation above to add colleagues.'}
          </div>
        ) : (
          <div className="mt-3 space-y-2">
            {pendingInvites.map((inv) => (
              <div
                key={inv._id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
              >
                <div>
                  <span className="font-medium text-slate-900">{inv.email}</span>
                  <span className="ml-2 rounded bg-indigo-50 px-2 py-0.5 text-xs font-semibold capitalize text-indigo-700">
                    {inv.role}
                  </span>
                </div>
                <span className="text-xs text-slate-500">
                  {inv.expiresAt
                    ? `Expires ${new Date(inv.expiresAt).toLocaleDateString('en-IN')}`
                    : 'Pending'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Seat-based HireSmart membership — checkout uses the server quote. */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="text-base font-bold text-slate-900">HireSmart Seat Membership</h3>
          <p className="text-xs text-slate-500">One independent HireSmart workspace. Select the number of seats you need; included services renew each paid billing period.</p>
        </div>
        {org.membership ? (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-xs text-slate-500">Free seats</div>
                <strong>{org.membership.config.freeSeatsPerOrg}</strong>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-xs text-slate-500">Each additional seat</div>
                <strong>{inr(org.membership.config.pricePerAdditionalSeatRupees)} + GST</strong>
                <div className="text-xs text-slate-500">per {org.membership.config.billingIntervalDays} days</div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-xs text-slate-500">Included services per paid seat</div>
                <strong>{org.membership.config.includedServicesPerPaidSeat}</strong>
                <div className="text-xs text-slate-500">eligible monthly services</div>
              </div>
            </div>
            {org.role==='owner' ? (
              <>
                <div className="flex flex-wrap items-end gap-3">
                  <label className="grid gap-1 text-sm font-medium text-slate-700">
                    Total seats (owner included)
                    <input type="number" min={1} max={org.membership.config.maxOrganizationSeats} step={1}
                      value={selectedSeats}
                      disabled={busy||!!paymentRetry}
                      onChange={e=>{setSelectedSeats(Number(e.target.value));setSeatQuote(null);setPolicyAccepted(false);}}
                      className={field}/>
                  </label>
                  <button type="button" disabled={busy||!!paymentRetry||!Number.isInteger(selectedSeats)||selectedSeats<1||selectedSeats>org.membership.config.maxOrganizationSeats}
                    onClick={()=>void reviewSeats()} className={button}>Review seat price</button>
                  {org.nextPlan && <button type="button" disabled={busy||!!paymentRetry}
                    onClick={()=>void change('downgrade',{seats:totalSeats})} className="text-sm font-medium text-indigo-700 underline">Keep current seat count at renewal</button>}
                  {selectedSeats<totalSeats&&selectedSeats>=1&&teamsEnabled && <button type="button" disabled={busy||!!paymentRetry}
                    onClick={()=>void change('downgrade',{seats:selectedSeats})} className="text-sm font-medium text-indigo-700 underline">Schedule lower seat count at renewal</button>}
                </div>
                {org.nextPlan&&<p className="text-xs text-slate-500">Scheduled renewal: {org.nextPlan.replace('seats_','')} seat(s).</p>}
                <p className="text-xs text-slate-500">You may renew the same seat count in advance. A different seat count is available once your current paid period ends.</p>
                {seatQuote && (
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-3">
                    <div className="text-sm font-semibold">{seatQuote.quote.totalSeats} total seats · {seatQuote.quote.paidSeats} paid · {seatQuote.quote.includedServices} included service(s)</div>
                    <div className="text-sm">Base {inr(seatQuote.quote.basePriceRupees)} + {seatQuote.quote.gstRatePercent}% GST {inr(seatQuote.quote.gstAmountRupees)} = <strong>{inr(seatQuote.quote.totalPayableRupees)}</strong></div>
                    {seatQuote.blockedReason && <p role="status" className="text-sm text-amber-800">{seatQuote.blockedReason}</p>}
                    {seatQuote.checkoutEnabled&&(
                      <>
                        <label className="flex items-start gap-2 text-xs text-slate-700">
                          <input type="checkbox" checked={policyAccepted} disabled={busy||!!paymentRetry} onChange={e=>setPolicyAccepted(e.target.checked)} />
                          <span>I accept the <Link to="/terms-and-conditions" className="underline" target="_blank">Terms and Conditions</Link> and <Link to="/refund-policy" className="underline" target="_blank">Refund Policy</Link>.</span>
                        </label>
                        <button type="button" className={button} disabled={busy||!policyAccepted||!!paymentRetry} onClick={()=>void paySeats()}>Pay {inr(seatQuote.quote.totalPayableRupees)}</button>
                      </>
                    )}
                  </div>
                )}
                {paymentRetry&&<button type="button" className={button} disabled={busy} onClick={()=>{
                  setBusy(true);
                  void retryRazorpayVerification(paymentRetry,paymentSuccess,paymentError);
                }}>Retry payment verification (do not pay again)</button>}
              </>
            ):<p className="text-sm text-slate-600">Only the workspace owner can purchase or renew seats.</p>}
          </>
        ):<p className="text-sm text-slate-500">Membership settings unavailable. Refresh to try again.</p>}
        {error&&<p role="alert" className="text-sm text-rose-700">{error}</p>}
        {status&&<p role="status" className="text-sm text-green-700">{status}</p>}
      </div>
    </div>
  );
};
