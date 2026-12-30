/** Customer-facing display brand; legacy route, service and download IDs stay unchanged. */
export const CYBER_BRAND = 'Cyber THaD';

/** Rebrand legacy product names returned by older services or persisted settings. */
export function cyberDisplay(text: string): string {
  return text.replace(/Cyber\s*Shield(?:\s+AI)?/gi, CYBER_BRAND);
}