import { describe, it, expect } from 'vitest';
import {
  formatYearsAndMonths,
  formatMatchCategoryLabel,
  shouldDisplayMatchesList,
} from '../utils/matchFormatting';

describe('RequirementDetail Category-First & Experience Formatting Helpers', () => {
  it('formats fractional skill experience into exact years and months without rounding up', () => {
    expect(formatYearsAndMonths(35 / 12)).toBe('2 yrs 11 mos');
    expect(formatYearsAndMonths(3)).toBe('3 yrs');
    expect(formatYearsAndMonths(37 / 12)).toBe('3 yrs 1 mo');
    expect(formatYearsAndMonths(1)).toBe('1 yr');
    expect(formatYearsAndMonths(0)).toBe('Duration unverified');
    expect(formatYearsAndMonths(undefined)).toBe('Duration unverified');
  });

  it('keeps individual candidate list hidden until a category card is selected', () => {
    expect(shouldDisplayMatchesList('')).toBe(false);
    expect(shouldDisplayMatchesList('80_plus')).toBe(true);
    expect(shouldDisplayMatchesList('70_to_79')).toBe(true);
    expect(shouldDisplayMatchesList('50_to_69')).toBe(true);
    expect(shouldDisplayMatchesList('below_50')).toBe(true);
  });

  it('formats category labels cleanly', () => {
    expect(formatMatchCategoryLabel('80_plus')).toBe('Tier 1: 80% and Above');
    expect(formatMatchCategoryLabel('70_to_79')).toBe('Tier 2: 70–79% Match');
    expect(formatMatchCategoryLabel('50_to_69')).toBe('Tier 3: 50–69% Match');
    expect(formatMatchCategoryLabel('below_50')).toBe('Below 50% (Mandatory Check Failed)');
  });
});
