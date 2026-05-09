/**
 * Pure cleanup pipeline. Mirrors the rust `textsanity-core` semantics so
 * output is consistent across ports. Defaults: NFKC + zero-width strip +
 * control strip + whitespace collapse + trim. Other operations opt-in.
 */

export interface Options {
  nfkc: boolean;
  stripZeroWidth: boolean;
  stripControl: boolean;
  collapseWhitespace: boolean;
  trim: boolean;
  asciiPunctuation: boolean;
  stripEmoji: boolean;
  asciiOnly: boolean;
}

export const DEFAULT_OPTIONS: Options = {
  nfkc: true,
  stripZeroWidth: true,
  stripControl: true,
  collapseWhitespace: true,
  trim: true,
  asciiPunctuation: false,
  stripEmoji: false,
  asciiOnly: false,
};

const ZERO_WIDTH = new Set([
  0x200b, 0x200c, 0x200d, 0x200e, 0x200f,
  0x202a, 0x202b, 0x202c, 0x202d, 0x202e,
  0x2060, 0x2061, 0x2062, 0x2063, 0x2064,
  0xfeff,
]);

const SMART_PUNCT_MAP: Record<number, string> = {
  0x2018: "'", 0x2019: "'", 0x201a: "'", 0x201b: "'",
  0x201c: '"', 0x201d: '"', 0x201e: '"', 0x201f: '"',
  0x2013: '-', 0x2014: '-', 0x2212: '-',
  0x2026: '...',
  0x00a0: ' ', 0x2007: ' ', 0x202f: ' ',
  0x00ab: '"', 0x00bb: '"',
};

export function sanitize(text: string, options: Partial<Options> = {}): string {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  // 1. NFKC.
  let s = opts.nfkc ? text.normalize('NFKC') : text;

  // 2. Char-level filter.
  let out = '';
  for (const ch of s) {
    const cp = ch.codePointAt(0)!;
    if (opts.stripZeroWidth && ZERO_WIDTH.has(cp)) continue;
    if (opts.stripControl && isStrippableControl(cp)) continue;
    if (opts.stripEmoji && isEmoji(cp)) continue;
    let mapped: string = ch;
    if (opts.asciiPunctuation && cp in SMART_PUNCT_MAP) {
      mapped = SMART_PUNCT_MAP[cp];
    }
    if (opts.asciiOnly) {
      // After punctuation conversion, drop anything still non-ASCII.
      if ([...mapped].some((c) => c.codePointAt(0)! > 0x7f)) continue;
    }
    out += mapped;
  }
  s = out;

  // 3. Collapse whitespace.
  if (opts.collapseWhitespace) {
    let collapsed = '';
    let prevSpace = false;
    for (const ch of s) {
      if (/\s/.test(ch)) {
        if (!prevSpace) collapsed += ' ';
        prevSpace = true;
      } else {
        collapsed += ch;
        prevSpace = false;
      }
    }
    s = collapsed;
  }

  // 4. Trim.
  if (opts.trim) s = s.trim();

  return s;
}

function isStrippableControl(cp: number): boolean {
  if (cp === 0x0a || cp === 0x09) return false; // \n, \t
  return cp <= 0x1f || (cp >= 0x7f && cp <= 0x9f);
}

function isEmoji(cp: number): boolean {
  return (
    (cp >= 0x1f300 && cp <= 0x1f5ff) ||
    (cp >= 0x1f600 && cp <= 0x1f64f) ||
    (cp >= 0x1f680 && cp <= 0x1f6ff) ||
    (cp >= 0x1f700 && cp <= 0x1f77f) ||
    (cp >= 0x1f780 && cp <= 0x1f7ff) ||
    (cp >= 0x1f800 && cp <= 0x1f8ff) ||
    (cp >= 0x1f900 && cp <= 0x1f9ff) ||
    (cp >= 0x1fa00 && cp <= 0x1fa6f) ||
    (cp >= 0x1fa70 && cp <= 0x1faff) ||
    (cp >= 0x2600 && cp <= 0x26ff) ||
    (cp >= 0x2700 && cp <= 0x27bf) ||
    (cp >= 0xfe0e && cp <= 0xfe0f)
  );
}
