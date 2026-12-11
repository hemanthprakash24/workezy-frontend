export function formatYearsAndMonths(years?: number | null): string {
  if (years === undefined || years === null || isNaN(Number(years)) || Number(years) <= 0) {
    return 'Duration unverified';
  }
  const totalMonths = Math.round(Number(years) * 12);
  const yrs = Math.floor(totalMonths / 12);
  const mos = totalMonths % 12;
  if (yrs > 0 && mos > 0) {
    return `${yrs} yr${yrs > 1 ? 's' : ''} ${mos} mo${mos > 1 ? 's' : ''}`;
  }
  if (yrs > 0) {
    return `${yrs} yr${yrs > 1 ? 's' : ''}`;
  }
  return `${mos} mo${mos !== 1 ? 's' : ''}`;
}

export function formatMatchCategoryLabel(tier: string): string {
  switch (tier) {
    case '80_plus':
      return 'Tier 1: 80% and Above';
    case '70_to_79':
      return 'Tier 2: 70–79% Match';
    case '50_to_69':
      return 'Tier 3: 50–69% Match';
    case 'below_50':
      return 'Below 50% (Mandatory Check Failed)';
    default:
      return 'All Categories';
  }
}

export function shouldDisplayMatchesList(selectedTier: string): boolean {
  return Boolean(selectedTier && selectedTier.trim().length > 0);
}
