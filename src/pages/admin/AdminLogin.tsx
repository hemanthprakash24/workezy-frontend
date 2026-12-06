import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../api/authApi';
import { Shield, Mail, AlertCircle, ArrowLeft } from 'lucide-react';
import { PasswordInput } from '../../components/PasswordInput';
import { ForgotPasswordModal } from '../../components/ForgotPasswordModal';

export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth, user, isAuthenticated } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaNotice, setMfaNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForgotModal, setShowForgotModal] = useState(false);

  // If already authenticated as super_admin, redirect to admin dashboard
  React.useEffect(() => {
    if (isAuthenticated && user?.role === 'super_admin') {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await authApi.login({
        email: email.trim().toLowerCase(),
        password,
        ...(mfaRequired && mfaCode.trim() ? { mfaCode: mfaCode.trim() } : {}),
      });

      if (res.data.mfaRequired) {
        setMfaRequired(true);
        setMfaNotice(res.data.message || 'MFA verification code sent to your administrative email.');
        return;
      }

      if (res.data.success) {
        const loggedUser = res.data.user;
        if (loggedUser.role !== 'super_admin') {
          setError('Access Denied: Super Admin privileges required to access this console.');
          setLoading(false);
          return;
        }

        setAuth(res.data.token, loggedUser);
        navigate('/admin', { replace: true });
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Authentication failed. Please verify your administrative credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-slate-900 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 rounded-2xl border border-slate-800 bg-slate-950/80 p-8 shadow-2xl backdrop-blur">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-950 border border-purple-500/30 text-purple-400 shadow-lg shadow-purple-900/30">
            <Shield className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-white">
            Super Admin Console
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Private administrative access. Authorized personnel only.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 rounded-xl bg-rose-950/60 p-3.5 text-xs text-rose-300 border border-rose-800/60">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@workessy.com"
                className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2.5 pl-10 pr-3.5 text-xs text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="text-[11px] font-semibold text-purple-400 hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>
            <PasswordInput
              value={password}
              onChange={setPassword}
              placeholder="••••••••••••"
              dark
            />
          </div>

          {mfaRequired && (
            <div>
              <label className="block text-xs font-semibold text-purple-300 mb-1.5">
                MFA Verification Code
              </label>
              {mfaNotice && (
                <p className="text-[11px] text-emerald-300 mb-2">{mfaNotice}</p>
              )}
              <input
                type="text"
                inputMode="numeric"
                required
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                placeholder="Enter 6-digit MFA code"
                className="w-full rounded-xl border border-purple-700/70 bg-slate-900 py-2.5 px-3.5 text-xs text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 tracking-widest"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-purple-600 py-3 text-xs font-semibold text-white shadow-md shadow-purple-600/20 transition hover:bg-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:opacity-50"
          >
            {loading ? 'Authenticating Admin...' : 'Authenticate & Access Console'}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-800/80 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Workessy Home
          </Link>
        </div>
      </div>

      <ForgotPasswordModal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        defaultEmail={email}
        dark
      />
    </div>
  );
};
