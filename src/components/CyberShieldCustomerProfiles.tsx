import React, { useState } from 'react';

export type CustomerProtectTarget = 'mobile' | 'family' | 'shop' | 'business' | 'enterprise';
export type UxDisplayMode = 'simple' | 'professional';

const PROFILE_META: Record<
  CustomerProtectTarget,
  {
    enTitle: string;
    taTitle: string;
    questionLabel: string;
    defaultMode: UxDisplayMode;
    actionsEn: string[];
    actionsTa: string[];
  }
> = {
  mobile: {
    enTitle: 'My Mobile Protection',
    taTitle: 'எனது மொபைல் பாதுகாப்பு',
    questionLabel: 'My mobile',
    defaultMode: 'simple',
    actionsEn: ['Check a Call', 'Check a Message', 'Check a Link', 'Check a QR Code', 'Money Safety', 'Emergency Help (1930)'],
    actionsTa: ['அழைப்பைச் சரிபார்', 'செய்தியைச் சரிபார்', 'இணைப்பைச் சரிபார்', 'QR குறியீட்டைச் சரிபார்', 'பண பாதுகாப்பு', 'அவசர உதவி (1930)'],
  },
  family: {
    enTitle: 'My Family Protection',
    taTitle: 'எனது குடும்ப பாதுகாப்பு',
    questionLabel: 'My family',
    defaultMode: 'simple',
    actionsEn: ['Add Family Member', 'View Coverage (Private)', 'Consent-Based Alerts', 'Emergency Help (1930)'],
    actionsTa: ['குடும்ப உறுப்பினரைச் சேர்', 'பாதுகாப்பு நிலை', 'அவசர எச்சரிக்கை', 'அவசர உதவி (1930)'],
  },
  shop: {
    enTitle: 'My Shop Protection',
    taTitle: 'எனது கடை பாதுகாப்பு',
    questionLabel: 'My shop',
    defaultMode: 'simple',
    actionsEn: ['Money Safety', 'Check a Message', 'Check a Bill', 'Business Backup', 'CCTV Safety', 'Emergency Help (1930)'],
    actionsTa: ['பண பாதுகாப்பு', 'செய்தியைச் சரிபார்', 'பில்லை சரிபார்', 'தகவல் பாதுகாப்பு', 'CCTV பாதுகாப்பு', 'அவசர உதவி (1930)'],
  },
  business: {
    enTitle: 'My Business Protection',
    taTitle: 'எனது தொழில் பாதுகாப்பு',
    questionLabel: 'My business',
    defaultMode: 'simple',
    actionsEn: ['Owner Mobile Protection', 'Accounts Computer Safety', 'Tally & Billing Backup', 'Supplier Payment Safety', 'CCTV & Network Safety', 'Business Recovery'],
    actionsTa: ['உரிமையாளர் மொபைல்', 'கணக்கு கணினி பாதுகாப்பு', 'Tally & பில்லிங் காப்பு', 'சப்ளையர் பண பாதுகாப்பு', 'CCTV & நெட்வொர்க்', 'தொழில் மீட்பு'],
  },
  enterprise: {
    enTitle: 'Enterprise Security Command Centre',
    taTitle: 'நிறுவன பாதுகாப்பு கட்டுப்பாட்டு மையம்',
    questionLabel: "My company's employees and devices",
    defaultMode: 'professional',
    actionsEn: ['Security Overview', 'AI Chief Security Officer (Included)', 'Incidents & Devices', 'Network & Data Protection', 'Backup & Recovery', 'Vendor & AI Agent Security'],
    actionsTa: ['பாதுகாப்பு சுருக்கம்', 'AI தலைமை பாதுகாப்பு அதிகாரி', 'சம்பவங்கள் & சாதனங்கள்', 'நெட்வொர்க் & தரவு', 'காப்பு & மீட்பு', 'சப்ளையர் & AI பாதுகாப்பு'],
  },
};

export const TAMIL_VOICE_WARNING =
  'எச்சரிக்கை! இது மோசடியாக இருக்கலாம். பணம் அனுப்ப வேண்டாம். முதலில் சரிபார்க்கவும்.';

export const CyberShieldCustomerProfiles: React.FC<{
  lang: 'en' | 'ta';
  onSpeakTamil?: (text: string) => void;
}> = ({ lang, onSpeakTamil }) => {
  const [target, setTarget] = useState<CustomerProtectTarget>('mobile');
  const [mode, setMode] = useState<UxDisplayMode>('simple');

  const meta = PROFILE_META[target];
  const actions = lang === 'ta' ? meta.actionsTa : meta.actionsEn;

  const handleSelectTarget = (next: CustomerProtectTarget) => {
    setTarget(next);
    setMode(PROFILE_META[next].defaultMode);
  };

  return (
    <section className="rounded-2xl border border-teal-200 bg-white p-6 shadow-sm space-y-5" aria-label="Customer Protection Mode">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            {lang === 'ta' ? 'நீங்கள் எதைப் பாதுகாக்க விரும்புகிறீர்கள்?' : 'What would you like to protect?'}
          </p>
          <h2 className="text-2xl font-bold text-slate-900">
            {lang === 'ta' ? meta.taTitle : meta.enTitle}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode(mode === 'simple' ? 'professional' : 'simple')}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {mode === 'simple' ? 'Simple Mode' : 'Professional Mode'}
          </button>
          <button
            type="button"
            onClick={() => onSpeakTamil?.(TAMIL_VOICE_WARNING)}
            className="rounded-lg bg-teal-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-teal-700"
          >
            {lang === 'ta' ? 'தமிழ் குரல் எச்சரிக்கை' : 'Play Tamil Voice Guidance'}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(PROFILE_META) as CustomerProtectTarget[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => handleSelectTarget(key)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              target === key ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
            }`}
          >
            {PROFILE_META[key].questionLabel}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {actions.map((act) => (
          <div key={act} className="rounded-xl border border-slate-200 bg-slate-50 p-4 font-medium text-slate-900">
            {act}
          </div>
        ))}
      </div>

      <p className="text-xs text-slate-600">
        {lang === 'ta'
          ? TAMIL_VOICE_WARNING
          : 'Outcomes are reported clearly as Known threat detected, Suspicious — please verify, No known threat found in this check, or Unable to verify.'}
      </p>
    </section>
  );
};
