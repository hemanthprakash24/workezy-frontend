// Local heuristic only. A low result means no known indicators, never a safety guarantee.
export type QuickScamRisk = 'HIGH' | 'MEDIUM' | 'LOW';
const SHORTENERS = new Set(['bit.ly','tinyurl.com','t.co','rb.gy','cutt.ly','is.gd']);
export function classifyQuickScamRisk(raw: string): QuickScamRisk {
  const text = raw.normalize('NFKC').replace(/[\u200b-\u200d\ufeff]/g, '').trim().toLowerCase();
  // Match complete English words; substring checks flagged "shopping" as PIN.
  const credentials = /\b(?:upi|pin|otp|kyc|password|passcode)\b/.test(text) || /(?:\u0b93\u0b9f\u0bbf\u0baa\u0bbf|\u0b92\u0b9f\u0bbf\u0baa\u0bbf)/u.test(text);
  const money = /\b(?:collect|refund|lottery|prize|payment|transfer|pay|money|fee|deposit)\b/.test(text) || /\u0baa\u0ba3\u0bae|\u0b9a\u0bc6\u0bb2\u0bc1\u0ba4\u0bcd\u0ba4|\u0b85\u0ba9\u0bc1\u0baa\u0bcd\u0baa/u.test(text);
  const digitalArrest = /\bdigital\s+arrest\b/.test(text) || /\u0b9f\u0bbf\u0b9c\u0bbf\u0b9f\u0bcd\u0b9f\u0bb2\u0bcd\s+\u0b95\u0bc8\u0ba4\u0bc1/u.test(text);
  const authority = /\b(?:police|cbi|customs|ncb|trai|arrest|warrant)\b/.test(text) || /\u0baa\u0bcb\u0bb2\u0bc0\u0bb8\u0bcd|\u0b95\u0bbe\u0bb5\u0bb2\u0bcd\u0ba4\u0bc1\u0bb1\u0bc8|\u0b95\u0bc8\u0ba4\u0bc1/u.test(text);
  const request = /\b(?:share|send|enter|tell|provide|verify|confirm|submit|give|scan|click)\b/.test(text) || /\u0baa\u0b95\u0bbf\u0bb0|\u0b85\u0ba9\u0bc1\u0baa\u0bcd\u0baa|\u0b95\u0bca\u0b9f\u0bc1/u.test(text);
  const qr = /\b(?:qr|paytm|gpay|phonepe)\b|scan\s+to\s+receive/.test(text);
  let linkRisk = /\b(?:javascript|data|intent):|\bupi:\/\/pay\b/i.test(text);
  for (const token of text.match(/https?:\/\/[^\s<>]+|\b(?:bit\.ly|tinyurl\.com|t\.co|rb\.gy|cutt\.ly|is\.gd)\/[^\s<>]+/gi) || []) {
    try {
      const url = new URL(token.startsWith('http') ? token : 'https://' + token);
      const host = url.hostname.toLowerCase();
      if (url.protocol === 'http:' || SHORTENERS.has(host) || host.includes('xn--') ||
          !!url.username || !!url.password || /\.(?:apk|exe|scr|bat|cmd)$/i.test(url.pathname) ||
          host.endsWith('.ngrok.io') || host.endsWith('.ngrok-free.app')) linkRisk = true;
    } catch { linkRisk = true; }
  }
  if (digitalArrest || (authority && money) || (credentials && request) || (qr && (credentials || money)) ||
      (linkRisk && (credentials || money || authority || qr))) return 'HIGH';
  return credentials || money || authority || qr || linkRisk ? 'MEDIUM' : 'LOW';
}
