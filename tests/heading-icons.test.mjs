import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HEADING_ICONS,
  renderHeadingIcon,
  headingIconPicture,
  updateStandaloneHeadings,
} from '../scripts/heading-icons.mjs';

test('renderHeadingIcon outputs valid animated dark and light SVGs for every README subtitle', () => {
  for (const id of Object.keys(HEADING_ICONS)) {
    for (const theme of ['dark', 'light']) {
      const svg = renderHeadingIcon(id, theme);
      assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, `${id}-${theme} header`);
      assert.match(svg, /<\/svg>\n$/, `${id}-${theme} closing`);
      assert.match(svg, /<animate(?:Transform)? /, `${id}-${theme} animation`);
      assert.doesNotMatch(svg, /<script|foreignObject|\bon\w+=/i, `${id}-${theme} safety`);
    }
  }
});

test('headingIconPicture renders adaptive light/dark picture markup with cache-buster', () => {
  const html = headingIconPicture('connect', 'icons-v2');
  assert.match(html, /\.\/assets\/icons\/connect-dark\.svg\?v=icons-v2/);
  assert.match(html, /\.\/assets\/icons\/connect-light\.svg\?v=icons-v2/);
  assert.match(html, /width="48" height="32"/);
});

test('updateStandaloneHeadings upgrades legacy emoji headings and is idempotent', () => {
  const sample = [
    '### 📺 Featured YouTube Videos',
    '### 📦 Top Repositories',
    "### ✍️ Festo's Random Quotes",
  ].join('\n\n');
  const upgraded = updateStandaloneHeadings(sample, 'icons-v1');
  assert.match(upgraded, /YOUTUBE-HEADING:START/);
  assert.match(upgraded, /REPOS-HEADING:START/);
  assert.match(upgraded, /QUOTES-HEADING:START/);
  assert.match(upgraded, /youtube-dark\.svg\?v=icons-v1/);
  assert.match(upgraded, /repos-dark\.svg\?v=icons-v1/);
  assert.match(upgraded, /quotes-dark\.svg\?v=icons-v1/);
  assert.equal(updateStandaloneHeadings(upgraded, 'icons-v1'), upgraded);
});
