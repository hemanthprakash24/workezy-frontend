export type CyberLang = 'en' | 'hi' | 'ta' | 'ml' | 'te' | 'kn';

export const CYBER_LANGUAGES: Array<{ code: CyberLang; label: string; speechLocale: string }> = [
  { code: 'en', label: 'English', speechLocale: 'en-IN' },
  { code: 'hi', label: 'हिन्दी (Hindi)', speechLocale: 'hi-IN' },
  { code: 'ta', label: 'தமிழ் (Tamil)', speechLocale: 'ta-IN' },
  { code: 'ml', label: 'മലയാളം (Malayalam)', speechLocale: 'ml-IN' },
  { code: 'te', label: 'తెలుగు (Telugu)', speechLocale: 'te-IN' },
  { code: 'kn', label: 'ಕನ್ನಡ (Kannada)', speechLocale: 'kn-IN' },
];

export interface CyberI18nStrings {
  headline: string;
  subheading: string;
  question: string;
  plansNotice: string;
  signInCta: string;
  dashboardTitle: string;
  dashboardSubtitle: string;
  chooseProfile: string;
  warningText: string;
  listenVoice: string;
  categories: {
    mobile: { label: string; hint: string };
    family: { label: string; hint: string };
    shop: { label: string; hint: string };
    business: { label: string; hint: string };
  };
  profiles: {
    individual: string;
    family: string;
    shop: string;
    manufacturing: string;
    enterprise: string;
  };
}

