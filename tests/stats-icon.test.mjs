import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STATS_HEADING_START,
  STATS_HEADING_END,
  renderStatsIcon,
  updateStatsHeading,
} from '../scripts/stats-icon.mjs';

test('renderStatsIcon outputs valid animated dark and light SVGs', () => {
  for (const theme of ['dark', 'light']) {
    const svg = renderStatsIcon(theme);
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    assert.match(svg, /<\/svg>\n$/);
    assert.match(svg, /<animate /);
    assert.match(svg, new RegExp(`si-bg-${theme}`));
  }
});

test('updateStatsHeading upgrades legacy heading and is idempotent', () => {
  const legacy = '\n# 📊 GitHub Stats\n\n<div>stats</div>\n';
  const upgraded = updateStatsHeading(legacy, 'stats-v1');
  assert.ok(upgraded.includes(STATS_HEADING_START));
  assert.ok(upgraded.includes(STATS_HEADING_END));
  assert.match(upgraded, /stats-icon-dark\.svg\?v=stats-v1/);
  assert.match(upgraded, /stats-icon-light\.svg\?v=stats-v1/);
  assert.equal(updateStatsHeading(upgraded, 'stats-v1'), upgraded);
});
