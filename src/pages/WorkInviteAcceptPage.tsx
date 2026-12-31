import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Briefcase, CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react';
import { workPortalApi } from '../api/workPortalApi';

export const WorkInviteAcceptPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ email: string; portalRole: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await workPortalApi.acceptInvite({
        token: token.trim(),
        password,
        fullName: fullName.trim() || undefined,
      });
      setDone({ email: res.email, portalRole: res.portalRole });
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to accept invitation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-10 w-10 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Join Workezzy Work Portal</h1>
            <p className="text-xs text-slate-500">Activate your employee account & role workspace</p>
          </div>
        </div>

        {done ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-sm text-emerald-900">
                <p className="font-semibold">Account Activated</p>
                <p className="text-xs mt-1">
                  Signed up as <span className="font-mono">{done.email}</span> ({done.portalRole}).
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/ai-chiefs/login?workspace=my-work')}
              className="w-full rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-800"
            >
              Sign in to My Work Portal
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="invite-token" className="block text-xs font-semibold text-slate-700 mb-1">
                Invitation Token
              </label>
              <div className="relative">
                <KeyRound className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  id="invite-token"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  required
                  placeholder="Paste 64-character invite token"
                  className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-sm font-mono"
                />
              </div>
            </div>
            <div>
              <label htmlFor="invite-name" className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name (optional override)
              </label>
              <input
                id="invite-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="invite-password" className="block text-xs font-semibold text-slate-700 mb-1">
                Create Password (min 8 chars)
              </label>
              <input
                id="invite-password"
                type="password"
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-800 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <ShieldCheck className="h-4 w-4" />
              {loading ? 'Activating...' : 'Accept & Activate Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
