# 🧹 markclean

**Your Markdown has trust issues. This fixes them.**

[![CI](https://github.com/DILOmcfly/markclean/actions/workflows/ci.yml/badge.svg)](https://github.com/DILOmcfly/markclean/actions)
[![npm](https://img.shields.io/npm/v/@aura-tools/markclean)](https://www.npmjs.com/package/@aura-tools/markclean)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/node-%3E%3D22-brightgreen)](https://nodejs.org)

---

## Quick Start

```bash
# Run directly with npx
npx @aura-tools/markclean messy-doc.md

# Or pipe it
cat README.md | npx @aura-tools/markclean --strict

# Install globally
npm install -g @aura-tools/markclean
markclean messy-doc.md
```

## What It Does

markclean takes messy Markdown and makes it clean. No AST parsing, no heavy dependencies — just fast regex-based fixes applied in the right order.

### ✨ Features

- 🔧 **Fix broken markdown** — unclosed HTML tags, malformed links
- 📊 **Normalize headings** — h4 used as top level? Now it's h1
- 🧹 **Strip HTML** — `<strong>` → `**bold**`, removes junk tags
- ✂️ **Fix whitespace** — trailing spaces, line endings, blank lines
- 📝 **Normalize lists** — mixed `*`, `+`, `-` → consistent `-`
- 📏 **Fix spacing** — too many blank lines, missing between blocks
- 🔒 **Strict mode** — publishing-ready output
- 🔀 **Pipe-friendly** — `cat file.md | markclean` just works
- 📋 **JSON diagnostics** — machine-readable output of what was fixed
- ✅ **CI mode** — `--check` exits 1 if issues found

## Usage

```bash
# Fix a file → stdout
markclean messy-doc.md

# Fix and save
markclean messy-doc.md > clean-doc.md

# Pipe from stdin
cat README.md | markclean

# Strict mode (publishing-ready)
markclean doc.md --strict

# CI check (exit 1 if dirty)
markclean README.md --check

# JSON diagnostics
markclean doc.md --json

# Verbose output
markclean doc.md --verbose
```

## Flags

| Flag | Short | Description |
|------|-------|-------------|
| `--strict` | `-s` | Publishing-ready output (extra spacing, strip all HTML) |
| `--check` | `-c` | Exit 1 if issues found (CI mode) |
| `--json` | `-j` | Output diagnostics as JSON |
| `--verbose` | | Detailed rule-by-rule output |
| `--version` | `-v` | Show version |
| `--help` | `-h` | Show help |

## Exit Codes

| Code | Meaning |
|------|---------|
| `0` | Clean or successfully fixed |
| `1` | Issues found (`--check` mode only) |
| `2` | Error (file not found, etc.) |

## Rules Applied (in order)

1. **fix-html** — Convert/strip HTML tags and comments
2. **fix-links** — Fix malformed links and images
3. **fix-headings** — Normalize heading levels and spacing
4. **fix-lists** — Normalize list markers to `-`
5. **fix-blank-lines** — Fix spacing around blocks
6. **fix-whitespace** — Trailing spaces, line endings, final newline

See [docs/rules.md](docs/rules.md) for the full rule reference.

## Programmatic API

```typescript
import { sanitize } from '@aura-tools/markclean';

const result = sanitize('#### Title\n\n<strong>bold</strong>\n', {
  strict: true,
});

console.log(result.output);    // # Title\n\n**bold**\n
console.log(result.changed);   // true
console.log(result.totalFixes); // 3
```

## Testing

```bash
npm test              # Run all tests
npm run test:watch    # Watch mode
npm run test:coverage # With coverage
```

## Development

```bash
git clone https://github.com/DILOmcfly/markclean
cd markclean
npm install
npm run build
node dist/cli.js --help
```

## Part of the Aura Tools Family

- 🧹 **markclean** — Sanitize messy Markdown *(you are here)*
- More tools coming soon...

## License

MIT © [Diego Farango](https://github.com/DILOmcfly)
