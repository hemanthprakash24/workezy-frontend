import { describe, expect, it } from 'vitest';
import { classifyQuickScamRisk } from '../utils/cyberQuickCheck';
describe('Cyber THaD local scam checks', () => {
  it.each([
    'Your UPI refund: scan QR',
    'Digital arrest by police now pay',
    'Please share your OTP',
    'KYC update at http://example.invalid',
    'UPI PIN scan QR',
    '\u0b9f\u0bbf\u0b9c\u0bbf\u0b9f\u0bcd\u0b9f\u0bb2\u0bcd \u0b95\u0bc8\u0ba4\u0bc1',
  ])('marks risk indicator %s high', value => expect(classifyQuickScamRisk(value)).toBe('HIGH'));
  it.each(['Our shopping list includes rice', 'https://test.company.invalid', 'Meeting at 9 tomorrow', 'The company website is https://workezzy.co.in'])('avoids substring false positive: %s', value => expect(classifyQuickScamRisk(value)).toBe('LOW'));
  it.each(['QR scan','https://bit.ly/example','Please contact police','http://example.invalid'])('warns without claiming certainty: %s', value => expect(classifyQuickScamRisk(value)).toBe('MEDIUM'));
});
