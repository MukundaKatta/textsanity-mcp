import { strict as assert } from 'node:assert';
import { test } from 'node:test';

import { sanitize } from '../src/sanitizer.js';

test('default collapses and trims', () => {
  assert.equal(sanitize('  hello   world  '), 'hello world');
});

test('nfkc normalizes ligature', () => {
  assert.equal(sanitize('ﬁle'), 'file');
});

test('zero-width stripped', () => {
  assert.equal(sanitize('hi​there﻿'), 'hithere');
});

test('control chars stripped except newline', () => {
  assert.equal(sanitize('a\x01b\nc'), 'ab c');
});

test('ascii_punctuation off by default', () => {
  assert.equal(sanitize('“hi”'), '“hi”');
});

test('ascii_punctuation replaces smart quotes and dashes', () => {
  const r = sanitize('“hello” — world…', {
    asciiPunctuation: true,
  });
  assert.equal(r, '"hello" - world...');
});

test('ascii_only drops non-ascii', () => {
  assert.equal(sanitize('hello 你好 world', { asciiOnly: true }), 'hello world');
});

test('strip_emoji removes pictographs', () => {
  assert.equal(sanitize('hi 🌍 world 🚀', { stripEmoji: true }), 'hi world');
});

test('collapse off keeps runs', () => {
  assert.equal(sanitize('  hello   world  ', { collapseWhitespace: false }), 'hello   world');
});

test('trim off keeps edges', () => {
  assert.equal(sanitize('  hi  ', { trim: false, collapseWhitespace: false }), '  hi  ');
});

test('empty input', () => {
  assert.equal(sanitize(''), '');
});

test('idempotent on clean input', () => {
  const once = sanitize('hello world');
  const twice = sanitize(once);
  assert.equal(once, twice);
});

test('nfkc off preserves ligature', () => {
  assert.equal(sanitize('ﬁle', { nfkc: false }), 'ﬁle');
});

test('ascii_only preserves converted smart quotes', () => {
  const r = sanitize('“hi”', { asciiOnly: true, asciiPunctuation: true });
  assert.equal(r, '"hi"');
});

test('nbsp replaced by ascii_punctuation then collapsed', () => {
  // Non-breaking space → regular space → collapsed.
  assert.equal(sanitize('a b', { asciiPunctuation: true }), 'a b');
});
