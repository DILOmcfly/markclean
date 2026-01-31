/**
 * Core types for markclean sanitizer
 */

/** Options passed to the sanitizer engine */
export interface SanitizeOptions {
  /** Enable strict mode for publishing-ready output */
  strict: boolean;
  /** Enable verbose logging */
  verbose: boolean;
}

/** Result of a single rule application */
export interface RuleResult {
  /** The rule identifier */
  ruleId: string;
  /** Human-readable rule name */
  ruleName: string;
  /** Number of fixes applied by this rule */
  fixCount: number;
  /** Description of fixes applied */
  fixes: string[];
}

/** Full result of sanitization */
export interface SanitizeResult {
  /** The cleaned output text */
  output: string;
  /** Whether any changes were made */
  changed: boolean;
  /** Results from each rule */
  rules: RuleResult[];
  /** Total number of fixes applied */
  totalFixes: number;
}

/** A sanitization rule */
export interface SanitizeRule {
  /** Unique rule identifier (kebab-case) */
  id: string;
  /** Human-readable name */
  name: string;
  /** Apply the rule to input text, return transformed text and fix info */
  apply(input: string, options: SanitizeOptions): { output: string; fixes: string[] };
}

/** JSON diagnostics output structure */
export interface DiagnosticsOutput {
  version: string;
  file: string | null;
  changed: boolean;
  totalFixes: number;
  rules: Array<{
    id: string;
    name: string;
    fixCount: number;
    fixes: string[];
  }>;
}
