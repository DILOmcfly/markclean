# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2025-07-17

### Added
- Initial release
- Core sanitization engine with 6 rules
- Fix broken markdown (unclosed HTML tags, malformed links)
- Normalize heading levels (e.g., h4 as top → h1)
- Strip HTML remnants and convert to markdown equivalents
- Remove trailing whitespace, fix line endings
- Normalize list markers (*, + → consistent -)
- Fix blank line issues (excessive, missing between blocks)
- `--strict` mode for publishing-ready output
- `--check` mode for CI (exit 1 if issues found)
- `--json` diagnostics mode
- `--verbose` flag for detailed output
- Pipe-friendly: works with stdin and file arguments
- Full test suite (unit + e2e)
