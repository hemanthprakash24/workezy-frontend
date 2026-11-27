import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authApi } from '../api/authApi';
import { agencyApi } from '../api/agencyApi';
import { Modal } from './Modal';
import { User, Building2, Mail, Phone, Lock, MapPin, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRole?: 'candidate' | 'agency_admin' | 'super_admin';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialRole = 'candidate',
}) => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const [role, setRole] = useState<'candidate' | 'agency_admin'>(
    initialRole === 'agency_admin' ? 'agency_admin' : 'candidate'
  );
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [authMethod, setAuthMethod] = useState<'password' | 'otp'>('password');

  // Reset role when initialRole changes
  useEffect(() => {
    if (initialRole === 'agency_admin') {
      setRole('agency_admin');
    } else {
      setRole('candidate');
    }
    setActiveTab('login');
    setError(null);
    setSuccessMsg(null);
  }, [initialRole, isOpen]);

  // Shared Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  // Candidate Registration fields
  const [candidateFullName, setCandidateFullName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [candidatePhone, setCandidatePhone] = useState('');
  const [candidatePassword, setCandidatePassword] = useState('');

  // Agency Registration fields
  const [agencyName, setAgencyName] = useState('');
  const [agencyOfficialEmail, setAgencyOfficialEmail] = useState('');
  const [agencyAdminName, setAgencyAdminName] = useState('');
  const [agencyPhone, setAgencyPhone] = useState('');
  const [agencyCity, setAgencyCity] = useState('');
  const [agencyPassword, setAgencyPassword] = useState('');

  // State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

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

        if (role === 'candidate' && loggedUser.role !== 'candidate') {
          setError(
            `This account is registered as ${loggedUser.role === 'super_admin' ? 'Super Admin' : 'an Agency'}. Please switch to the Agency Portal.`
          );
          setLoading(false);
          return;
        }

        if (role === 'agency_admin' && loggedUser.role !== 'agency_admin' && loggedUser.role !== 'recruiter' && loggedUser.role !== 'super_admin') {
          setError('This account is registered as a Candidate. Please switch to Candidate Sign In.');
          setLoading(false);
          return;
        }

        setAuth(res.data.token, loggedUser);
        onClose();
        if (loggedUser.role === 'candidate') navigate('/candidate');
        else if (loggedUser.role === 'super_admin') navigate('/admin');
        else navigate('/agency');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!email) {
      setError('Please enter your email to receive an OTP.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await authApi.sendOtp({ email: email.trim().toLowerCase() });
      if (res.data.success) {
        setOtpSent(true);
        if (res.data.otpCode) {
          setOtpCode(res.data.otpCode);
          setSuccessMsg(`OTP: ${res.data.otpCode}`);
        } else {
          setSuccessMsg('OTP sent to your registered contact.');
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleCandidateRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await authApi.registerCandidate({
        fullName: candidateFullName.trim(),
        email: candidateEmail.trim().toLowerCase(),
        phone: candidatePhone.trim(),
        password: candidatePassword,
      });

      if (res.data.success) {
        setAuth(res.data.token, res.data.user);
        onClose();
        navigate('/candidate');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Candidate registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleAgencyRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await agencyApi.registerAgency({
        name: agencyName.trim(),
        officialEmail: agencyOfficialEmail.trim().toLowerCase(),
        adminFullName: agencyAdminName.trim(),
        phone: agencyPhone.trim(),
        city: agencyCity.trim(),
        password: agencyPassword,
      });

      if (res.data.success) {
        setAuth(res.data.token, res.data.user);
        onClose();
        navigate('/agency');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Agency registration failed. Please verify all fields.');
    } finally {
      setLoading(false);
    }
  };

  const isAgency = role === 'agency_admin';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isAgency ? 'Agency Recruitment Portal' : 'Candidate Portal Access'}
      subtitle={
        isAgency
          ? 'Sign in to manage client requirements, candidate unlocks, and slots.'
          : 'Sign in to manage your resume profile, skill evidence, and Job Assist.'
      }
      maxWidth="max-w-md"
    >
      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-5">
        <button
          type="button"
          onClick={() => { setActiveTab('login'); setError(null); }}
          className={`flex-1 py-2 text-xs font-semibold border-b-2 transition ${
            activeTab === 'login'
              ? isAgency ? 'border-indigo-600 text-indigo-700' : 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          {isAgency ? 'Agency Sign In' : 'Candidate Sign In'}
        </button>
        <button
          type="button"
          onClick={() => { setActiveTab('register'); setError(null); }}
          className={`flex-1 py-2 text-xs font-semibold border-b-2 transition ${
            activeTab === 'register'
              ? isAgency ? 'border-indigo-600 text-indigo-700' : 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          {isAgency ? 'Register Agency' : 'Free Registration'}
        </button>
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-lg bg-rose-50 p-3 text-xs text-rose-700 border border-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-4 flex items-start gap-2 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700 border border-emerald-200">
          <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* 1. Login Form (Candidate or Agency) */}
      {activeTab === 'login' && (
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {isAgency ? 'Official Agency Email' : 'Email Address'}
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isAgency ? 'recruiter@agency.com' : 'candidate@example.com'}
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {authMethod === 'password' ? (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">One-Time Password (OTP)</label>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={loading}
                  className={`text-xs font-medium hover:underline ${isAgency ? 'text-indigo-600' : 'text-emerald-600'}`}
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
                className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-emerald-500 focus:outline-none tracking-widest text-center font-mono font-bold"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full rounded-lg py-2.5 text-xs font-semibold text-white shadow transition disabled:opacity-50 ${
              isAgency ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {loading ? 'Authenticating...' : isAgency ? 'Sign In to Agency Portal' : 'Sign In as Candidate'}
          </button>

          <div className="pt-3 border-t border-slate-100 text-center">
            {isAgency ? (
              <p className="text-xs text-slate-500">
                Looking for jobs as a candidate?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setRole('candidate');
                    setActiveTab('login');
                    setError(null);
                  }}
                  className="font-semibold text-emerald-600 hover:underline"
                >
                  Switch to Candidate Sign In
                </button>
              </p>
            ) : (
              <p className="text-xs text-slate-500">
                Recruitment Agency?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setRole('agency_admin');
                    setActiveTab('login');
                    setError(null);
                  }}
                  className="font-semibold text-indigo-600 hover:underline"
                >
                  Access Agency Portal & Register
                </button>
              </p>
            )}
          </div>
        </form>
      )}

      {/* 2. Candidate Registration Form */}
      {activeTab === 'register' && !isAgency && (
        <form onSubmit={handleCandidateRegister} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={candidateFullName}
              onChange={(e) => setCandidateFullName(e.target.value)}
              placeholder="e.g. Arun Kumar"
              className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={candidateEmail}
              onChange={(e) => setCandidateEmail(e.target.value)}
              placeholder="candidate@example.com"
              className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Phone</label>
            <input
              type="tel"
              value={candidatePhone}
              onChange={(e) => setCandidatePhone(e.target.value)}
              placeholder="+91 9876543210"
              className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={candidatePassword}
              onChange={(e) => setCandidatePassword(e.target.value)}
              placeholder="Minimum 6 characters"
              minLength={6}
              className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 rounded-lg bg-emerald-600 py-2.5 text-xs font-semibold text-white shadow hover:bg-emerald-700 transition disabled:opacity-50"
          >
            {loading ? 'Creating Profile...' : 'Complete Free Candidate Registration'}
          </button>

          <div className="pt-3 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500">
              Are you a recruitment agency?{' '}
              <button
                type="button"
                onClick={() => {
                  setRole('agency_admin');
                  setActiveTab('register');
                  setError(null);
                }}
                className="font-semibold text-indigo-600 hover:underline"
              >
                Access Agency Portal & Register
              </button>
            </p>
          </div>
        </form>
      )}

      {/* 3. Agency Registration Form */}
      {activeTab === 'register' && isAgency && (
        <form onSubmit={handleAgencyRegister} className="space-y-3">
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
                value={agencyOfficialEmail}
                onChange={(e) => setAgencyOfficialEmail(e.target.value)}
                placeholder="admin@apextalent.com"
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Admin Name</label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={agencyAdminName}
                  onChange={(e) => setAgencyAdminName(e.target.value)}
                  placeholder="Vikram M."
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={agencyCity}
                  onChange={(e) => setAgencyCity(e.target.value)}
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
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={agencyPassword}
                onChange={(e) => setAgencyPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                minLength={6}
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-lg bg-indigo-50 p-2.5 text-[11px] text-indigo-700 border border-indigo-100">
            Includes <strong>1 complimentary trial slot</strong> (30-day lifecycle) to test candidate matching intelligence immediately.
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 rounded-lg bg-indigo-600 py-2.5 text-xs font-semibold text-white shadow hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {loading ? 'Registering Agency...' : 'Complete Agency Registration'}
          </button>

          <div className="pt-3 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500">
              Looking for jobs as a candidate?{' '}
              <button
                type="button"
                onClick={() => {
                  setRole('candidate');
                  setActiveTab('register');
                  setError(null);
                }}
                className="font-semibold text-emerald-600 hover:underline"
              >
                Candidate Registration
              </button>
            </p>
          </div>
        </form>
      )}
    </Modal>
  );
};