export const CYBER_I18N: Record<CyberLang, CyberI18nStrings> = {
  en: {
    headline: 'Protect what matters.',
    subheading: 'Your money. Your family. Your business.',
    question: 'What do you want to protect?',
    plansNotice: '100% paid plans only. No free plans or trials. Live checkout is paused for invitation-only testing.',
    signInCta: 'Sign in or Register',
    dashboardTitle: 'CyberShield Security Dashboard',
    dashboardSubtitle: 'Simple protection tools for your mobile, family, shop, and business.',
    chooseProfile: 'Choose your protection view',
    warningText: 'Warning! This may be a scam. Do not send money. Verify first.',
    listenVoice: 'Listen to Safety Warning',
    categories: {
      mobile: { label: 'My Mobile', hint: 'Phone, UPI & scam protection' },
      family: { label: 'My Family', hint: 'Protect parents & family' },
      shop: { label: 'My Shop', hint: 'Billing, QR & Tally safety' },
      business: { label: 'My Business', hint: 'Office, factory & team devices' },
    },
    profiles: {
      individual: 'My Mobile Protection',
      family: 'My Family Protection',
      shop: 'My Shop Protection',
      manufacturing: 'My Business Protection',
      enterprise: 'Enterprise Security Command Centre',
    },
  },
  hi: {
    headline: 'जो ज़रूरी है, उसे सुरक्षित रखें।',
    subheading: 'आपका पैसा। आपका परिवार। आपका व्यवसाय।',
    question: 'आप क्या सुरक्षित रखना चाहते हैं?',
    plansNotice: 'केवल 100% सशुल्क योजनाएं। कोई मुफ्त योजना या ट्रायल नहीं। लाइव भुगतान आमंत्रण-परीक्षण के लिए रुका है।',
    signInCta: 'साइन इन या पंजीकरण करें',
    dashboardTitle: 'CyberShield सुरक्षा डैशबोर्ड',
    dashboardSubtitle: 'आपके मोबाइल, परिवार, दुकान और व्यवसाय के लिए सरल सुरक्षा उपकरण।',
    chooseProfile: 'अपना सुरक्षा दृश्य चुनें',
    warningText: 'चेतावनी! यह धोखाधड़ी हो सकती है। पैसे न भेजें। पहले जांच लें।',
    listenVoice: 'हिन्दी में चेतावनी सुनें',
    categories: {
      mobile: { label: 'मेरा मोबाइल', hint: 'फोन, UPI और धोखाधड़ी सुरक्षा' },
      family: { label: 'मेरा परिवार', hint: 'माता-पिता और परिवार की सुरक्षा' },
      shop: { label: 'मेरी दुकान', hint: 'बिलिंग, QR और Tally सुरक्षा' },
      business: { label: 'मेरा व्यवसाय', hint: 'ऑफिस, फैक्ट्री और टीम डिवाइस' },
    },
    profiles: {
      individual: 'मेरा मोबाइल सुरक्षा',
      family: 'मेरा परिवार सुरक्षा',
      shop: 'मेरी दुकान सुरक्षा',
      manufacturing: 'मेरा व्यवसाय सुरक्षा',
      enterprise: 'एंटरप्राइज़ सुरक्षा कमांड सेंटर',
    },
  },
  ta: {
    headline: 'முக்கியமானதைப் பாதுகாக்கவும்.',
    subheading: 'உங்கள் பணம். உங்கள் குடும்பம். உங்கள் தொழில்.',
    question: 'நீங்கள் எதைப் பாதுகாக்க விரும்புகிறீர்கள்?',
    plansNotice: '100% கட்டணத் திட்டங்கள் மட்டுமே. இலவச திட்டம் அல்லது சோதனை இல்லை. நேரடி கட்டணம் அழைப்பு-சோதனைக்காக நிறுத்தப்பட்டுள்ளது.',
    signInCta: 'உள்நுழைக அல்லது பதிவு செய்க',
    dashboardTitle: 'CyberShield பாதுகாப்பு டாஷ்போர்டு',
    dashboardSubtitle: 'உங்கள் மொபைல், குடும்பம், கடை மற்றும் தொழிலுக்கான எளிய பாதுகாப்பு கருவிகள்.',
    chooseProfile: 'உங்கள் பாதுகாப்பு பிரிவைத் தேர்ந்தெடுக்கவும்',
    warningText: 'எச்சரிக்கை! இது மோசடியாக இருக்கலாம். பணம் அனுப்ப வேண்டாம். முதலில் சரிபார்க்கவும்.',
    listenVoice: 'தமிழ் எச்சரிக்கை குரலைக் கேட்க',
    categories: {
      mobile: { label: 'எனது மொபைல்', hint: 'போன், UPI & மோசடி பாதுகாப்பு' },
      family: { label: 'எனது குடும்பம்', hint: 'பெற்றோர் & குடும்பப் பாதுகாப்பு' },
      shop: { label: 'எனது கடை', hint: 'பில்லிங், QR & Tally பாதுகாப்பு' },
      business: { label: 'எனது தொழில்', hint: 'அலுவலகம், ஆலை & குழு சாதனங்கள்' },
    },
    profiles: {
      individual: 'எனது மொபைல் பாதுகாப்பு',
      family: 'எனது குடும்ப பாதுகாப்பு',
      shop: 'எனது கடை பாதுகாப்பு',
      manufacturing: 'எனது தொழில் பாதுகாப்பு',
      enterprise: 'நிறுவன பாதுகாப்பு கட்டுப்பாட்டு மையம்',
    },
  },
  ml: {
    headline: 'പ്രധാനപ്പെട്ടവ സുരക്ഷിതമാക്കുക.',
    subheading: 'നിങ്ങളുടെ പണം. നിങ്ങളുടെ കുടുംബം. നിങ്ങളുടെ ബിസിനസ്സ്.',
    question: 'നിങ്ങൾ എന്താണ് സംരക്ഷിക്കാൻ ആഗ്രഹിക്കുന്നത്?',
    plansNotice: '100% പണമടച്ച പ്ലാനുകൾ മാത്രം. സൗജന്യ പ്ലാനുകളോ ട്രയലോ ഇല്ല. ലൈവ് പേയ്‌മെന്റ് താൽക്കാലികമായി നിർത്തിയിരിക്കുന്നു.',
    signInCta: 'സൈൻ ഇൻ അല്ലെങ്കിൽ രജിസ്റ്റർ ചെയ്യുക',
    dashboardTitle: 'CyberShield സുരക്ഷാ ഡാഷ്‌ബോർഡ്',
    dashboardSubtitle: 'നിങ്ങളുടെ മൊബൈൽ, കുടുംബം, കട, ബിസിനസ്സ് എന്നിവയ്ക്കുള്ള ലളിതമായ സുരക്ഷാ ടൂളുകൾ.',
    chooseProfile: 'നിങ്ങളുടെ സുരക്ഷാ വിഭാഗം തിരഞ്ഞെടുക്കുക',
    warningText: 'മുന്നറിയിപ്പ്! ഇത് തട്ടിപ്പായിരിക്കാം. പണം അയക്കരുത്. ആദ്യം പരിശോധിക്കുക.',
    listenVoice: 'സുരക്ഷാ മുന്നറിയിപ്പ് കേൾക്കുക',
    categories: {
      mobile: { label: 'എന്റെ മൊബൈൽ', hint: 'ഫോൺ, UPI, തട്ടിപ്പ് സുരക്ഷ' },
      family: { label: 'എന്റെ കുടുംബം', hint: 'മാതാപിതാക്കളെയും കുടുംബത്തെയും സംരക്ഷിക്കുക' },
      shop: { label: 'എന്റെ കട', hint: 'ബില്ലിംഗ്, QR & Tally സുരക്ഷ' },
      business: { label: 'എന്റെ ബിസിനസ്സ്', hint: 'ഓഫീസ്, ഫാക്ടറി & ടീം ഉപകരണങ്ങൾ' },
    },
    profiles: {
      individual: 'എന്റെ മൊബൈൽ സുരക്ഷ',
      family: 'എന്റെ കുടുംബ സുരക്ഷ',
      shop: 'എന്റെ കട സുരക്ഷ',
      manufacturing: 'എന്റെ ബിസിനസ്സ് സുരക്ഷ',
      enterprise: 'എന്റർപ്രൈസ് സുരക്ഷാ കമാൻഡ് സെന്റർ',
    },
  },
  te: {
    headline: 'ముఖ్యమైన వాటిని రక్షించండి.',
    subheading: 'మీ డబ్బు. మీ కుటుంబం. మీ వ్యాపారం.',
    question: 'మీరు దేనిని రక్షించాలనుకుంటున్నారు?',
    plansNotice: '100% చెల్లింపు ప్లాన్‌లు మాత్రమే. ఉచిత ప్లాన్‌లు లేదా ట్రయల్స్ లేవు. లైవ్ చెల్లింపు ఆహ్వాన పరీక్ష కోసం నిలిపివేయబడింది.',
    signInCta: 'సైన్ ఇన్ లేదా నమోదు చేయండి',
    dashboardTitle: 'CyberShield భద్రతా డ్యాష్‌బోర్డ్',
    dashboardSubtitle: 'మీ మొబైల్, కుటుంబం, దుకాణం మరియు వ్యాపారం కోసం సులభమైన భద్రతా సాధనాలు.',
    chooseProfile: 'మీ భద్రతా విభాగాన్ని ఎంచుకోండి',
    warningText: 'హెచ్చరిక! ఇది మోసం కావచ్చు. డబ్బు పంపవద్దు. ముందుగా సరిచూసుకోండి.',
    listenVoice: 'భద్రతా హెచ్చరిక వినండి',
    categories: {
      mobile: { label: 'నా మొబైల్', hint: 'ఫోన్, UPI & మోసం రక్షణ' },
      family: { label: 'నా కుటుంబం', hint: 'తల్లిదండ్రులు & కుటుంబ రక్షణ' },
      shop: { label: 'నా దుకాణం', hint: 'బిల్లింగ్, QR & Tally రక్షణ' },
      business: { label: 'నా వ్యాపారం', hint: 'ఆఫీసు, ఫ్యాక్టరీ & టీమ్ పరికరాలు' },
    },
    profiles: {
      individual: 'నా మొబైల్ రక్షణ',
      family: 'నా కుటుంబ రక్షణ',
      shop: 'నా దుకాణం రక్షణ',
      manufacturing: 'నా వ్యాపార రక్షణ',
      enterprise: 'ఎంటర్‌ప్రైజ్ భద్రతా కమాండ్ సెంటర్',
    },
  },
  kn: {
    headline: 'ಮುಖ್ಯವಾದುದನ್ನು ರಕ್ಷಿಸಿ.',
    subheading: 'ನಿಮ್ಮ ಹಣ. ನಿಮ್ಮ ಕುಟುಂಬ. ನಿಮ್ಮ ವ್ಯಾಪಾರ.',
    question: 'ನೀವು ಏನನ್ನು ರಕ್ಷಿಸಲು ಬಯಸುತ್ತೀರಿ?',
    plansNotice: '100% ಪಾವತಿಸಿದ ಯೋಜನೆಗಳು ಮಾತ್ರ. ಉಚಿತ ಯೋಜನೆಗಳು ಅಥವಾ ಟ್ರಯಲ್‌ಗಳಿಲ್ಲ. ಲೈವ್ ಪಾವತಿ ಆಮಂತ್ರಣ ಪರೀಕ್ಷೆಗಾಗಿ ತಾತ್ಕಾಲಿಕವಾಗಿ ನಿಲ್ಲಿಸಲಾಗಿದೆ.',
    signInCta: 'ಸೈನ್ ಇನ್ ಅಥವಾ ನೋಂದಾಯಿಸಿ',
    dashboardTitle: 'CyberShield ಭದ್ರತಾ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    dashboardSubtitle: 'ನಿಮ್ಮ ಮೊಬೈಲ್, ಕುಟುಂಬ, ಅಂಗಡಿ ಮತ್ತು ವ್ಯಾಪಾರಕ್ಕಾಗಿ ಸರಳ ಭದ್ರತಾ ಸಾಧನಗಳು.',
    chooseProfile: 'ನಿಮ್ಮ ಭದ್ರತಾ ವಿಭಾಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    warningText: 'ಎಚ್ಚರಿಕೆ! ಇದು ವಂಚನೆಯಾಗಿರಬಹುದು. ಹಣ ಕಳುಹಿಸಬೇಡಿ. ಮೊದಲು ಪರಿಶೀಲಿಸಿ.',
    listenVoice: 'ಭದ್ರತಾ ಎಚ್ಚರಿಕೆ ಕೇಳಿ',
    categories: {
      mobile: { label: 'ನನ್ನ ಮೊಬೈಲ್', hint: 'ಫೋನ್, UPI & ವಂಚನೆ ರಕ್ಷಣೆ' },
      family: { label: 'ನನ್ನ ಕುಟುಂಬ', hint: 'ಪೋಷಕರು & ಕುಟುಂಬ ರಕ್ಷಣೆ' },
      shop: { label: 'ನನ್ನ ಅಂಗಡಿ', hint: 'ಬಿಲ್ಲಿಂಗ್, QR & Tally ಸುರಕ್ಷತೆ' },
      business: { label: 'ನನ್ನ ವ್ಯಾಪಾರ', hint: 'ಕಚೇರಿ, ಕಾರ್ಖಾನೆ & ತಂಡದ ಸಾಧನಗಳು' },
    },
    profiles: {
      individual: 'ನನ್ನ ಮೊಬೈಲ್ ರಕ್ಷಣೆ',
      family: 'ನನ್ನ ಕುಟುಂಬ ರಕ್ಷಣೆ',
      shop: 'ನನ್ನ ಅಂಗಡಿ ರಕ್ಷಣೆ',
      manufacturing: 'ನನ್ನ ವ್ಯಾಪಾರ ರಕ್ಷಣೆ',
      enterprise: 'ಎಂಟರ್‌ಪ್ರೈಸ್ ಭದ್ರತಾ ಕಮಾಂಡ್ ಸೆಂಟರ್',
    },
  },
};

export function getSavedCyberLang(): CyberLang {
  if (typeof window === 'undefined') return 'en';
  const saved = window.localStorage.getItem('cybershield_lang') as CyberLang | null;
  return saved && saved in CYBER_I18N ? saved : 'en';
}

export function saveCyberLang(lang: CyberLang): void {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('cybershield_lang', lang);
  }
}
