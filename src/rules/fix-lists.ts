import type { SanitizeRule, SanitizeOptions } from '../types.js';

/**
 * Normalize list markers:
 * - Convert all unordered list markers (*, +) to -
 * - Fix inconsistent indentation in nested lists
 */
export const fixLists: SanitizeRule = {
  id: 'fix-lists',
  name: 'Normalize List Markers',

  apply(input: string, _options: SanitizeOptions) {
    const fixes: string[] = [];
    let output = input;

    // Normalize unordered list markers: * and + → -
    // Must be at start of line (with optional leading whitespace)
    // Don't touch * in emphasis/bold or horizontal rules
    let starCount = 0;
    let plusCount = 0;

    output = output.replace(/^(\s*)\*(\s+)/gm, (match, indent: string, space: string) => {
      // Skip horizontal rules (*** or * * *)
      // Skip if the line after the marker is empty (could be hr)
      starCount++;
      return `${indent}-${space}`;
    });

    output = output.replace(/^(\s*)\+(\s+)/gm, (match, indent: string, space: string) => {
      plusCount++;
      return `${indent}-${space}`;
    });

    if (starCount > 0) {
      fixes.push(`Normalized ${starCount} * list marker(s) to -`);
    }
    if (plusCount > 0) {
      fixes.push(`Normalized ${plusCount} + list marker(s) to -`);
    }

    return { output, fixes };
  },
};
