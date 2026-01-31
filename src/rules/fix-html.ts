import type { SanitizeRule, SanitizeOptions } from '../types.js';

/**
 * Strip HTML remnants from markdown.
 * Removes common HTML tags that shouldn't be in clean markdown.
 * Converts simple HTML to markdown equivalents where possible.
 */
export const fixHtml: SanitizeRule = {
  id: 'fix-html',
  name: 'Strip HTML Remnants',

  apply(input: string, options: SanitizeOptions) {
    const fixes: string[] = [];
    let output = input;

    // Convert <br> / <br/> / <br /> to newline
    const brCount = (output.match(/<br\s*\/?>/gi) || []).length;
    if (brCount > 0) {
      output = output.replace(/<br\s*\/?>/gi, '\n');
      fixes.push(`Converted ${brCount} <br> tag(s) to newlines`);
    }

    // Convert <strong>text</strong> to **text**
    const strongCount = (output.match(/<strong>(.*?)<\/strong>/gi) || []).length;
    if (strongCount > 0) {
      output = output.replace(/<strong>(.*?)<\/strong>/gi, '**$1**');
      fixes.push(`Converted ${strongCount} <strong> tag(s) to markdown bold`);
    }

    // Convert <em>text</em> to *text*
    const emCount = (output.match(/<em>(.*?)<\/em>/gi) || []).length;
    if (emCount > 0) {
      output = output.replace(/<em>(.*?)<\/em>/gi, '*$1*');
      fixes.push(`Converted ${emCount} <em> tag(s) to markdown italic`);
    }

    // Convert <code>text</code> to `text`
    const codeCount = (output.match(/<code>(.*?)<\/code>/gi) || []).length;
    if (codeCount > 0) {
      output = output.replace(/<code>(.*?)<\/code>/gi, '`$1`');
      fixes.push(`Converted ${codeCount} <code> tag(s) to markdown inline code`);
    }

    // Convert <a href="url">text</a> to [text](url)
    const linkCount = (output.match(/<a\s+href=["'](.*?)["']>(.*?)<\/a>/gi) || []).length;
    if (linkCount > 0) {
      output = output.replace(/<a\s+href=["'](.*?)["']>(.*?)<\/a>/gi, '[$2]($1)');
      fixes.push(`Converted ${linkCount} <a> tag(s) to markdown links`);
    }

    // Remove unclosed/orphaned HTML tags (common remnants)
    // Matches self-closing or opening tags without corresponding closing
    if (options.strict) {
      // In strict mode, strip ALL remaining HTML tags
      const remainingTags = output.match(/<\/?[a-zA-Z][a-zA-Z0-9]*[^>]*>/g);
      if (remainingTags && remainingTags.length > 0) {
        output = output.replace(/<\/?[a-zA-Z][a-zA-Z0-9]*[^>]*>/g, '');
        fixes.push(`Stripped ${remainingTags.length} remaining HTML tag(s) (strict mode)`);
      }
    } else {
      // In normal mode, strip common junk tags (div, span, p, etc.)
      const junkTags = /<\/?(div|span|p|section|article|header|footer|nav|main|aside|figure|figcaption|table|thead|tbody|tr|td|th|ul|ol|li|dl|dt|dd|blockquote|hr|img|input|button|form|label|select|option|textarea)(?:\s[^>]*)?\s*\/?>/gi;
      const junkCount = (output.match(junkTags) || []).length;
      if (junkCount > 0) {
        output = output.replace(junkTags, '');
        fixes.push(`Stripped ${junkCount} HTML structural tag(s)`);
      }
    }

    // Remove HTML comments
    const commentCount = (output.match(/<!--[\s\S]*?-->/g) || []).length;
    if (commentCount > 0) {
      output = output.replace(/<!--[\s\S]*?-->/g, '');
      fixes.push(`Removed ${commentCount} HTML comment(s)`);
    }

    return { output, fixes };
  },
};
