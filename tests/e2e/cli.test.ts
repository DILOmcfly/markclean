import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CLI = resolve(__dirname, '../../dist/cli.js');
const FIXTURES = resolve(__dirname, '../fixtures');

function run(args: string, input?: string): { stdout: string; stderr: string; code: number } {
  const cmdArgs = ['--no-warnings', CLI, ...args.split(/\s+/).filter(Boolean)];
  const result = spawnSync('node', cmdArgs, {
    encoding: 'utf-8',
    input,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  return {
    stdout: result.stdout || '',
    stderr: result.stderr || '',
    code: result.status ?? 2,
  };
}

describe('CLI e2e', () => {
  it('shows help with --help', () => {
    const { stdout, code } = run('--help');
    expect(code).toBe(0);
    expect(stdout).toContain('markclean');
    expect(stdout).toContain('--strict');
    expect(stdout).toContain('--check');
    expect(stdout).toContain('--json');
  });

  it('shows version with --version', () => {
    const { stdout, code } = run('--version');
    expect(code).toBe(0);
    expect(stdout.trim()).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('cleans a file from argument', () => {
    const { stdout, code } = run(`${FIXTURES}/messy-input.md`);
    expect(code).toBe(0);
    expect(stdout).toContain('# This is a title');
    expect(stdout).not.toContain('<strong>');
    expect(stdout).not.toContain('####');
  });

  it('cleans input from stdin pipe', () => {
    const { stdout, code } = run('', '#### Title\n\n<strong>bold</strong>\n');
    expect(code).toBe(0);
    expect(stdout).toContain('# Title');
    expect(stdout).toContain('**bold**');
  });

  it('--check exits 1 when issues found', () => {
    const { code, stderr } = run('--check', '#### Dirty\n\n* mixed\n+ markers\n');
    expect(code).toBe(1);
    expect(stderr).toContain('issue(s) found');
  });

  it('--check exits 0 when clean', () => {
    const { code, stderr } = run('--check', '# Clean\n\nParagraph.\n');
    expect(code).toBe(0);
    expect(stderr).toContain('clean');
  });

  it('--json outputs valid JSON', () => {
    const { stdout, code } = run('--json', '#### Title\n\n<strong>bold</strong>\n');
    expect(code).toBe(0);
    const parsed = JSON.parse(stdout);
    expect(parsed).toHaveProperty('version');
    expect(parsed).toHaveProperty('changed', true);
    expect(parsed).toHaveProperty('totalFixes');
    expect(parsed).toHaveProperty('rules');
    expect(Array.isArray(parsed.rules)).toBe(true);
  });

  it('--json --check exits 1 for dirty input', () => {
    const { stdout, code } = run('--json --check', '#### Title\n');
    expect(code).toBe(1);
    const parsed = JSON.parse(stdout);
    expect(parsed.changed).toBe(true);
  });

  it('--strict applies additional fixes', () => {
    // ## Heading → # Heading (level shift) + blank line added before
    const { stdout, code } = run('--strict', 'text\n## Heading\n');
    expect(code).toBe(0);
    expect(stdout).toContain('\n\n# Heading');
  });

  it('exits 2 on file not found', () => {
    const { code, stderr } = run('/nonexistent/file.md');
    expect(code).toBe(2);
    expect(stderr).toContain('error');
  });
});
