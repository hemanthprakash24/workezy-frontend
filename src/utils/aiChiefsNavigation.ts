export function getAiChiefsLoginPath(pathname: string): string | null {
  if (pathname === '/agency/ai-ceo') return '/ai-chiefs/login?workspace=ai-ceo';
  if (pathname === '/agency/ai-cso') return '/ai-chiefs/login?workspace=ai-cso';
  return null;
}

export function getAiChiefsLoginDestination(workspace: string | null, period: string | null, purchase: string | null = null): string {
  if (workspace === 'ai-ceo') return '/agency/ai-ceo';
  if (workspace === 'ai-cso') return '/agency/ai-cso';
  return '/ai-chiefs?purchase='+(purchase==='ai-ceo'?'ai-ceo':'ai-cso')+'&period=' + (period === 'annual' ? 'annual' : 'monthly');
}
