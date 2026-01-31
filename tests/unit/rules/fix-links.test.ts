import { describe, it, expect } from 'vitest';
import { fixLinks } from '../../../src/rules/fix-links.js';

const opts = { strict: false, verbose: false };

describe('fix-links', () => {
  it('fixes space between ] and ( in links', () => {
    const { output, fixes } = fixLinks.apply('[text] (url)', opts);
    expect(output).toBe('[text](url)');
    expect(fixes.length).toBeGreaterThan(0);
  });

  it('fixes multiple spaces between ] and (', () => {
    const { output } = fixLinks.apply('[text]   (url)', opts);
    expect(output).toBe('[text](url)');
  });

  it('fixes image links with space after !', () => {
    const { output, fixes } = fixLinks.apply('! [alt](img.png)', opts);
    expect(output).toBe('![alt](img.png)');
    expect(fixes).toContainEqual(expect.stringContaining('image'));
  });

  it('adds missing closing parenthesis to links', () => {
    const { output } = fixLinks.apply('[text](https://example.com', opts);
    expect(output).toBe('[text](https://example.com)');
  });

  it('does not modify correct links', () => {
    const { output, fixes } = fixLinks.apply('[text](https://example.com)', opts);
    expect(output).toBe('[text](https://example.com)');
    expect(fixes).toHaveLength(0);
  });

  it('fixes double-encoded URLs', () => {
    const { output } = fixLinks.apply('[text](path%2520with%2520spaces)', opts);
    expect(output).toBe('[text](path%20with%20spaces)');
  });

  it('handles multiple links on same line', () => {
    const { output } = fixLinks.apply('[a] (url1) and [b] (url2)', opts);
    expect(output).toBe('[a](url1) and [b](url2)');
  });
});
