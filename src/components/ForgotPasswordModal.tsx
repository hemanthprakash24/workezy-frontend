import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Mail,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';
import { authApi } from '../api/authApi';
import { PasswordInput } from './PasswordInput';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultEmail?: string;
  dark?: boolean;
}

type ResetStep = 'request' | 'verify' | 'reset' | 'done';

function maskEmail(raw: string): string {
  const clean = raw.trim().toLowerCase();
  const [local, domain] = clean.split('@');
  if (!local || !domain) return clean;
  if (local.length <= 2) return `${local[0] || '*'}***@${domain}`;
  return `${local.slice(0, 2)}${'*'.repeat(Math.min(5, local.length - 2))}@${domain}`;
}

function getPasswordStrength(pw: string): { label: string; score: number; color: string } {
  if (!pw) return { label: 'Enter a password', score: 0, color: 'bg-slate-600' };
  let score = 0;
  if (pw.length >= 12) score += 1;
  if (pw.length >= 16) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { label: 'Weak (min 12 chars required)', score: 1, color: 'bg-rose-500' };
  if (score === 2) return { label: 'Fair', score: 2, color: 'bg-amber-500' };
  if (score === 3) return { label: 'Good', score: 3, color: 'bg-teal-500' };
  return { label: 'Strong', score: 4, color: 'bg-emerald-500' };
}

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
  isOpen,
  onClose,
  defaultEmail = '',
  dark = false,
}) => {
  const [step, setStep] = useState<ResetStep>('request');
  const [email, setEmail] = useState(defaultEmail);
  const [otpCode, setOtpCode] = useState('');
  const [resetAuthToken, setResetAuthToken] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);
  const [resendCooldownSec, setResendCooldownSec] = useState(0);
  const [otpExpiresSec, setOtpExpiresSec] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const otpInputRef = useRef<HTMLInputElement | null>(null);

  const resetSensitiveState = () => {
    setStep('request');
    setOtpCode('');
    setResetAuthToken(null);
    setNewPassword('');
    setConfirmPassword('');
    setDevCodeHint(null);
    setResendCooldownSec(0);
    setOtpExpiresSec(0);
    setError(null);
    setLoading(false);
  };

  const handleClose = () => {
    resetSensitiveState();
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    setEmail(defaultEmail);
  }, [isOpen, defaultEmail]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || resendCooldownSec <= 0) return;
    const t = setInterval(() => setResendCooldownSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [isOpen, resendCooldownSec]);

  useEffect(() => {
    if (!isOpen || otpExpiresSec <= 0 || step !== 'verify') return;
    const t = setInterval(() => setOtpExpiresSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [isOpen, otpExpiresSec, step]);

  useEffect(() => {
    if (step === 'verify') {
      setTimeout(() => otpInputRef.current?.focus(), 50);
    }
  }, [step]);

  if (!isOpen) return null;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleRequestCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const res = await authApi.forgotPassword({ email: email.trim().toLowerCase() });
      if (res.data.success) {
        setOtpCode('');
        setResetAuthToken(null);
        setNewPassword('');
        setConfirmPassword('');
        setStep('verify');
        setResendCooldownSec(Number(res.data.cooldownSeconds ?? 60));
        setOtpExpiresSec(Number(res.data.expiresInSeconds ?? 600));
        setDevCodeHint(res.data.otpCode || null);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpInputChange = (rawValue: string) => {
    if (/[^\d\s]/.test(rawValue)) {
      setError('Verification code must contain 6 numeric digits only.');
    } else {
      setError(null);
    }
    const digitsOnly = rawValue.replace(/\D/g, '').slice(0, 6);
    setOtpCode(digitsOnly);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (!/^\d{6}$/.test(otpCode)) {
      setError('Please enter a valid 6-digit numeric verification code.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await authApi.verifyResetOtp({
        email: email.trim().toLowerCase(),
        otpCode,
      });
      if (res.data.success && res.data.resetAuthToken) {
        setResetAuthToken(res.data.resetAuthToken);
        setOtpCode('');
        setNewPassword('');
        setConfirmPassword('');
        setStep('reset');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid or expired verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (!resetAuthToken) {
      setError('Verification expired. Please verify your email code again.');
      setStep('request');
      return;
    }
    if (newPassword.length < 12) {
      setError('Password must be at least 12 characters long.');
      return;
    }
    if (new TextEncoder().encode(newPassword).length > 72) {
      setError('Password exceeds the maximum 72-byte limit.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Password confirmation does not match.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await authApi.resetPassword({
        email: email.trim().toLowerCase(),
        newPassword,
        confirmPassword,
        resetAuthToken,
      });
      if (res.data.success) {
        setResetAuthToken(null);
        setNewPassword('');
        setConfirmPassword('');
        setStep('done');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update password.');
    } finally {
      setLoading(false);
    }
  };

  const strength = getPasswordStrength(newPassword);
  const stepIndex = step === 'request' ? 1 : step === 'verify' ? 2 : 3;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="forgot-password-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
    >
      <div
        className={`relative w-full max-w-md rounded-2xl border p-6 shadow-2xl ${
          dark ? 'border-slate-800 bg-slate-950 text-white' : 'border-slate-200 bg-white text-slate-900'
        }`}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close modal"
          className={`absolute right-4 top-4 rounded-lg p-1.5 ${
            dark ? 'text-slate-400 hover:bg-slate-800 hover:text-white' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
          }`}
        >
          <X className="h-4 w-4" />
        </button>

        {step !== 'done' && (
          <div className="mb-4 flex items-center gap-2 text-[11px] font-semibold">
            {[
              { n: 1, label: 'Email' },
              { n: 2, label: 'Verification' },
              { n: 3, label: 'New Password' },
            ].map((item) => (
              <div key={item.n} className="flex items-center gap-1.5 flex-1">
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${
                    stepIndex >= item.n
                      ? 'bg-indigo-600 text-white'
                      : dark
                      ? 'bg-slate-800 text-slate-400'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {item.n}
                </span>
                <span className={stepIndex >= item.n ? (dark ? 'text-slate-100' : 'text-slate-900') : 'text-slate-400'}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 mb-1">
          <KeyRound className="h-5 w-5 text-indigo-500" />
          <h3 id="forgot-password-title" className="text-base font-bold">
            {step === 'verify'
              ? 'Verify Your Email'
              : step === 'reset'
              ? 'Create New Password'
              : step === 'done'
              ? 'Password Updated'
              : 'Reset Password'}
          </h3>
        </div>

        <p className={`text-xs mb-4 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
          {step === 'request' && 'Enter your registered email address to receive a 6-digit verification code.'}
          {step === 'verify' && `Enter the 6-digit code sent to ${maskEmail(email)}.`}
          {step === 'reset' && 'Email verified. Choose a strong new password (minimum 12 characters).'}
        </p>

        {error && (
          <div
            role="alert"
            className="mb-3 flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/30 p-2.5 text-xs text-rose-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {step === 'request' && (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <div>
              <label htmlFor="reset-email-input" className="block text-xs font-semibold mb-1">
                Registered Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="reset-email-input"
                  type="email"
                  autoComplete="email"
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
              disabled={loading || !email.trim()}
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? 'Sending Verification Code...' : 'Send Verification Code'}
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="w-full inline-flex items-center justify-center gap-1 text-xs font-medium text-slate-400 hover:text-indigo-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Login
            </button>
          </form>
        )}

        {step === 'verify' && (
          <form onSubmit={handleVerifyOtp} autoComplete="off" className="space-y-4">
            {devCodeHint && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-2.5 text-xs font-semibold text-emerald-300">
                Dev Mode Verification Code: <span className="font-mono">{devCodeHint}</span>
              </div>
            )}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="reset-otp-input" className="block text-xs font-semibold">
                  6-Digit Verification Code
                </label>
                {otpExpiresSec > 0 && (
                  <span className="text-[11px] font-mono text-teal-400">
                    Expires in {formatTimer(otpExpiresSec)}
                  </span>
                )}
              </div>
              <input
                ref={otpInputRef}
                id="reset-otp-input"
                name="one-time-code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                autoComplete="one-time-code"
                data-1p-ignore="true"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) => handleOtpInputChange(e.target.value)}
                onPaste={(e) => {
                  e.preventDefault();
                  handleOtpInputChange(e.clipboardData.getData('text'));
                }}
                placeholder="000000"
                className={`w-full rounded-xl border py-3 px-3 text-base font-mono tracking-[0.5em] text-center ${
                  dark
                    ? 'border-slate-800 bg-slate-900 text-white'
                    : 'border-slate-300 bg-white text-slate-900'
                }`}
              />
            </div>

            <button
              type="submit"
              disabled={loading || otpCode.length !== 6}
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? 'Verifying Code...' : 'Verify Code'}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                disabled={loading || resendCooldownSec > 0}
                onClick={() => handleRequestCode()}
                className="inline-flex items-center gap-1 font-semibold text-indigo-400 hover:underline disabled:opacity-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {resendCooldownSec > 0 ? `Resend in ${resendCooldownSec}s` : 'Resend Code'}
              </button>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStep('request');
                    setOtpCode('');
                    setError(null);
                  }}
                  className="text-slate-400 hover:text-indigo-400"
                >
                  Change Email
                </button>
                <button type="button" onClick={handleClose} className="text-slate-400 hover:text-indigo-400">
                  Back to Login
                </button>
              </div>
            </div>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleResetPassword} autoComplete="off" className="space-y-4">
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-3 py-2 text-xs text-emerald-300">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Email Verified ({maskEmail(email)})</span>
            </div>

            <div>
              <label htmlFor="new-password-input" className="block text-xs font-semibold mb-1">
                New Password (min 12 chars)
              </label>
              <PasswordInput
                id="new-password-input"
                name="new-password"
                autoComplete="new-password"
                required
                minLength={12}
                value={newPassword}
                onChange={(val) => setNewPassword(val)}
                placeholder="At least 12 characters"
                dark={dark}
              />
              <div className="mt-2 space-y-1">
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all ${strength.color}`}
                    style={{ width: `${(strength.score / 4) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>{strength.label}</span>
                  <span>{newPassword.length}/72 chars</span>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="confirm-password-input" className="block text-xs font-semibold mb-1">
                Confirm New Password
              </label>
              <PasswordInput
                id="confirm-password-input"
                name="confirm-new-password"
                autoComplete="new-password"
                required
                minLength={12}
                value={confirmPassword}
                onChange={(val) => setConfirmPassword(val)}
                placeholder="Re-enter new password"
                dark={dark}
              />
            </div>

            <button
              type="submit"
              disabled={loading || newPassword.length < 12 || newPassword !== confirmPassword}
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="text-center space-y-4 py-2">
            <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
            <div className="space-y-1">
              <p className="text-sm font-bold">Password Updated Successfully</p>
              <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                All previous sessions have been signed out. Please sign in with your new password and complete MFA if enabled.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
            >
              Back to Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
