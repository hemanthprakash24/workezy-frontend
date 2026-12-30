import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Chrome,
  Download,
  Laptop,
  Monitor,
  ShieldCheck,
  Smartphone,
  Terminal,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { ProductBadge } from '../components/ui/DesignSystem';

const DOWNLOAD_ITEMS = [
  {
    id: 'windows',
    platform: 'Windows Desktop',
    badge: 'Lightweight Agent · 32 KB',
    title: 'CyberShield for Windows',
    description:
      'Ultra-lightweight Windows endpoint companion (.exe) with Windows Defender integration, device health heartbeat, and signed rule sync.',
    fileUrl: '/downloads/Workezzy-CyberShield-Windows.exe',
    fileName: 'Workezzy-CyberShield-Windows.exe',
    cta: 'Download for Windows (.exe)',
    icon: Monitor,
    accentClass: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1E3A8A]',
    btnClass: 'bg-[#1E3A8A] hover:bg-[#1E40AF] text-white',
    available: true,
  },
  {
    id: 'android',
    platform: 'Android Mobile',
    badge: 'Android APK · 2.4 MB',
    title: 'CyberShield for Android',
    description:
      'Installable Android protection app with scam call screening, WhatsApp share-to-check, QR/link scanner, VPN DNS firewall, and 6-language alerts.',
    fileUrl: '/downloads/workezzy-cybershield-android.apk',
    fileName: 'workezzy-cybershield-android.apk',
    cta: 'Download Android APK',
    icon: Smartphone,
    accentClass: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#064E3B]',
    btnClass: 'bg-[#064E3B] hover:bg-[#065F46] text-white',
    available: true,
  },
  {
    id: 'unix',
    platform: 'macOS & Linux',
    badge: 'Node Companion · 4.6 KB',
    title: 'CyberShield for macOS & Linux',
    description:
      'Lightweight cross-platform companion script for macOS and Linux workstations with signed threat rule sync and heartbeat monitoring.',
    fileUrl: '/downloads/workezzy-cybershield-unix.mjs',
    fileName: 'workezzy-cybershield-unix.mjs',
    cta: 'Download Unix Companion (.mjs)',
    icon: Terminal,
    accentClass: 'border-[#DDD6FE] bg-[#FAF5FF] text-[#4C1D95]',
    btnClass: 'bg-[#4C1D95] hover:bg-[#5B21B6] text-white',
    available: true,
  },
] as const;

export const DownloadsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#0F172A]">
      <SeoHead
        title="Download Workezzy Apps — Desktop & Mobile | Workezzy"
        description="Download lightweight Workezzy CyberShield apps for Windows, Android, macOS, and Linux, or access AI Chiefs and HireSmart directly on the web."
        canonicalPath="/downloads"
      />

      {/* Luxury Obsidian Hero */}
      <section className="bg-gradient-to-br from-[#090D1C] via-[#10162F] to-[#1E133D] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Desktop &amp; Mobile Downloads
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight">
            Download Workezzy for Desktop &amp; Mobile
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
            Lightweight installers built for low storage and fast startup. Download the CyberShield app for your phone or PC, or launch AI Chiefs and HireSmart directly in any browser.
          </p>
        </div>
      </section>

      {/* Download Cards */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {DOWNLOAD_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-3xl border border-[#E6DFD3] bg-white p-7 shadow-xs hover:shadow-md transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl border ${item.accentClass}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-700">
                      {item.badge}
                    </span>
                  </div>

                  <p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                    {item.platform}
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold text-slate-900">{item.title}</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.description}</p>
                </div>

                <a
                  href={item.fileUrl}
                  download={item.fileName}
                  className={`mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${item.btnClass}`}
                >
                  <Download className="h-4 w-4" aria-hidden="true" /> {item.cta}
                </a>
              </article>
            );
          })}
        </div>

        {/* Web & Browser Extension Strip */}
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[#E6DFD3] bg-white p-7">
            <ProductBadge theme="corporate">
              <Laptop className="h-3.5 w-3.5" aria-hidden="true" /> Web &amp; Cloud Workspaces
            </ProductBadge>
            <h3 className="mt-3 text-xl font-extrabold text-slate-900">
              AI Chiefs &amp; HireSmart (No Install Needed)
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Access AI CEO, AI Chief Sales Officer, and HireSmart directly from your desktop or mobile browser with zero installation.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/ai-chiefs"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#4C1D95] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#3E167A] transition"
              >
                Open AI Chiefs <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/hiresmart"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1E40AF] transition"
              >
                Open HireSmart <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-[#E6DFD3] bg-white p-7">
            <ProductBadge theme="cybershield">
              <Chrome className="h-3.5 w-3.5" aria-hidden="true" /> Browser &amp; Mobile Notes
            </ProductBadge>
            <h3 className="mt-3 text-xl font-extrabold text-slate-900">
              Activation &amp; Paid Subscription Notice
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              CyberShield installers are free to download for enrolled customers. Device protection activates once you sign in with an active paid plan or authorized partner code.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/cybershield"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#064E3B] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#065F46] transition"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> View CyberShield Plans
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50 transition"
              >
                Need Install Help?
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DownloadsPage;
