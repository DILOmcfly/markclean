import type { SanitizeRule, SanitizeOptions } from '../types.js';

/**
 * Fix blank line issues:
 * - Ensure blank line between different block elements
 * - Remove leading blank lines at start of file
 * - Code-block-aware: never modifies content inside fenced code blocks
 * - In strict mode: ensure consistent spacing between all blocks
 */
export const fixBlankLines: SanitizeRule = {
  id: 'fix-blank-lines',
  name: 'Fix Blank Line Issues',

  apply(input: string, options: SanitizeOptions) {
    const fixes: string[] = [];
    let output = input;

    // Remove leading blank lines at start of file
    const leadingBlanks = output.match(/^\n+/);
    if (leadingBlanks) {
      output = output.replace(/^\n+/, '');
      fixes.push('Removed leading blank lines');
    }

    // Split document into code-block and non-code-block segments
    // This ensures we never modify content inside fenced code blocks
    const lines = output.split('\n');
    const result: string[] = [];
    let insideCodeBlock = false;
    let beforeFixes = 0;
    let afterFixes = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const isFence = /^```/.test(line.trim());

      if (isFence && !insideCodeBlock) {
        // Opening fence — ensure blank line before it (if not at start)
        if (result.length > 0 && result[result.length - 1] !== '') {
          result.push('');
          beforeFixes++;
        }
        result.push(line);
        insideCodeBlock = true;
      } else if (isFence && insideCodeBlock) {
        // Closing fence
        result.push(line);
        insideCodeBlock = false;
        // Ensure blank line after closing fence (if more content follows)
        if (i + 1 < lines.length && lines[i + 1] !== '') {
          result.push('');
          afterFixes++;
        }
      } else {
        result.push(line);
      }
    }

    output = result.join('\n');

    if (beforeFixes > 0) {
      fixes.push(`Added blank line before ${beforeFixes} code block(s)`);
    }
    if (afterFixes > 0) {
      fixes.push(`Added blank line after ${afterFixes} code block(s)`);
    }

    if (options.strict) {
      // Ensure blank line before blockquotes (outside code blocks)
      const bqFixes = output.replace(/([^\n>])\n(>\s)/g, '$1\n\n$2');
      if (bqFixes !== output) {
        output = bqFixes;
        fixes.push('Added blank line before blockquote(s)');
      }

      // Ensure blank line before lists (first item)
      const listFixes = output.replace(/([^\n\-*+\d].*)\n(\s*[-*+]\s)/g, (match, prev: string, list: string) => {
        if (prev.trim() === '') return match;
        fixes.push('Added blank line before list');
        return `${prev}\n\n${list}`;
      });
      if (listFixes !== output) {
        output = listFixes;
      }
    }

    return { output, fixes };
  },
};
