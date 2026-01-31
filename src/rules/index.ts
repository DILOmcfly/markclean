/**
 * Rule registry — rules are applied in order.
 * Order matters: HTML conversion before stripping, headings before whitespace, etc.
 */
import type { SanitizeRule } from '../types.js';
import { fixHtml } from './fix-html.js';
import { fixLinks } from './fix-links.js';
import { fixHeadings } from './fix-headings.js';
import { fixLists } from './fix-lists.js';
import { fixBlankLines } from './fix-blank-lines.js';
import { fixWhitespace } from './fix-whitespace.js';

/** All rules in application order */
export const allRules: SanitizeRule[] = [
  fixHtml,        // 1. Convert/strip HTML first (creates markdown equivalents)
  fixLinks,       // 2. Fix malformed links
  fixHeadings,    // 3. Normalize heading levels
  fixLists,       // 4. Normalize list markers
  fixBlankLines,  // 5. Fix blank line issues
  fixWhitespace,  // 6. Whitespace cleanup last (trailing spaces, line endings)
];

export { fixHtml, fixLinks, fixHeadings, fixLists, fixBlankLines, fixWhitespace };
