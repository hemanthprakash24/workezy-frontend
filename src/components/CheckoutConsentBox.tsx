import React from 'react';
import { Link } from 'react-router-dom';
import { POLICY_VERSION } from '../config/merchantConfig';

export const CheckoutConsentBox: React.FC<{
  accepted: boolean;
  onChange: (checked: boolean) => void;
  productLabel: string;
}> = ({ accepted, onChange, productLabel }) => (
  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
    <label className="flex items-start gap-2.5 cursor-pointer">
      <input
        type="checkbox"
        checked={accepted}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
      />
      <span className="leading-relaxed">
        I confirm my purchase of <strong>{productLabel}</strong> and agree to Workezzy&apos;s{' '}
        <Link to="/terms-and-conditions" target="_blank" className="text-indigo-600 underline font-medium">
          Terms &amp; Conditions
        </Link>
        ,{' '}
        <Link to="/privacy-policy" target="_blank" className="text-indigo-600 underline font-medium">
          Privacy Policy
        </Link>
        ,{' '}
        <Link to="/refund-policy" target="_blank" className="text-indigo-600 underline font-medium">
          Refund
        </Link>
        {' & '}
        <Link to="/cancellation-policy" target="_blank" className="text-indigo-600 underline font-medium">
          Cancellation Policy
        </Link>
        , and{' '}
        <Link to="/shipping-and-delivery-policy" target="_blank" className="text-indigo-600 underline font-medium">
          Digital Delivery Policy
        </Link>{' '}
        <span className="text-slate-400">({POLICY_VERSION})</span>.
      </span>
    </label>
  </div>
);
