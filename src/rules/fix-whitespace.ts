import type { SanitizeRule, SanitizeOptions } from '../types.js';

/**
 * Fix whitespace issues:
 * - Remove trailing whitespace on lines
 * - Normalize line endings to LF
 * - Collapse 3+ consecutive blank lines to 2
 * - Ensure file ends with single newline
 * - In strict mode: ensure blank line between blocks
 */
export const fixWhitespace: SanitizeRule = {
  id: 'fix-whitespace',
  name: 'Fix Whitespace Issues',

  apply(input: string, options: SanitizeOptions) {
    const fixes: string[] = [];
    let output = input;

    // Normalize line endings to LF
    if (output.includes('\r\n') || output.includes('\r')) {
      const crlfCount = (output.match(/\r\n/g) || []).length;
      const crCount = (output.match(/\r(?!\n)/g) || []).length;
      output = output.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
      if (crlfCount > 0) fixes.push(`Converted ${crlfCount} CRLF line ending(s) to LF`);
      if (crCount > 0) fixes.push(`Converted ${crCount} CR line ending(s) to LF`);
    }

    // Remove trailing whitespace on each line
    const trailingCount = (output.match(/[^\S\n]+$/gm) || []).length;
    if (trailingCount > 0) {
      output = output.replace(/[^\S\n]+$/gm, '');
      fixes.push(`Removed trailing whitespace from ${trailingCount} line(s)`);
    }

    // Collapse 3+ consecutive blank lines to 2 (one empty line between content)
    const excessiveBlanks = (output.match(/\n{4,}/g) || []).length;
    if (excessiveBlanks > 0) {
      output = output.replace(/\n{4,}/g, '\n\n\n');
      fixes.push(`Collapsed ${excessiveBlanks} excessive blank line group(s)`);
    }

    // Strict mode: ensure blank line before headings
    if (options.strict) {
      output = output.replace(/([^\n])\n(#{1,6}\s)/g, (match, before: string, heading: string) => {
        // Don't add if it's already at the start
        fixes.push('Added blank line before heading');
        return `${before}\n\n${heading}`;
      });

      // Ensure blank line after headings (before content)
      output = output.replace(/^(#{1,6}\s.*)\n([^#\n])/gm, (match, heading: string, next: string) => {
        fixes.push('Added blank line after heading');
        return `${heading}\n\n${next}`;
      });
    }

    // Ensure file ends with exactly one newline
    if (output.length > 0) {
      const trimmed = output.replace(/\n+$/, '');
      if (trimmed !== output.replace(/\n$/, '')) {
        if (!output.endsWith('\n') || output.endsWith('\n\n')) {
          output = trimmed + '\n';
          fixes.push('Normalized trailing newline');
        }
      } else if (!output.endsWith('\n')) {
        output = output + '\n';
        fixes.push('Added missing trailing newline');
      }
    }

    return { output, fixes };
  },
};
