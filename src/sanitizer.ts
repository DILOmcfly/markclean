/**
 * Core sanitization engine.
 * Applies rules in order, collects diagnostics.
 */
import type { SanitizeOptions, SanitizeResult, RuleResult } from './types.js';
import { allRules } from './rules/index.js';

const defaultOptions: SanitizeOptions = {
  strict: false,
  verbose: false,
};

/**
 * Sanitize markdown content by applying all rules in order.
 */
export function sanitize(input: string, options?: Partial<SanitizeOptions>): SanitizeResult {
  const opts: SanitizeOptions = { ...defaultOptions, ...options };
  const rules: RuleResult[] = [];
  let current = input;
  let totalFixes = 0;

  for (const rule of allRules) {
    const { output, fixes } = rule.apply(current, opts);
    const fixCount = fixes.length;
    totalFixes += fixCount;

    rules.push({
      ruleId: rule.id,
      ruleName: rule.name,
      fixCount,
      fixes,
    });

    if (opts.verbose && fixCount > 0) {
      process.stderr.write(`[markclean] ${rule.name}: ${fixCount} fix(es)\n`);
      for (const fix of fixes) {
        process.stderr.write(`  → ${fix}\n`);
      }
    }

    current = output;
  }

  return {
    output: current,
    changed: current !== input,
    rules,
    totalFixes,
  };
}
