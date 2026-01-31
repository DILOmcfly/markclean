import { describe, it, expect } from 'vitest';
import { fixHeadings } from '../../../src/rules/fix-headings.js';

const opts = { strict: false, verbose: false };

describe('fix-headings', () => {
  it('adds space after # when missing', () => {
    // ##Title → ## Title → shifted to # Title (min level was h2)
    const { output, fixes } = fixHeadings.apply('##Title\n\n###Subtitle', opts);
    expect(output).toBe('# Title\n\n## Subtitle');
    expect(fixes.length).toBeGreaterThan(0);
  });

  it('shifts heading levels when min > 1', () => {
    const { output, fixes } = fixHeadings.apply('### Title\n\n#### Subtitle', opts);
    expect(output).toBe('# Title\n\n## Subtitle');
    expect(fixes).toContainEqual(expect.stringContaining('Shifted'));
  });

  it('does not shift when h1 is present', () => {
    const { output } = fixHeadings.apply('# Title\n\n## Subtitle', opts);
    expect(output).toBe('# Title\n\n## Subtitle');
  });

  it('handles document with no headings', () => {
    const { output, fixes } = fixHeadings.apply('Just some text\nAnother line', opts);
    expect(output).toBe('Just some text\nAnother line');
    expect(fixes).toHaveLength(0);
  });

  it('handles h4 as top level → becomes h1', () => {
    const { output } = fixHeadings.apply('#### Deep Title\n\n##### Deeper', opts);
    expect(output).toBe('# Deep Title\n\n## Deeper');
  });

  it('does not break heading with existing space', () => {
    // h1 with space already → no change (min level is already 1)
    const { output } = fixHeadings.apply('# Already Good', opts);
    expect(output).toBe('# Already Good');
  });
});
