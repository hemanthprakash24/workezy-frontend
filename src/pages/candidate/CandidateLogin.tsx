import React, { useState } from 'react';
import { useNavigate, useSearchParams, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../api/authApi';
import { warmupBackend } from '../../api/client';
import { User, Mail, Phone, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';
import { PasswordInput } from '../../components/PasswordInput';
import { ForgotPasswordModal } from '../../components/ForgotPasswordModal';

export const CandidateLogin: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const stateReturnTo = (location.state as any)?.returnTo || '';
  const rawRedirect = searchParams.get('redirect') || stateReturnTo || '';
  const redirectTarget =
    typeof rawRedirect === 'string' && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
      ? rawRedirect
      : '/candidate';
  const { setAuth, user, isAuthenticated } = useAuthStore();

  const [activeTab, setActiveTab] = useState<'login' | 'register'>(searchParams.get('mode') === 'register' ? 'register' : 'login');
  const [authMethod, setAuthMethod] = useState<'password' | 'otp'>('password');

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [otpSent, setOtpSent] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [slowWakeup, setSlowWakeup] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  React.useEffect(() => {
    warmupBackend();
  }, []);

  React.useEffect(() => {
    if (!loading) {
      setSlowWakeup(false);
      return;
    }
    const timer = setTimeout(() => setSlowWakeup(true), 4000);
    return () => clearTimeout(timer);
  }, [loading]);

  React.useEffect(() => {
    if (isAuthenticated && user?.role === 'candidate') {
      navigate(redirectTarget, { replace: true });
    }
  }, [isAuthenticated, user, navigate, redirectTarget]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const payload: any = { email: email.trim().toLowerCase() };
      if (authMethod === 'password') {
        payload.password = password;
      } else {
        payload.otpCode = otpCode.trim();
      }

      const res = await authApi.login(payload);
      if (res.data.success) {
        const loggedUser = res.data.user;
        if (loggedUser.role !== 'candidate') {
          setError(
            `This account is registered as ${loggedUser.role === 'super_admin' ? 'Super Admin' : 'an Agency'}. Please use the ${loggedUser.role === 'super_admin' ? 'Admin Login' : 'Agency Portal'}.`
          );
          setLoading(false);
          return;
        }

        setAuth(res.data.token, loggedUser);
        navigate(redirectTarget, { replace: true });
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!email) {
      setError('Please enter your email address to receive an OTP.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await authApi.sendOtp({ email: email.trim().toLowerCase() });
      if (res.data.success) {
        setOtpSent(true);
        if (res.data.otpCode) {
          setSuccessMsg(`Dev Mode OTP (no SMTP configured): ${res.data.otpCode}`);
        } else {
          setSuccessMsg('OTP code sent to your registered contact.');
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid contact number (at least 10 digits).');
      return;
    }
    if (!acceptedTerms) {
      setError('Please accept the Privacy Policy and Terms & Conditions to register.');
      return;
    }
    setLoading(true);

    try {
      const res = await authApi.registerCandidate({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
      });

      if (res.data.success) {
        if (res.data.requiresOtpVerification || !res.data.token) {
          setActiveTab('login');
          setAuthMethod('otp');
          setOtpSent(true);
          setSuccessMsg(
            res.data.otpCode
              ? `Account created! Dev OTP: ${res.data.otpCode}`
              : 'Account created! Please enter the OTP sent to your email to activate and sign in.'
          );
          return;
        }
        setAuth(res.data.token, res.data.user);
        navigate(redirectTarget, { replace: true });
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Candidate registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-slate-50 px-4 py-5 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <User className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            {activeTab === 'login' ? 'Candidate Login' : 'Create a candidate account'}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Manage your profile, saved jobs and applications.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200">
          <button
            type="button"
            onClick={() => { setActiveTab('login'); setError(null); }}
            className={`flex-1 pb-2.5 text-xs font-semibold border-b-2 transition ${
              activeTab === 'login'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('register'); setError(null); }}
            className={`flex-1 pb-2.5 text-xs font-semibold border-b-2 transition ${
              activeTab === 'register'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-700 border border-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700 border border-emerald-200">
            <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {slowWakeup && loading && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-xs text-indigo-800">
            Waking up server… first request after inactivity can take up to 45–50 seconds.
          </div>
        )}

        {activeTab === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4 [&_input]:min-h-11 [&_input]:text-base [&_button]:min-h-10 [&_button]:text-sm [&_label]:text-sm">
            <div className="flex gap-2 p-1 bg-slate-100 rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setAuthMethod('password')}
                className={`flex-1 py-1 rounded font-medium ${authMethod === 'password' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-600'}`}
              >
                Password Login
              </button>
              <button
                type="button"
                onClick={() => setAuthMethod('otp')}
                className={`flex-1 py-1 rounded font-medium ${authMethod === 'otp' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-600'}`}
              >
                OTP Login
              </button>
            </div>

            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  id="login-email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="candidate@example.com"
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {authMethod === 'password' ? (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-[11px] font-semibold text-emerald-600 hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <PasswordInput
                  id="login-password"
                  autoComplete="current-password"
                  value={password}
                  onChange={setPassword}
                  placeholder="Enter your password"
                />
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="login-otp" className="block text-xs font-semibold text-slate-700">6-digit OTP</label>
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={loading}
                    className="text-xs font-medium text-emerald-600 hover:underline"
                  >
                    {otpSent ? 'Resend OTP' : 'Send OTP'}
                  </button>
                </div>
                <input
                  type="text"
                  required
                  id="login-otp"
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  value={otpCode}
                  onChange={(e) => { if (/^\d{0,6}$/.test(e.target.value)) setOtpCode(e.target.value); }}
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-emerald-500 focus:outline-none tracking-widest text-center font-mono font-bold"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-emerald-600 py-2.5 text-xs font-semibold text-white shadow hover:bg-emerald-700 transition disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In to Candidate Portal'}
            </button>
            <p className="text-center text-sm text-slate-600">
              Hiring talent? <Link className="font-semibold text-indigo-700 hover:underline" to="/hiresmart/login">Agency Login</Link>
            </p>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Arun Kumar"
                className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="arun@example.com"
                className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contact Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
                className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <PasswordInput
                value={password}
                onChange={setPassword}
                autoComplete="new-password"
                placeholder="Minimum 6 characters"
                minLength={6}
              />
            </div>

            <label className="flex items-start gap-2 text-[11px] text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                required
                className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>
                I consent to Workezzy processing my profile and CV in accordance with the{' '}
                <Link to="/privacy" className="text-emerald-700 underline font-medium">Privacy Policy</Link> and{' '}
                <Link to="/terms" className="text-emerald-700 underline font-medium">Terms &amp; Conditions</Link>.
              </span>
            </label>

            <button
              type="submit"
              disabled={loading || !acceptedTerms}
              className="w-full mt-2 rounded-lg bg-emerald-600 py-2.5 text-xs font-semibold text-white shadow hover:bg-emerald-700 transition disabled:opacity-50"
            >
              {loading ? 'Creating Profile...' : 'Complete Free Registration'}
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-slate-100 text-center">
          <p className="text-[11px] text-slate-400">
            Protected candidate intelligence. Your profile and verified skill evidence are shared only with your explicit consent.
          </p>
        </div>
      </div>

      <ForgotPasswordModal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        defaultEmail={email}
      />
    </div>
  );
};
