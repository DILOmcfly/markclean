#!/usr/bin/env node

/**
 * markclean CLI — Sanitize messy Markdown from the command line.
 *
 * Usage:
 *   markclean file.md                  # Fix and print to stdout
 *   cat file.md | markclean            # Pipe-friendly
 *   markclean file.md --check          # CI mode (exit 1 if dirty)
 *   markclean file.md --json           # Diagnostics output
 *   markclean file.md --strict         # Publishing-ready
 */

import { readFileSync } from 'node:fs';
import { Command } from 'commander';
import { sanitize } from './sanitizer.js';
import type { DiagnosticsOutput } from './types.js';

const VERSION = '0.1.0';

function readStdin(): Promise<string> {
  return new Promise((resolve, reject) => {
    // If stdin is a TTY (no pipe), return empty
    if (process.stdin.isTTY) {
      resolve('');
      return;
    }

    const chunks: Buffer[] = [];
    process.stdin.on('data', (chunk) => chunks.push(chunk));
    process.stdin.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
    process.stdin.on('error', reject);
  });
}

async function main(): Promise<void> {
  const program = new Command();

  program
    .name('markclean')
    .description('🧹 Sanitize and fix messy Markdown')
    .version(VERSION, '-v, --version')
    .argument('[file]', 'Markdown file to sanitize (or pipe via stdin)')
    .option('-s, --strict', 'Enable strict mode for publishing-ready output', false)
    .option('-c, --check', 'Check mode — exit 1 if issues found (for CI)', false)
    .option('-j, --json', 'Output diagnostics as JSON', false)
    .option('--verbose', 'Show detailed rule-by-rule output', false);

  program.parse(process.argv);

  const opts = program.opts<{
    strict: boolean;
    check: boolean;
    json: boolean;
    verbose: boolean;
  }>();
  const args = program.args;

  let input: string;
  let fileName: string | null = null;

  try {
    if (args.length > 0 && args[0]) {
      // Read from file argument
      fileName = args[0];
      input = readFileSync(fileName, 'utf-8');
    } else {
      // Read from stdin
      input = await readStdin();
      if (!input) {
        program.help();
        return;
      }
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    process.stderr.write(`markclean: error reading input: ${message}\n`);
    process.exit(2);
  }

  const result = sanitize(input, {
    strict: opts.strict,
    verbose: opts.verbose,
  });

  // JSON diagnostics mode
  if (opts.json) {
    const diagnostics: DiagnosticsOutput = {
      version: VERSION,
      file: fileName,
      changed: result.changed,
      totalFixes: result.totalFixes,
      rules: result.rules.map((r) => ({
        id: r.ruleId,
        name: r.ruleName,
        fixCount: r.fixCount,
        fixes: r.fixes,
      })),
    };
    process.stdout.write(JSON.stringify(diagnostics, null, 2) + '\n');

    if (opts.check && result.changed) {
      process.exit(1);
    }
    return;
  }

  // Check mode — report and exit
  if (opts.check) {
    if (result.changed) {
      process.stderr.write(
        `markclean: ${fileName || 'stdin'} — ${result.totalFixes} issue(s) found\n`
      );
      if (opts.verbose) {
        for (const rule of result.rules) {
          if (rule.fixCount > 0) {
            process.stderr.write(`  ${rule.ruleName}: ${rule.fixCount} fix(es)\n`);
          }
        }
      }
      process.exit(1);
    } else {
      process.stderr.write(`markclean: ${fileName || 'stdin'} — clean ✓\n`);
      process.exit(0);
    }
    return;
  }

  // Default: output cleaned markdown to stdout
  process.stdout.write(result.output);
}

main().catch((err) => {
  process.stderr.write(`markclean: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(2);
});
