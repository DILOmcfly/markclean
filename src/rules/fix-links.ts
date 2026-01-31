import type { SanitizeRule, SanitizeOptions } from '../types.js';

/**
 * Fix malformed markdown links and images.
 * - Fix missing closing parentheses/brackets
 * - Fix spaces in link syntax
 * - Normalize reference-style links
 */
export const fixLinks: SanitizeRule = {
  id: 'fix-links',
  name: 'Fix Malformed Links',

  apply(input: string, _options: SanitizeOptions) {
    const fixes: string[] = [];
    let output = input;

    // Fix links with space between ] and ( → [text] (url) → [text](url)
    const spaceLinks = (output.match(/\]\s+\(/g) || []).length;
    if (spaceLinks > 0) {
      output = output.replace(/\]\s+\(/g, '](');
      fixes.push(`Fixed ${spaceLinks} link(s) with space between ] and (`);
    }

    // Fix unclosed link parentheses: [text](url  → [text](url)
    // Match [text](url-without-closing-paren at end of line
    output = output.replace(/(\[[^\]]+\]\([^\s)]+)$/gm, (match, group: string) => {
      // Check if there's already a closing paren
      if (!group.endsWith(')')) {
        fixes.push('Added missing closing parenthesis to link');
        return group + ')';
      }
      return match;
    });

    // Fix unclosed link brackets: [text(url) → [text](url)
    // This is a common copy-paste error — skip as too ambiguous

    // Fix image links with space: ! [alt](url) → ![alt](url)
    const spacedImages = (output.match(/!\s+\[/g) || []).length;
    if (spacedImages > 0) {
      output = output.replace(/!\s+\[/g, '![');
      fixes.push(`Fixed ${spacedImages} image link(s) with space after !`);
    }

    // Fix double-encoded URLs in links (common from copy-paste)
    // e.g., [text](url%2520path) → [text](url%20path)
    output = output.replace(/\]\(([^)]*%25(?:20|2F|3A|3D|26|3F)[^)]*)\)/g, (match, url: string) => {
      const decoded = url.replace(/%25(20|2F|3A|3D|26|3F)/g, '%$1');
      if (decoded !== url) {
        fixes.push('Fixed double-encoded URL in link');
        return `](${decoded})`;
      }
      return match;
    });

    return { output, fixes };
  },
};
