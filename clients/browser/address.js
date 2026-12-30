export const RULE_CACHE_KEY = 'cybershield_cached_rules_v1';
export const RULE_REFRESH_ALARM = 'cybershield_rule_refresh';

export function address(raw) {
  try {
    const url = new URL(raw);
    if (!['https:', 'http:'].includes(url.protocol)) return '';
    return url.origin;
  } catch {
    return '';
  }
}

export async function getCachedRules() {
  if (typeof chrome === 'undefined' || !chrome.storage?.local) {
    return { rules: [], updatedAt: 0, count: 0 };
  }
  try {
    const stored = await chrome.storage.local.get(RULE_CACHE_KEY);
    const entry = stored?.[RULE_CACHE_KEY];
    if (entry && Array.isArray(entry.rules)) {
      return entry;
    }
  } catch {
    // Ignore storage read errors
  }
  return { rules: [], updatedAt: 0, count: 0 };
}

export async function refreshCachedRules(rulesPath = 'rules.json') {
  const url =
    typeof chrome !== 'undefined' && chrome.runtime?.getURL
      ? chrome.runtime.getURL(rulesPath)
      : rulesPath;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load rules (${response.status})`);
  }
  const rules = await response.json();
  const payload = {
    rules: Array.isArray(rules) ? rules : [],
    updatedAt: Date.now(),
    count: Array.isArray(rules) ? rules.length : 0,
  };

  if (typeof chrome !== 'undefined' && chrome.storage?.local) {
    await chrome.storage.local.set({ [RULE_CACHE_KEY]: payload });
  }
  return payload;
}

export function scheduleRuleRefresh(periodInMinutes = 360, onRefreshed) {
  if (typeof chrome !== 'undefined' && chrome.alarms) {
    chrome.alarms.create(RULE_REFRESH_ALARM, { periodInMinutes });
    chrome.alarms.onAlarm.addListener((alarm) => {
      if (alarm?.name === RULE_REFRESH_ALARM) {
        refreshCachedRules()
          .then((data) => onRefreshed?.(data))
          .catch(() => {});
      }
    });
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('online', () => {
      refreshCachedRules()
        .then((data) => onRefreshed?.(data))
        .catch(() => {});
    });
  }
}

export function matchLocalRule(rawUrl, rules = []) {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    return rules.find((rule) => {
      const filter = rule?.condition?.urlFilter || '';
      const domain = filter.replace(/^\|\|/, '').replace(/\^$/, '').toLowerCase();
      return domain && (host === domain || host.endsWith(`.${domain}`));
    }) || null;
  } catch {
    return null;
  }
}
