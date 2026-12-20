import React, { useEffect, useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CheckCircle2, Mail, ShieldCheck, UserPlus, Users, AlertCircle } from 'lucide-react';
import api from '../api/client';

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

type PlanInfo = {
  name?: string;
  seats: number;
  basePrice: number;
  description?: string;
};

type OrgState = {
  organizationName?: string;
  verificationStatus?: string;
  walletBalanceRupees?: number;
  plan?: string;
  seats?: number;
  usedSeats?: number;
  availableSeats?: number;
  expiresAt?: string;
  nextPlan?: string;
  role?: string;
  userId?: string;
  permissions?: string[];
  members?: OrgMember[];
  pendingInvitations?: PendingInvite[];
  plans?: Record<string, PlanInfo>;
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
  const [selectedPlanKey, setSelectedPlanKey] = useState<string>('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/organization');
      setOrg(res.data);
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
  const planKey = (org.plan || 'solo').toLowerCase();
  const totalSeats = Number(org.seats ?? 1);
  const members = org.members || [];
  const pendingInvites = org.pendingInvitations || [];
  const usedSeats = Number(org.usedSeats ?? Math.max(1, members.filter((m) => m.active).length));
  const availableSeats = Number(
    org.availableSeats ?? Math.max(0, totalSeats - usedSeats - pendingInvites.length)
  );
  const isSolo = planKey === 'solo' || totalSeats <= 1;
  const teamsEnabled = Boolean(org.enabled);
  const canInviteNow = canManage && teamsEnabled && availableSeats > 0 && org.review === 'verified';

  let inviteBlockReason = '';
  if (!canManage) {
    inviteBlockReason = 'Only the workspace owner or administrator can invite or manage team members.';
  } else if (isSolo) {
    inviteBlockReason =
      'Your workspace is on the Solo membership (1 occupied seat of 1). Upgrade to Starter, Business, or Growth to invite additional team members.';
  } else if (!teamsEnabled) {
    inviteBlockReason =
      'Multi-seat invitations are currently paused at workspace configuration level. Contact support or Super Admin to enable team invitations.';
  } else if (org.review !== 'verified') {
    inviteBlockReason =
      'Organization verification must be completed before sending external team invitations.';
  } else if (availableSeats <= 0) {
    inviteBlockReason = `All ${totalSeats} seats are currently occupied or reserved by pending invitations. Upgrade your plan or suspend an inactive member to free a seat.`;
  }

  const plans = Object.entries(org.plans || {});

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
              {planKey} Membership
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
            <div className="mt-1 text-xl font-bold capitalize text-slate-900">{planKey}</div>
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
              ₹{Number(org.walletBalanceRupees ?? 0).toLocaleString('en-IN')}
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

      {/* Membership Plans & Upgrade Notice */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Organization Membership Plans</h3>
            <p className="text-xs text-slate-500">
              Select a pack below to review seat limits, credits, and upgrade availability.{' '}
              {org.nextPlan ? `Next renewal plan — ${org.nextPlan}` : ''}
            </p>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
            Membership Checkout Paused
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {plans.length > 0 ? (
            plans.map(([key, info]) => {
              const isCurrent = key.toLowerCase() === planKey;
              const isSelected = selectedPlanKey.toLowerCase() === key.toLowerCase();
              return (
                <div
                  key={key}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedPlanKey(key)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedPlanKey(key);
                    }
                  }}
                  className={`flex flex-col justify-between rounded-xl border p-4 text-left transition cursor-pointer ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/30'
                      : isCurrent
                        ? 'border-indigo-400 bg-indigo-50/30'
                        : 'border-slate-200 bg-white hover:border-indigo-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold capitalize text-slate-900">
                        {info.name || key}
                      </span>
                      {isCurrent ? (
                        <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                          Current
                        </span>
                      ) : isSelected ? (
                        <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                          Selected
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-2 text-lg font-extrabold text-slate-900">
                      ₹{Number(info.basePrice ?? 0).toLocaleString('en-IN')} + GST / 30 days
                    </div>
                    <div className="mt-1 text-xs font-medium text-slate-600">
                      {info.seats ?? 1} seat{(info.seats ?? 1) > 1 ? 's' : ''} · ₹
                      {Number(info.basePrice ?? 0).toLocaleString('en-IN')} credits / 60 days
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPlanKey(key);
                      }}
                      className={`w-full rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        isSelected
                          ? 'bg-indigo-600 text-white'
                          : isCurrent
                            ? 'border border-indigo-200 bg-white text-indigo-700'
                            : 'border border-slate-300 bg-slate-50 text-slate-800 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700'
                      }`}
                    >
                      {isCurrent ? 'Current Plan' : isSelected ? 'Selected Pack' : 'Select Pack'}
                    </button>
                    {teamsEnabled && org.role === 'owner' && info.seats < totalSeats && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={(e) => {
                          e.stopPropagation();
                          void change('downgrade', { plan: key });
                        }}
                        className="text-xs font-semibold text-indigo-700 underline"
                      >
                        Select for next renewal
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-sm text-slate-500">Plan details unavailable.</div>
          )}
        </div>

        {selectedPlanKey && selectedPlanKey.toLowerCase() !== planKey && (() => {
          const matched = plans.find(([k]) => k.toLowerCase() === selectedPlanKey.toLowerCase());
          if (!matched) return null;
          const [key, info] = matched;
          const base = Number(info.basePrice ?? 0);
          const gst = Math.round(base * 0.18);
          const total = base + gst;
          return (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
              <div>
                <div className="text-sm font-bold capitalize text-slate-900">
                  Selected Pack: {info.name || key} ({info.seats ?? 1} seat{(info.seats ?? 1) > 1 ? 's' : ''})
                </div>
                <div className="mt-0.5 text-xs text-slate-600">
                  Base ₹{base.toLocaleString('en-IN')} + 18% GST ₹{gst.toLocaleString('en-IN')} ={' '}
                  <strong className="text-slate-900">₹{total.toLocaleString('en-IN')}</strong> · Includes ₹
                  {base.toLocaleString('en-IN')} RaaS wallet credits (60 days)
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setStatus('');
                    setError(
                      `Online checkout for the ${info.name || key} pack (₹${total.toLocaleString('en-IN')} incl. GST) is currently paused pending final commercial activation. Please contact support@workezzy.co.in to activate seats.`
                    );
                  }}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  Proceed with {info.name || key} Pack
                </button>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};
