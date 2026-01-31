import { describe, it, expect } from 'vitest';
import { fixWhitespace } from '../../../src/rules/fix-whitespace.js';

const opts = { strict: false, verbose: false };
const strictOpts = { strict: true, verbose: false };

describe('fix-whitespace', () => {
  it('removes trailing whitespace', () => {
    const { output, fixes } = fixWhitespace.apply('hello   \nworld\t\n', opts);
    expect(output).toBe('hello\nworld\n');
    expect(fixes).toContainEqual(expect.stringContaining('trailing'));
  });

  it('converts CRLF to LF', () => {
    const { output, fixes } = fixWhitespace.apply('line1\r\nline2\r\n', opts);
    expect(output).toBe('line1\nline2\n');
    expect(fixes).toContainEqual(expect.stringContaining('CRLF'));
  });

  it('converts CR to LF', () => {
    const { output } = fixWhitespace.apply('line1\rline2\r', opts);
    expect(output).toBe('line1\nline2\n');
  });

  it('collapses excessive blank lines', () => {
    const { output, fixes } = fixWhitespace.apply('a\n\n\n\n\nb\n', opts);
    expect(output).toBe('a\n\n\nb\n');
    expect(fixes).toContainEqual(expect.stringContaining('Collapsed'));
  });

  it('ensures trailing newline', () => {
    const { output, fixes } = fixWhitespace.apply('no trailing newline', opts);
    expect(output).toBe('no trailing newline\n');
    expect(fixes).toContainEqual(expect.stringContaining('trailing newline'));
  });

  it('normalizes multiple trailing newlines', () => {
    const { output } = fixWhitespace.apply('text\n\n\n', opts);
    expect(output).toBe('text\n');
  });

  it('does not modify clean input', () => {
    const { output, fixes } = fixWhitespace.apply('clean text\n', opts);
    expect(output).toBe('clean text\n');
    // Should have minimal or no fixes
  });

  it('strict mode adds blank line before heading', () => {
    const { output, fixes } = fixWhitespace.apply('paragraph\n## Heading\n', strictOpts);
    expect(output).toContain('\n\n## Heading');
    expect(fixes).toContainEqual(expect.stringContaining('blank line before heading'));
  });
});
