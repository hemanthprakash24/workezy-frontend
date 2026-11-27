import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../api/client';
import { Modal } from './Modal';
import { User, Briefcase, Shield, Key, Mail, Phone, Lock, Sparkles, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';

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

  const [activeTab, setActiveTab] = useState<'login' | 'register' | 'demo'>('demo');
  const [authMethod, setAuthMethod] = useState<'password' | 'otp'>('password');
  
  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [role, setRole] = useState<'candidate' | 'recruiter'>('candidate');
  
  // State
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const payload: any = { email };
      if (authMethod === 'password') {
        payload.password = password;
      } else {
        payload.otpCode = otpCode;
      }

      const res = await api.post('/auth/login', payload);
      if (res.data.success) {
        setAuth(res.data.token, res.data.user);
        onClose();
        if (res.data.user.role === 'candidate') navigate('/candidate');
        else if (res.data.user.role === 'super_admin') navigate('/admin');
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
      const res = await api.post('/auth/send-otp', { email });
      if (res.data.success) {
        setOtpSent(true);
        if (res.data.otpCode) {
          setOtpCode(res.data.otpCode);
          setSuccessMsg(`Development Mode OTP: ${res.data.otpCode}`);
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

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.post('/auth/register', {
        fullName,
        email,
        phone,
        password,
        role,
      });

      if (res.data.success) {
        setAuth(res.data.token, res.data.user);
        onClose();
        if (role === 'candidate') navigate('/candidate');
        else navigate('/agency');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = async (personaEmail: string, pass: string, targetPath: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.post('/auth/login', {
        email: personaEmail,
        password: pass,
      });

      if (res.data.success) {
        setAuth(res.data.token, res.data.user);
        onClose();
        navigate(targetPath);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Demo persona login failed. Ensure database is seeded.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Workessy AI Authentication"
      subtitle="Sign in, register, or instantly explore with verified demo personas."
      maxWidth="max-w-md"
    >
      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-5">
        <button
          type="button"
          onClick={() => { setActiveTab('demo'); setError(null); }}
          className={`flex-1 py-2 text-xs font-semibold border-b-2 transition ${
            activeTab === 'demo'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          ⚡ Quick Demo
        </button>
        <button
          type="button"
          onClick={() => { setActiveTab('login'); setError(null); }}
          className={`flex-1 py-2 text-xs font-semibold border-b-2 transition ${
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
          className={`flex-1 py-2 text-xs font-semibold border-b-2 transition ${
            activeTab === 'register'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Create Account
        </button>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-lg bg-rose-50 p-3 text-xs text-rose-700 border border-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-4 flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700 border border-emerald-200">
          <CheckCircle className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* 1. Quick Demo Personas */}
      {activeTab === 'demo' && (
        <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
          <p className="text-xs text-slate-500 mb-1">
            Click any seeded role below for one-click access with pre-configured project evidence, wallet credits, and requirements:
          </p>

          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-2">Recruitment Agencies (Tenant Isolation)</div>

          <button
            type="button"
            disabled={loading}
            onClick={() => handleQuickDemoLogin('recruiter@apextalent.com', 'ApexRecruiter#2026', '/agency')}
            className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 text-left transition group"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                <Briefcase className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800 group-hover:text-indigo-700">
                  Apex Talent Solutions (Agency 1)
                </div>
                <div className="text-[11px] text-slate-500">
                  Bengaluru • 5 Requirements • 5 Slots • ₹5,000 Wallet
                </div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 transition" />
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => handleQuickDemoLogin('recruiter@nexustech.com', 'NexusRecruiter#2026', '/agency')}
            className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-200 hover:border-sky-500 hover:bg-sky-50/40 text-left transition group"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
                <Briefcase className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800 group-hover:text-sky-700">
                  Nexus Tech Recruitment (Agency 2)
                </div>
                <div className="text-[11px] text-slate-500">
                  Hyderabad • 5 Requirements • 5 Slots • ₹3,500 Wallet
                </div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-sky-600 transition" />
          </button>

          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-3">Candidate Personas</div>

          <button
            type="button"
            disabled={loading}
            onClick={() => handleQuickDemoLogin('arun.java@example.com', 'Candidate#2026', '/candidate')}
            className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 text-left transition group"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <User className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800 group-hover:text-emerald-700">
                  Arun Kumar (Candidate 1)
                </div>
                <div className="text-[11px] text-slate-500">
                  5.5 Yrs • Java Microservices • Job Assist Active
                </div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 transition" />
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => handleQuickDemoLogin('priya.fullstack@example.com', 'Candidate#2026', '/candidate')}
            className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 text-left transition group"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <User className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800 group-hover:text-emerald-700">
                  Priya Sharma (Candidate 2)
                </div>
                <div className="text-[11px] text-slate-500">
                  4.0 Yrs • Full-Stack Node/React • Job Assist Active
                </div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 transition" />
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => handleQuickDemoLogin('rohan.devops@example.com', 'Candidate#2026', '/candidate')}
            className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 text-left transition group"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <User className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800 group-hover:text-emerald-700">
                  Rohan Verma (Candidate 3)
                </div>
                <div className="text-[11px] text-slate-500">
                  6.0 Yrs • Cloud DevOps & SRE • AWS/Kubernetes
                </div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 transition" />
          </button>

          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-3">Platform Governance</div>

          <button
            type="button"
            disabled={loading}
            onClick={() => handleQuickDemoLogin('admin@workessy.com', 'WorkessyAdmin#2026', '/admin')}
            className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-200 hover:border-purple-500 hover:bg-purple-50/40 text-left transition group"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                <Shield className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800 group-hover:text-purple-700">
                  Global Super Admin
                </div>
                <div className="text-[11px] text-slate-500">
                  System Settings • Pricing • Audit Logs • AI Models
                </div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-purple-600 transition" />
          </button>
        </div>
      )}

      {/* 2. Login Form */}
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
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
                  className="text-xs font-medium text-emerald-600 hover:underline"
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
            className="w-full rounded-lg bg-emerald-600 py-2.5 text-xs font-semibold text-white shadow hover:bg-emerald-700 transition disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>
      )}

      {/* 3. Register Form */}
      {activeTab === 'register' && (
        <form onSubmit={handleRegister} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Account Role</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('candidate')}
                className={`py-2 px-3 rounded-lg border text-xs font-medium text-center transition ${
                  role === 'candidate'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Candidate
              </button>
              <button
                type="button"
                onClick={() => setRole('recruiter')}
                className={`py-2 px-3 rounded-lg border text-xs font-medium text-center transition ${
                  role === 'recruiter'
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Recruiter
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Priya Sharma"
              className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 9876543210"
              className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              minLength={6}
              className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 rounded-lg bg-emerald-600 py-2.5 text-xs font-semibold text-white shadow hover:bg-emerald-700 transition disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Complete Free Registration'}
          </button>
        </form>
      )}
    </Modal>
  );
};
