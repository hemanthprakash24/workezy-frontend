export function getAiChiefsLoginPath(pathname: string): string | null {
  if (pathname === '/agency/ai-ceo') return '/ai-chiefs/login?workspace=ai-ceo';
  if (pathname === '/agency/ai-cso') return '/ai-chiefs/login?workspace=ai-cso';
  if (pathname === '/agency/my-work' || pathname === '/my-work') return '/ai-chiefs/login?workspace=my-work';
  return null;
}

export function getAiChiefsLoginDestination(workspace: string | null, period: string | null, purchase: string | null = null, bundle: string | null = null): string {
  if (workspace === 'ai-ceo') return '/agency/ai-ceo';
  if (workspace === 'ai-cso') return '/agency/ai-cso';
  if (workspace === 'my-work') return '/agency/my-work';
  if(bundle && /^[a-f0-9]{24}$/i.test(bundle)) return '/packages?bundle='+bundle;
  return '/ai-chiefs?purchase='+(purchase==='ai-ceo'?'ai-ceo':'ai-cso')+'&period=' + (period === 'annual' ? 'annual' : 'monthly');
}
