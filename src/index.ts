/**
 * @aura-tools/markclean
 * 🧹 Sanitize and fix messy Markdown
 *
 * @example
 * ```ts
 * import { sanitize } from '@aura-tools/markclean';
 *
 * const result = sanitize('####Title\n\nSome <strong>bold</strong> text');
 * console.log(result.output);
 * // # Title
 * //
 * // Some **bold** text
 * ```
 */

export { sanitize } from './sanitizer.js';
export { allRules } from './rules/index.js';
export type {
  SanitizeOptions,
  SanitizeResult,
  SanitizeRule,
  RuleResult,
  DiagnosticsOutput,
} from './types.js';
