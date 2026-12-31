const REFERRAL_STORAGE_KEY = 'workezzy_referral_attribution_v1';
const REFERRAL_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export interface StoredReferralAttribution {
  code: string;
  capturedAt: number;
  sourcePath?: string;
}

export function normalizeReferralCode(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24) : '';
}

export function saveReferralCode(code: string, sourcePath?: string): string {
  const normalized = normalizeReferralCode(code);
  if (!normalized || typeof window === 'undefined') return '';
  const payload: StoredReferralAttribution = {
    code: normalized,
    capturedAt: Date.now(),
    sourcePath,
  };
  try {
    window.sessionStorage.setItem(REFERRAL_STORAGE_KEY, JSON.stringify(payload));
    window.localStorage.setItem(REFERRAL_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  return normalized;
}

export function getStoredReferralCode(): string {
  if (typeof window === 'undefined') return '';
  try {
    const raw =
      window.sessionStorage.getItem(REFERRAL_STORAGE_KEY) ||
      window.localStorage.getItem(REFERRAL_STORAGE_KEY);
    if (!raw) return '';
    const parsed = JSON.parse(raw) as StoredReferralAttribution;
    if (!parsed?.code || !parsed?.capturedAt) return '';
    if (Date.now() - parsed.capturedAt > REFERRAL_TTL_MS) {
      clearStoredReferralCode();
      return '';
    }
    return normalizeReferralCode(parsed.code);
  } catch {
    return '';
  }
}

export function clearStoredReferralCode(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(REFERRAL_STORAGE_KEY);
    window.localStorage.removeItem(REFERRAL_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function captureReferralFromUrl(search: string, pathname?: string): string {
  if (!search) return getStoredReferralCode();
  const params = new URLSearchParams(search);
  const ref = params.get('ref') || params.get('referralCode');
  if (ref) {
    const saved = saveReferralCode(ref, pathname);
    if (saved) return saved;
  }
  return getStoredReferralCode();
}
