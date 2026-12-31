import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MERCHANT_IDENTITY } from '../config/merchantConfig';

export const Footer: React.FC = () => {
  const { pathname } = useLocation();
  const isWorkspaceRoute =
    pathname.startsWith('/agency') ||
    pathname.startsWith('/candidate') ||
    pathname.startsWith('/admin');

  if (isWorkspaceRoute) {
    return (
      <footer className="border-t border-slate-200 bg-white py-3 px-4 sm:px-6 lg:px-8 text-xs text-slate-500">
        <div className="mx-auto max-w-[1600px] flex flex-wrap items-center justify-between gap-2">
          <span>© 2026 {MERCHANT_IDENTITY.tradingName} · Unified Workspace</span>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/terms-and-conditions" className="hover:text-[#6246EA] transition">
              Terms
            </Link>
            <Link to="/privacy-policy" className="hover:text-[#6246EA] transition">
              Privacy
            </Link>
            <Link to="/refund-policy" className="hover:text-[#6246EA] transition">
              Refunds
            </Link>
            <Link to="/contact" className="hover:text-[#6246EA] transition">
              Support
            </Link>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-slate-200 bg-[#10162F] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <img
                src="/workezzy-logo.png?v=3e5424f2"
                alt="Workezzy"
                className="h-9 w-auto rounded-lg bg-white px-2 py-1 object-contain"
              />
            </Link>
            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              {MERCHANT_IDENTITY.tradingName}
              {MERCHANT_IDENTITY.legalBusinessName ? ` (${MERCHANT_IDENTITY.legalBusinessName})` : ''} is an Indian
              technology company developing intelligent solutions across cybersecurity, AI business leadership, and
              recruitment.
            </p>
            <p className="mt-3 text-xs text-slate-400">
              Support: <span className="text-slate-200">{MERCHANT_IDENTITY.supportEmail}</span>
            </p>
            <p className="mt-4 text-[11px] text-slate-500">© 2026 {MERCHANT_IDENTITY.tradingName}. All rights reserved.</p>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-white">Company</p>
            <ul className="mt-3.5 space-y-2 text-xs">
              <li><Link to="/about" className="hover:text-white transition">About Us</Link></li>
              <li><Link to="/about#vision" className="hover:text-white transition">Vision and Mission</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">Contact</Link></li>
              <li><Link to="/partners" className="hover:text-white transition">Partners</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-white">Products</p>
            <ul className="mt-3.5 space-y-2 text-xs">
              <li><Link to="/cybershield" className="hover:text-[#10B981] transition">Cyber THaD</Link></li>
              <li><Link to="/ai-chiefs" className="hover:text-[#F59E0B] transition">AI Boardroom</Link></li>
              <li><Link to="/hiresmart" className="hover:text-[#38BDF8] transition">HireSmart</Link></li>
              <li><Link to="/packages" className="hover:text-white transition">Packages</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-white">Resources</p>
            <ul className="mt-3.5 space-y-2 text-xs">
              <li><Link to="/downloads" className="hover:text-white transition">Download Apps (Desktop &amp; Mobile)</Link></li>
              <li><Link to="/jobs" className="hover:text-white transition">Find Jobs</Link></li>
              <li><Link to="/candidate/login" className="hover:text-white transition">Candidate Login</Link></li>
              <li><Link to="/academy" className="hover:text-white transition">Workezzy Academy</Link></li>
              <li><Link to="/demo" className="hover:text-white transition">Product Demo</Link></li>
              <li><Link to="/pricing" className="hover:text-white transition">Pricing</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-white">Legal &amp; Support</p>
            <ul className="mt-3.5 space-y-2 text-xs">
              <li><Link to="/privacy-policy" className="hover:text-white transition">Privacy Policy</Link></li>
              <li><Link to="/terms-and-conditions" className="hover:text-white transition">Terms</Link></li>
              <li><Link to="/refund-policy" className="hover:text-white transition">Refund Policy</Link></li>
              <li><Link to="/cancellation-policy" className="hover:text-white transition">Cancellation Policy</Link></li>
              <li><Link to="/shipping-and-delivery-policy" className="hover:text-white transition">Digital Delivery</Link></li>
              <li><Link to="/grievance-redressal" className="hover:text-white transition">Grievance Redressal</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">Customer Support</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
};
