import { describe, it, expect } from 'vitest';
import { fixHtml } from '../../../src/rules/fix-html.js';

const opts = { strict: false, verbose: false };
const strictOpts = { strict: true, verbose: false };

describe('fix-html', () => {
  it('converts <br> tags to newlines', () => {
    const { output, fixes } = fixHtml.apply('Line one<br>Line two<br/>Line three', opts);
    expect(output).toBe('Line one\nLine two\nLine three');
    expect(fixes).toContainEqual(expect.stringContaining('<br>'));
  });

  it('converts <strong> to markdown bold', () => {
    const { output } = fixHtml.apply('This is <strong>bold</strong> text', opts);
    expect(output).toBe('This is **bold** text');
  });

  it('converts <em> to markdown italic', () => {
    const { output } = fixHtml.apply('This is <em>italic</em> text', opts);
    expect(output).toBe('This is *italic* text');
  });

  it('converts <code> to markdown inline code', () => {
    const { output } = fixHtml.apply('Use <code>const x = 1</code> here', opts);
    expect(output).toBe('Use `const x = 1` here');
  });

  it('converts <a> tags to markdown links', () => {
    const { output } = fixHtml.apply('Visit <a href="https://example.com">Example</a>', opts);
    expect(output).toBe('Visit [Example](https://example.com)');
  });

  it('removes HTML comments', () => {
    const { output, fixes } = fixHtml.apply('Text <!-- hidden --> more text', opts);
    expect(output).toBe('Text  more text');
    expect(fixes).toContainEqual(expect.stringContaining('comment'));
  });

  it('strips structural tags in normal mode', () => {
    const { output } = fixHtml.apply('<div>Content</div>', opts);
    expect(output).toBe('Content');
  });

  it('strips ALL tags in strict mode', () => {
    const { output } = fixHtml.apply('Text <custom-tag>inside</custom-tag> end', strictOpts);
    expect(output).toBe('Text inside end');
  });

  it('handles mixed HTML', () => {
    const { output } = fixHtml.apply(
      '<div><strong>Bold</strong> and <em>italic</em></div>',
      opts
    );
    expect(output).toBe('**Bold** and *italic*');
  });
});
