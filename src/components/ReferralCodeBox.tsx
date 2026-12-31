import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CheckCircle2, Tag, X } from 'lucide-react';
import api from '../api/client';
import {
  captureReferralFromUrl,
  clearStoredReferralCode,
  getStoredReferralCode,
  normalizeReferralCode,
  saveReferralCode,
} from '../utils/referralAttribution';

export interface ReferralCodeBoxProps {
  product: 'cyber_thad' | 'hiresmart' | 'ai_chiefs';
  skuOrPlan?: string;
  onCodeChange?: (code: string) => void;
  className?: string;
}

export const ReferralCodeBox: React.FC<ReferralCodeBoxProps> = ({
  product,
  skuOrPlan,
  onCodeChange,
  className = '',
}) => {
  const location = useLocation();
  const [inputCode, setInputCode] = useState<string>(() => getStoredReferralCode());
  const [appliedCode, setAppliedCode] = useState<string>('');
  const [partnerLabel, setPartnerLabel] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [validating, setValidating] = useState<boolean>(false);

  const validateAndApply = async (rawCode: string, silentIfInvalid = false) => {
    const code = normalizeReferralCode(rawCode);
    if (!code) {
      setAppliedCode('');
      setPartnerLabel('');
      setStatusMessage('');
      setErrorMessage('');
      clearStoredReferralCode();
      onCodeChange?.('');
      return;
    }

    setValidating(true);
    setErrorMessage('');
    try {
      const res = await api.get('/growth/partners/validate', {
        params: { code, product, sku: skuOrPlan },
      });
      if (res.data?.valid) {
        const confirmed = res.data.referralCode || code;
        saveReferralCode(confirmed, location.pathname);
        setInputCode(confirmed);
        setAppliedCode(confirmed);
        setPartnerLabel(res.data.displayLabel || confirmed);
        setStatusMessage(`Referral code ${confirmed} applied`);
        onCodeChange?.(confirmed);
      } else if (!silentIfInvalid) {
        setAppliedCode('');
        setPartnerLabel('');
        setErrorMessage(res.data?.message || 'Referral code is not active.');
        onCodeChange?.('');
      }
    } catch (err: any) {
      if (!silentIfInvalid) {
        setAppliedCode('');
        setPartnerLabel('');
        setErrorMessage(err?.response?.data?.message || 'Unable to validate referral code.');
        onCodeChange?.('');
      }
    } finally {
      setValidating(false);
    }
  };

  useEffect(() => {
    const captured = captureReferralFromUrl(location.search, location.pathname);
    if (captured) {
      setInputCode(captured);
      void validateAndApply(captured, true);
    }
  }, [location.search, location.pathname, product]);

  const handleClear = () => {
    setInputCode('');
    setAppliedCode('');
    setPartnerLabel('');
    setStatusMessage('');
    setErrorMessage('');
    clearStoredReferralCode();
    onCodeChange?.('');
  };

  return (
    <div className={`rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 ${className}`} data-testid="referral-code-box">
      <div className="flex items-center justify-between gap-2 mb-2">
        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <Tag className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
          Partner / Referral Code (Optional)
        </label>
        <span className="text-[11px] text-slate-500">Same standard product pricing</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={inputCode}
          onChange={(e) => setInputCode(e.target.value.toUpperCase())}
          placeholder="Enter partner code (e.g. RAVI_TN01)"
          maxLength={24}
          className="flex-1 min-w-[180px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-mono uppercase text-slate-900 focus:border-indigo-500 focus:outline-none"
          data-testid="referral-code-input"
        />
        <button
          type="button"
          disabled={validating || !inputCode.trim()}
          onClick={() => void validateAndApply(inputCode, false)}
          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          data-testid="referral-code-apply-btn"
        >
          {validating ? 'Checking...' : 'Apply'}
        </button>
        {(appliedCode || inputCode) && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
            data-testid="referral-code-clear-btn"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        )}
      </div>

      {appliedCode && (
        <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-700" data-testid="referral-code-applied">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            {statusMessage} ({partnerLabel})
          </span>
        </div>
      )}

      {errorMessage && (
        <p className="mt-2 text-xs font-medium text-rose-600" data-testid="referral-code-error">
          {errorMessage}
        </p>
      )}
    </div>
  );
};
