# AGENTS.md — markclean

## Overview
`markclean` is a CLI tool that sanitizes and fixes messy Markdown. Built with TypeScript, pipe-friendly, composable, zero-dep (besides commander.js).

## Quick Commands
```bash
npm run build        # Compile TypeScript
npm test             # Run all tests (vitest)
npm run dev          # Watch mode compilation
npm run lint         # Type-check without emit
node dist/cli.js     # Run the CLI directly
```

## Architecture

### Core Flow
```
Input (file/stdin) → CLI parser → Sanitizer Engine → Rules (in order) → Output
```

### Rules Pipeline (applied in this order)
1. **fix-html** — Convert HTML to markdown equivalents, strip remnants
2. **fix-links** — Fix malformed links, missing parens, spaces
3. **fix-headings** — Normalize heading levels, fix missing spaces
4. **fix-lists** — Normalize list markers (*, + → -)
5. **fix-blank-lines** — Fix spacing around blocks
6. **fix-whitespace** — Trailing spaces, line endings, final newline

### Key Files
- `src/sanitizer.ts` — Core engine, applies rules in order
- `src/rules/index.ts` — Rule registry (order matters)
- `src/rules/*.ts` — One file per rule
- `src/cli.ts` — CLI with commander.js
- `src/types.ts` — All type definitions
- `tests/` — Unit tests per rule + e2e CLI tests

### Design Decisions
- **Regex/string-based** — No heavy AST parsers. Speed over perfection.
- **Rule order matters** — HTML conversion must happen before heading normalization.
- **Strict mode** — Extra rules for publishing (spacing between blocks).
- **Exit codes** — 0=ok, 1=issues (check mode), 2=error.

## Conventions
- TypeScript strict mode, ESM modules
- One rule per file in `src/rules/`
- Each rule implements `SanitizeRule` interface
- Tests mirror source structure
- No side effects in rules (pure functions)
