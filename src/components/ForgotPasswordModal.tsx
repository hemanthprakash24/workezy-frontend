import React, { useState } from 'react';
import { X, Mail, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { authApi } from '../api/authApi';
import { PasswordInput } from './PasswordInput';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultEmail?: string;
  dark?: boolean;
}

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
  isOpen,
  onClose,
  defaultEmail = '',
  dark = false,
}) => {
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [email, setEmail] = useState(defaultEmail);
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await authApi.forgotPassword({ email: email.trim().toLowerCase() });
      if (res.data.success) {
        setStep('reset');
        setDevCodeHint(res.data.otpCode || null);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send reset code.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await authApi.resetPassword({
        email: email.trim().toLowerCase(),
        otpCode: otpCode.trim(),
        newPassword,
      });
      if (res.data.success) {
        setStep('done');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep('request');
    setOtpCode('');
    setNewPassword('');
    setDevCodeHint(null);
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
      <div
        className={`relative w-full max-w-md rounded-2xl border p-6 shadow-2xl ${
          dark ? 'border-slate-800 bg-slate-950 text-white' : 'border-slate-200 bg-white text-slate-900'
        }`}
      >
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <KeyRound className="h-5 w-5 text-indigo-500" />
          <h3 className="text-base font-bold">Reset Password</h3>
        </div>
        <p className={`text-xs mb-4 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
          Enter your registered email to receive a 6-digit verification code and set a new password.
        </p>

        {error && (
          <div className="mb-3 flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-2.5 text-xs text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {step === 'request' && (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Registered Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={`w-full rounded-xl border py-2.5 pl-10 pr-3 text-xs ${
                    dark
                      ? 'border-slate-800 bg-slate-900 text-white'
                      : 'border-slate-300 bg-white text-slate-900'
                  }`}
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? 'Sending Reset Code...' : 'Send Reset Code'}
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="space-y-4">
            {devCodeHint && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-800">
                Dev Mode Reset Code (no SMTP configured): <span className="font-mono">{devCodeHint}</span>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold mb-1">6-Digit Reset Code</label>
              <input
                type="text"
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="Enter 6-digit code"
                className={`w-full rounded-xl border py-2.5 px-3 text-xs font-mono tracking-widest text-center ${
                  dark
                    ? 'border-slate-800 bg-slate-900 text-white'
                    : 'border-slate-300 bg-white text-slate-900'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">New Password (min 6 chars)</label>
              <PasswordInput
                value={newPassword}
                onChange={setNewPassword}
                placeholder="Enter new password"
                minLength={6}
                dark={dark}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="text-center space-y-3 py-2">
            <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-500" />
            <p className="text-sm font-bold">Password Updated!</p>
            <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
              You can now sign in with your new password.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Back to Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
