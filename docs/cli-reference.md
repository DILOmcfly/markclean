# CLI Reference

## Usage

```bash
markclean [file] [options]
```

### Arguments

| Argument | Description |
|----------|-------------|
| `file` | Path to Markdown file (optional — reads stdin if omitted) |

### Options

| Flag | Short | Description |
|------|-------|-------------|
| `--strict` | `-s` | Enable strict mode for publishing-ready output |
| `--check` | `-c` | Check mode — exit 1 if issues found (for CI) |
| `--json` | `-j` | Output diagnostics as JSON instead of cleaned markdown |
| `--verbose` | | Show detailed rule-by-rule output on stderr |
| `--version` | `-v` | Show version number |
| `--help` | `-h` | Show help |

### Exit Codes

| Code | Meaning |
|------|---------|
| `0` | Clean (no issues) or successfully fixed |
| `1` | Issues found (only in `--check` mode) |
| `2` | Error (file not found, invalid input, etc.) |

## Examples

### Fix a file and print to stdout
```bash
markclean messy-doc.md
```

### Fix a file and save in-place
```bash
markclean messy-doc.md > clean-doc.md
```

### Pipe from another command
```bash
cat README.md | markclean --strict
```

### CI check (fails if dirty)
```bash
markclean README.md --check
```

### Get JSON diagnostics
```bash
markclean README.md --json
```

### Verbose check with JSON
```bash
markclean README.md --json --verbose --check
```
