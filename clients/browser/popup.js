import {
  address,
  getCachedRules,
  matchLocalRule,
  refreshCachedRules,
  scheduleRuleRefresh,
} from './address.js';

const LANG_KEY = 'cybershield_lang';

const WARNINGS = {
  en: {
    title: 'Review this address',
    safeNote:
      'Only the origin is shown. No path, query, fragment or credentials are included. Nothing was submitted.',
    unavailableNote: 'Open a web page and try again. This page cannot be shared.',
    blockedWarning:
      'Warning: This domain matches a CyberShield threat rule (phishing, fake banking, payment scam, or lookalike).',
    refreshBtn: 'Refresh rules',
    cachePrefix: 'Cached protection rules',
  },
  ta: {
    title: 'இந்த முகவரியைச் சரிபார்க்கவும்',
    safeNote:
      'தளத்தின் அடிப்படை முகவரி மட்டுமே காட்டப்படுகிறது. பாதை அல்லது தனிப்பட்ட தகவல் அனுப்பப்படவில்லை.',
    unavailableNote: 'ஒரு வலைப்பக்கத்தைத் திறந்து மீண்டும் முயற்சிக்கவும். இந்தப் பக்கத்தைப் பகிர முடியாது.',
    blockedWarning:
      'எச்சரிக்கை: இந்த தளம் CyberShield அச்சுறுத்தல் பட்டியலில் உள்ளது (ஃபிஷிங் / போலி வங்கி / கட்டண மோசடி).',
    refreshBtn: 'விதிகளைப் புதுப்பி',
    cachePrefix: 'சேமிக்கப்பட்ட பாதுகாப்பு விதிகள்',
  },
  hi: {
    title: 'इस पते की समीक्षा करें',
    safeNote:
      'केवल मुख्य पता दिखाया गया है। कोई पथ, क्वेरी या क्रेडेंशियल शामिल नहीं है और कुछ भी भेजा नहीं गया।',
    unavailableNote: 'कोई वेब पेज खोलें और पुनः प्रयास करें। यह पेज साझा नहीं किया जा सकता।',
    blockedWarning:
      'चेतावनी: यह डोमेन CyberShield सुरक्षा नियम से मेल खाता है (फ़िशिंग, नकली बैंकिंग या भुगतान धोखाधड़ी)।',
    refreshBtn: 'नियम रीफ़्रेश करें',
    cachePrefix: 'कैश किए गए सुरक्षा नियम',
  },
};

const field = document.querySelector('#address');
const note = document.querySelector('#note');
const warningEl = document.querySelector('#warning');
const cacheStatusEl = document.querySelector('#cache-status');
const titleEl = document.querySelector('#title');
const langSelect = document.querySelector('#lang');
const refreshBtn = document.querySelector('#refresh-rules');

let currentLang = 'en';
let currentUrl = '';
let cachedRuleData = { rules: [], updatedAt: 0, count: 0 };

function applyTranslations() {
  const t = WARNINGS[currentLang] || WARNINGS.en;
  if (titleEl) titleEl.textContent = t.title;
  if (refreshBtn) refreshBtn.textContent = t.refreshBtn;
  if (note) {
    note.textContent = field?.value ? t.safeNote : t.unavailableNote;
  }
  if (warningEl) {
    const matched = currentUrl ? matchLocalRule(currentUrl, cachedRuleData.rules) : null;
    warningEl.textContent = matched ? t.blockedWarning : '';
  }
  if (cacheStatusEl) {
    cacheStatusEl.textContent = `${t.cachePrefix}: ${cachedRuleData.count || 0}`;
  }
}

async function init() {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      const storedLang = await chrome.storage.local.get(LANG_KEY);
      if (storedLang?.[LANG_KEY] && WARNINGS[storedLang[LANG_KEY]]) {
        currentLang = storedLang[LANG_KEY];
      }
    }
  } catch {
    // Ignore storage read errors
  }

  if (langSelect) {
    langSelect.value = currentLang;
    langSelect.addEventListener('change', async (e) => {
      currentLang = e.target.value;
      applyTranslations();
      try {
        if (typeof chrome !== 'undefined' && chrome.storage?.local) {
          await chrome.storage.local.set({ [LANG_KEY]: currentLang });
        }
      } catch {
        // Ignore storage write errors
      }
    });
  }

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    currentUrl = tab?.url || '';
    if (field) field.value = address(currentUrl);
  } catch {
    currentUrl = '';
    if (field) field.value = '';
  }

  cachedRuleData = await getCachedRules();
  applyTranslations();

  try {
    cachedRuleData = await refreshCachedRules();
    applyTranslations();
  } catch {
    // Keep previously cached rules
  }

  scheduleRuleRefresh(360, (updated) => {
    cachedRuleData = updated;
    applyTranslations();
  });

  if (refreshBtn) {
    refreshBtn.addEventListener('click', async () => {
      try {
        cachedRuleData = await refreshCachedRules();
        applyTranslations();
      } catch {
        // Ignore refresh error
      }
    });
  }

  if (field) {
    field.addEventListener('click', () => field.select());
  }
}

init();
