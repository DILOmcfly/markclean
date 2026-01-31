# Rules Reference

markclean applies rules in a specific order. Each rule is independent and composable.

## Rule Pipeline

Rules run in this order (order matters for correctness):

### 1. fix-html — Strip HTML Remnants
- Converts `<strong>` → `**bold**`
- Converts `<em>` → `*italic*`
- Converts `<code>` → `` `code` ``
- Converts `<a href="url">text</a>` → `[text](url)`
- Converts `<br>` → newline
- Removes HTML comments (`<!-- -->`)
- Strips structural tags (`<div>`, `<span>`, `<p>`, etc.)
- **Strict mode:** strips ALL HTML tags

### 2. fix-links — Fix Malformed Links
- Removes space between `]` and `(` in links
- Adds missing closing `)` to links
- Fixes space after `!` in image links
- Fixes double-encoded URLs (`%2520` → `%20`)

### 3. fix-headings — Normalize Heading Levels
- Adds missing space after `#` (e.g., `##Title` → `## Title`)
- Shifts heading levels when minimum > h1 (e.g., all `####` → `#`)
- Preserves heading hierarchy

### 4. fix-lists — Normalize List Markers
- Converts `*` markers to `-`
- Converts `+` markers to `-`
- Preserves indentation for nested lists
- Does not affect ordered lists

### 5. fix-blank-lines — Fix Blank Line Issues
- Removes leading blank lines at start of file
- Adds blank line before code blocks (```)
- Adds blank line after code blocks
- **Strict mode:** adds blank line before blockquotes and lists

### 6. fix-whitespace — Fix Whitespace Issues
- Removes trailing whitespace on all lines
- Converts CRLF/CR line endings to LF
- Collapses 3+ consecutive blank lines to 2
- Ensures file ends with exactly one newline
- **Strict mode:** ensures blank lines before/after headings

## Strict Mode

When `--strict` is enabled, additional fixes are applied:
- All HTML tags are stripped (not just common structural ones)
- Blank lines are ensured before headings, blockquotes, and lists
- Blank lines are ensured after headings
