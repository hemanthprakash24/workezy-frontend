import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../api/authApi';
import { agencyApi } from '../../api/agencyApi';
import { Building2, Mail, Phone, MapPin, User, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';
import { PasswordInput } from '../../components/PasswordInput';
import { ForgotPasswordModal } from '../../components/ForgotPasswordModal';

export const AgencyLogin: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth, user, isAuthenticated } = useAuthStore();

  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [authMethod, setAuthMethod] = useState<'password' | 'otp'>('password');

  // Login form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Registration form
  const [agencyName, setAgencyName] = useState('');
  const [officialEmail, setOfficialEmail] = useState('');
  const [adminFullName, setAdminFullName] = useState('');
  const [agencyPhone, setAgencyPhone] = useState('');
  const [city, setCity] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  React.useEffect(() => {
    if (isAuthenticated && (user?.role === 'agency_admin' || user?.role === 'recruiter')) {
      navigate('/agency', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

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
        if (loggedUser.role !== 'agency_admin' && loggedUser.role !== 'recruiter' && loggedUser.role !== 'super_admin') {
          setError('This account is registered as a Candidate. Please use the Candidate Portal.');
          setLoading(false);
          return;
        }

        setAuth(res.data.token, loggedUser);
        navigate('/agency', { replace: true });
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!email) {
      setError('Please enter your official agency email to receive an OTP.');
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
    if (!acceptedTerms) {
      setError('Please accept the Terms & Conditions, Privacy Policy, and Refund Policy to register.');
      return;
    }
    setLoading(true);

    try {
      const res = await agencyApi.registerAgency({
        name: agencyName.trim(),
        officialEmail: officialEmail.trim().toLowerCase(),
        adminFullName: adminFullName.trim(),
        phone: agencyPhone.trim(),
        city: city.trim(),
        password: regPassword,
      });

      if (res.data.success) {
        setAuth(res.data.token, res.data.user);
        navigate('/agency', { replace: true });
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Agency registration failed. Please verify all fields.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
            <Building2 className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            Agency Recruitment Portal
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Manage client requirements, post slots, unlock candidates, and manage wallet.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200">
          <button
            type="button"
            onClick={() => { setActiveTab('login'); setError(null); }}
            className={`flex-1 pb-2.5 text-xs font-semibold border-b-2 transition ${
              activeTab === 'login'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Agency Sign In
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('register'); setError(null); }}
            className={`flex-1 pb-2.5 text-xs font-semibold border-b-2 transition ${
              activeTab === 'register'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Register Agency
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

        {activeTab === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">Official Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="recruiter@agency.com"
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {authMethod === 'password' ? (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <PasswordInput
                  value={password}
                  onChange={setPassword}
                  placeholder="Enter your password"
                />
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">One-Time Password (OTP)</label>
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={loading}
                    className="text-xs font-medium text-indigo-600 hover:underline"
                  >
                    {otpSent ? 'Resend OTP' : 'Send OTP'}
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-indigo-500 focus:outline-none tracking-widest text-center font-mono font-bold"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-indigo-600 py-2.5 text-xs font-semibold text-white shadow hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In to Agency Portal'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Agency Name</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={agencyName}
                  onChange={(e) => setAgencyName(e.target.value)}
                  placeholder="e.g. Apex Talent Solutions"
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Official Agency Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={officialEmail}
                  onChange={(e) => setOfficialEmail(e.target.value)}
                  placeholder="admin@apextalent.com"
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Admin Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={adminFullName}
                    onChange={(e) => setAdminFullName(e.target.value)}
                    placeholder="Vikram Malhotra"
                    className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Operating City</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Bengaluru"
                    className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Phone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="tel"
                  required
                  value={agencyPhone}
                  onChange={(e) => setAgencyPhone(e.target.value)}
                  placeholder="+91 9886011223"
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Admin Password</label>
              <PasswordInput
                value={regPassword}
                onChange={setRegPassword}
                placeholder="Minimum 6 characters"
                minLength={6}
              />
            </div>

            <div className="rounded-lg bg-indigo-50 p-2.5 text-[11px] text-indigo-700 border border-indigo-100">
              Includes <strong>1 complimentary trial slot</strong> (30-day lifecycle) to test client requirement intelligence immediately.
            </div>

            <label className="flex items-start gap-2 text-[11px] text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                required
                className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>
                I agree to Workezzy&apos;s{' '}
                <Link to="/terms" className="text-indigo-700 underline font-medium">Terms &amp; Conditions</Link>,{' '}
                <Link to="/privacy" className="text-indigo-700 underline font-medium">Privacy Policy</Link>, and{' '}
                <Link to="/refund-policy" className="text-indigo-700 underline font-medium">Refund Policy</Link>.
              </span>
            </label>

            <button
              type="submit"
              disabled={loading || !acceptedTerms}
              className="w-full mt-2 rounded-lg bg-indigo-600 py-2.5 text-xs font-semibold text-white shadow hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {loading ? 'Registering Agency...' : 'Complete Agency Registration'}
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-slate-100 text-center">
          <p className="text-[11px] text-slate-400">
            Workessy Agency Recruiter Portal. Includes 1 complimentary 30-day requirement slot.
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
