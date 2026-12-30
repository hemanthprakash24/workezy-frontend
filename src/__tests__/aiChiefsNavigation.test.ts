import { describe, expect, it } from 'vitest';
import { getAiChiefsLoginDestination, getAiChiefsLoginPath } from '../utils/aiChiefsNavigation';
describe('AI Chiefs dedicated login navigation', () => {
  it('routes both guarded AI workspaces to the AI Chiefs login', () => {
    expect(getAiChiefsLoginPath('/agency/ai-ceo')).toBe('/ai-chiefs/login?workspace=ai-ceo');
    expect(getAiChiefsLoginPath('/agency/ai-cso')).toBe('/ai-chiefs/login?workspace=ai-cso');
    expect(getAiChiefsLoginPath('/agency')).toBeNull();
    expect(getAiChiefsLoginPath('/agency/requirements')).toBeNull();
    expect(getAiChiefsLoginPath('/candidate')).toBeNull();
  });
  it('returns a signed-in user to the chosen workspace, preserving checkout otherwise', () => {
    expect(getAiChiefsLoginDestination('ai-ceo',null)).toBe('/agency/ai-ceo');
    expect(getAiChiefsLoginDestination('ai-cso','annual')).toBe('/agency/ai-cso');
    expect(getAiChiefsLoginDestination(null,'annual')).toBe('/ai-chiefs?purchase=ai-cso&period=annual');
    expect(getAiChiefsLoginDestination(null,null)).toBe('/ai-chiefs?purchase=ai-cso&period=monthly');
    expect(getAiChiefsLoginDestination(null,'annual','ai-ceo')).toBe('/ai-chiefs?purchase=ai-ceo&period=annual');
  });
  it('never accepts arbitrary redirects', () => {
    expect(getAiChiefsLoginDestination('https://example.com','unexpected')).toBe('/ai-chiefs?purchase=ai-cso&period=monthly');
  });
});
