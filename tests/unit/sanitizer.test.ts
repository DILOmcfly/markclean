import { describe, it, expect } from 'vitest';
import { sanitize } from '../../src/sanitizer.js';

describe('sanitizer', () => {
  it('applies all rules and returns result', () => {
    const result = sanitize('#### Title\n\n<strong>bold</strong>\n\n* item\n');
    expect(result.changed).toBe(true);
    expect(result.totalFixes).toBeGreaterThan(0);
    expect(result.output).toContain('# Title');
    expect(result.output).toContain('**bold**');
    expect(result.output).toContain('- item');
  });

  it('returns changed=false for clean input', () => {
    const clean = '# Title\n\nParagraph text.\n';
    const result = sanitize(clean);
    expect(result.changed).toBe(false);
    expect(result.totalFixes).toBe(0);
  });

  it('collects rule results', () => {
    const result = sanitize('<strong>x</strong>\n* item\n');
    expect(result.rules.length).toBeGreaterThan(0);
    const htmlRule = result.rules.find(r => r.ruleId === 'fix-html');
    expect(htmlRule).toBeDefined();
    expect(htmlRule!.fixCount).toBeGreaterThan(0);
  });

  it('strict mode applies additional fixes', () => {
    // ## Heading gets shifted to # Heading (min level h2 → h1)
    // strict mode also adds blank line before heading (from fix-whitespace)
    const result = sanitize('text\n## Heading\n', { strict: true });
    expect(result.output).toContain('\n\n# Heading');
  });

  it('handles empty input', () => {
    const result = sanitize('');
    expect(result.changed).toBe(false);
    expect(result.output).toBe('');
  });
});
