import { describe, it, expect } from 'vitest';
import { fixBlankLines } from '../../../src/rules/fix-blank-lines.js';

const opts = { strict: false, verbose: false };
const strictOpts = { strict: true, verbose: false };

describe('fix-blank-lines', () => {
  it('removes leading blank lines', () => {
    const { output, fixes } = fixBlankLines.apply('\n\n\nHello', opts);
    expect(output).toBe('Hello');
    expect(fixes).toContainEqual(expect.stringContaining('leading'));
  });

  it('adds blank line before code blocks', () => {
    const { output, fixes } = fixBlankLines.apply('text\n```\ncode\n```', opts);
    expect(output).toBe('text\n\n```\ncode\n```');
    expect(fixes).toContainEqual(expect.stringContaining('code block'));
  });

  it('adds blank line after code blocks', () => {
    const { output, fixes } = fixBlankLines.apply('```\ncode\n```\ntext', opts);
    expect(output).toBe('```\ncode\n```\n\ntext');
    expect(fixes).toContainEqual(expect.stringContaining('after'));
  });

  it('does not modify already correct spacing', () => {
    const input = 'text\n\n```\ncode\n```\n\nmore text';
    const { output } = fixBlankLines.apply(input, opts);
    expect(output).toBe(input);
  });

  it('strict mode adds blank line before blockquotes', () => {
    const { output } = fixBlankLines.apply('text\n> quote', strictOpts);
    expect(output).toBe('text\n\n> quote');
  });
});
