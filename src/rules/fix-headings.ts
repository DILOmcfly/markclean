import type { SanitizeRule, SanitizeOptions } from '../types.js';

/**
 * Normalize heading levels.
 * If the minimum heading level is > 1, shift all headings up so the
 * top-level heading becomes h1.
 * Also fixes headings missing space after # (e.g., "#Title" → "# Title").
 */
export const fixHeadings: SanitizeRule = {
  id: 'fix-headings',
  name: 'Normalize Heading Levels',

  apply(input: string, _options: SanitizeOptions) {
    const fixes: string[] = [];
    let output = input;

    // Fix missing space after # in headings
    output = output.replace(/^(#{1,6})([^\s#])/gm, (_match, hashes: string, rest: string) => {
      fixes.push(`Added space after ${hashes} in heading`);
      return `${hashes} ${rest}`;
    });

    // Find all heading levels present
    const headingMatches = output.match(/^(#{1,6})\s/gm);
    if (!headingMatches || headingMatches.length === 0) {
      return { output, fixes };
    }

    const levels = headingMatches.map(m => m.trim().length);
    const minLevel = Math.min(...levels);

    if (minLevel > 1) {
      const shift = minLevel - 1;
      output = output.replace(/^(#{1,6})\s/gm, (match, hashes: string) => {
        const currentLevel = hashes.length;
        const newLevel = Math.max(1, currentLevel - shift);
        return '#'.repeat(newLevel) + ' ';
      });
      fixes.push(`Shifted heading levels by -${shift} (h${minLevel}→h1)`);
    }

    return { output, fixes };
  },
};
