import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../api/authApi';
import { agencyApi } from '../../api/agencyApi';
import { warmupBackend } from '../../api/client';
import { Building2, Mail, Phone, MapPin, User, AlertCircle, CheckCircle, ArrowRight, ArrowLeft, Sparkles, ShieldCheck } from 'lucide-react';
import { PasswordInput } from '../../components/PasswordInput';
import { ForgotPasswordModal } from '../../components/ForgotPasswordModal';
import { HireSmartBrand } from '../../components/hiresmart/HireSmartBrand';
import { HSMatchTierBadge } from '../../components/hiresmart/HireSmartUI';

export const AgencyLogin: React.FC<{ initialTab?: 'login' | 'register' }> = ({ initialTab = 'login' }) => {
  const navigate = useNavigate();
  const { setAuth, user, isAuthenticated } = useAuthStore();

  const [activeTab, setActiveTab] = useState<'login' | 'register'>(initialTab);
  const [organizationType, setOrganizationType] = useState<
    'recruitment_agency' | 'staffing_company' | 'corporate_employer' | 'independent_recruiter'
  >('recruitment_agency');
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
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] grid lg:grid-cols-12">
      {/* Left Brand & Intelligence Panel (Hidden on small mobile to prioritize form) */}
      <div className="hidden lg:flex lg:col-span-6 flex-col justify-between bg-slate-900 p-10 xl:p-14 text-white relative overflow-hidden">
        <div className="relative z-10">
          <HireSmartBrand size="lg" showTagline showPoweredBy inverted />
          <h1 className="mt-8 text-3xl font-extrabold tracking-tight leading-tight">
            Great hiring starts with better intelligence.
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
            Analyze job descriptions, enforce mandatory project-skill rules, and shortlist candidates backed by verified
            project evidence.
          </p>
        </div>

        {/* Illustrative Synthetic Cards */}
        <div className="relative z-10 my-8 space-y-3 max-w-md">
          <div className="rounded-2xl border border-slate-700/80 bg-slate-800/80 backdrop-blur p-4 shadow-lg">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white">Senior Backend Engineer (Sample)</span>
              <HSMatchTierBadge score={86} />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-300">
              Current project evidence: Node.js, PostgreSQL, Microservices • 4/4 Mandatory Verified
            </p>
          </div>
          <div className="rounded-2xl border border-slate-700/80 bg-slate-800/60 backdrop-blur p-4 ml-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-100">AI Skill &amp; Experience Analysis</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" /> Evidence Grounded
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              Current-project proof separated from past roles and general skills.
            </p>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800 pt-5">
          <span>HireSmart by Workezzy</span>
          <Link to="/demo" className="inline-flex items-center gap-1 font-semibold text-indigo-300 hover:text-white">
            <Sparkles className="h-3.5 w-3.5" /> Explore Live Demo
          </Link>
        </div>
      </div>

      {/* Right Authentication Panel */}
      <div className="lg:col-span-6 flex items-center justify-center px-4 py-5 sm:px-8">
        <div className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm">
          <div className="flex items-center justify-between">
            <Link to="/" className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] hover:text-[#0F172A]">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Workezzy
            </Link>
            <Link to="/demo" className="text-xs font-semibold text-[#4F46E5] hover:underline">
              Explore demo
            </Link>
          </div>

          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
              {activeTab === 'login' ? 'Agency Login' : 'Create an agency account'}
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              {activeTab === 'login'
                ? 'Sign in to HireSmart to manage jobs and candidates.'
                : 'Join HireSmart and experience intelligent recruitment.'}
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex border-b border-slate-200">
            <button
              type="button"
              onClick={() => { setActiveTab('login'); setError(null); }}
              className={`flex-1 pb-2.5 text-xs font-semibold border-b-2 transition ${
                activeTab === 'login'
                  ? 'border-[#4F46E5] text-[#4F46E5]'
                  : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('register'); setError(null); }}
              className={`flex-1 pb-2.5 text-xs font-semibold border-b-2 transition ${
                activeTab === 'register'
                  ? 'border-[#4F46E5] text-[#4F46E5]'
                  : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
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
            <a className="text-sm text-indigo-700 underline" href="/agency/join">Join with an invitation code</a>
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
              <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1">Official Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  id="login-email"
                  autoComplete="username"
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
                  <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer"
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
                    className="text-xs font-medium text-indigo-600 hover:underline"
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
                  className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-indigo-500 focus:outline-none tracking-widest text-center font-mono font-bold"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#4F46E5] py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 transition disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
            >
              {loading ? 'Authenticating...' : 'Login to HireSmart'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <p className="text-center text-sm text-slate-600">
              Looking for work? <Link className="font-semibold text-emerald-700 hover:underline" to="/candidate/login">Candidate Login</Link>
            </p>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Organization Type</label>
              <select
                value={organizationType}
                onChange={(e) => setOrganizationType(e.target.value as any)}
                className="w-full rounded-lg border border-slate-200 bg-white py-2 px-3 text-xs focus:border-[#4F46E5] focus:outline-none"
              >
                <option value="recruitment_agency">Recruitment agency</option>
                <option value="staffing_company">Staffing company</option>
                <option value="corporate_employer">Corporate employer</option>
                <option value="independent_recruiter">Independent recruiter</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Organization / Agency Name</label>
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
                autoComplete="new-password"
                placeholder="Minimum 6 characters"
                minLength={6}
              />
            </div>

            <div className="rounded-lg bg-indigo-50 p-2.5 text-[11px] text-indigo-700 border border-indigo-100">
              Free recruiter registration • Publish jobs for free or purchase Talent Search &amp; Smart Screening packages anytime.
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
              className="w-full mt-2 rounded-xl bg-[#4F46E5] py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {loading ? 'Creating HireSmart Workspace...' : 'Join HireSmart'}
            </button>
          </form>
        )}

          <div className="pt-4 border-t border-slate-100 text-center">
            <p className="text-[11px] text-[#64748B]">
              HireSmart by Workezzy • Intelligence behind every hire.
            </p>
          </div>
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
