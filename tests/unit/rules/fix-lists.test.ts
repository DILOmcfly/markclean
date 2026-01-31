import { describe, it, expect } from 'vitest';
import { fixLists } from '../../../src/rules/fix-lists.js';

const opts = { strict: false, verbose: false };

describe('fix-lists', () => {
  it('converts * list markers to -', () => {
    const { output, fixes } = fixLists.apply('* Item one\n* Item two', opts);
    expect(output).toBe('- Item one\n- Item two');
    expect(fixes).toContainEqual(expect.stringContaining('*'));
  });

  it('converts + list markers to -', () => {
    const { output, fixes } = fixLists.apply('+ Item one\n+ Item two', opts);
    expect(output).toBe('- Item one\n- Item two');
    expect(fixes).toContainEqual(expect.stringContaining('+'));
  });

  it('keeps - markers unchanged', () => {
    const { output, fixes } = fixLists.apply('- Item one\n- Item two', opts);
    expect(output).toBe('- Item one\n- Item two');
    expect(fixes).toHaveLength(0);
  });

  it('handles mixed markers', () => {
    const { output } = fixLists.apply('* First\n+ Second\n- Third', opts);
    expect(output).toBe('- First\n- Second\n- Third');
  });

  it('handles nested lists with indentation', () => {
    const { output } = fixLists.apply('* Top\n  * Nested\n    * Deep', opts);
    expect(output).toBe('- Top\n  - Nested\n    - Deep');
  });

  it('does not affect ordered lists', () => {
    const { output, fixes } = fixLists.apply('1. First\n2. Second', opts);
    expect(output).toBe('1. First\n2. Second');
    expect(fixes).toHaveLength(0);
  });
});
