import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../api/client';
import { Modal } from './Modal';
import { User, Briefcase, Mail, Phone, Lock, AlertCircle, CheckCircle } from 'lucide-react';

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

  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [authMethod, setAuthMethod] = useState<'password' | 'otp'>('password');
  
  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  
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
      const payload: any = { email: email.trim().toLowerCase() };
      if (authMethod === 'password') {
        payload.password = password;
      } else {
        payload.otpCode = otpCode.trim();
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
      const res = await api.post('/auth/send-otp', { email: email.trim().toLowerCase() });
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

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.post('/auth/register', {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        role: 'candidate',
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Workessy AI Authentication"
      subtitle="Sign in to your account or register to get started."
      maxWidth="max-w-md"
    >
      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-5">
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
          Candidate Registration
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

      {/* 1. Login Form */}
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
                placeholder="name@company.com"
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

          <div className="pt-3 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500">
              Recruitment Agency?{' '}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/agency');
                }}
                className="font-semibold text-indigo-600 hover:underline"
              >
                Access Agency Portal & Register
              </button>
            </p>
          </div>
        </form>
      )}

      {/* 2. Candidate Registration Form */}
      {activeTab === 'register' && (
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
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
            {loading ? 'Creating Candidate Profile...' : 'Complete Free Candidate Registration'}
          </button>

          <div className="pt-3 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500">
              Are you a recruitment agency?{' '}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/agency');
                }}
                className="font-semibold text-indigo-600 hover:underline"
              >
                Register Agency Account
              </button>
            </p>
          </div>
        </form>
      )}
    </Modal>
  );
};
