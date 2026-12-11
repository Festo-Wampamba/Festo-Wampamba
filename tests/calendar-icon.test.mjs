import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import {
  DEFAULT_TIMEZONE,
  CALENDAR_HEADING_START,
  CALENDAR_HEADING_END,
  getLocalDateParts,
  renderCalendarIcon,
  updateCalendarHeading,
  syncCalendarIconFiles,
} from '../scripts/calendar-icon.mjs';

test('getLocalDateParts flips cleanly at Africa/Kampala midnight (UTC+3)', () => {
  const beforeMidnight = getLocalDateParts(new Date('2026-12-11T20:59:59Z'), DEFAULT_TIMEZONE);
  assert.equal(beforeMidnight.isoDate, '2026-12-11');
  assert.equal(beforeMidnight.monthUpper, 'DEC');
  assert.equal(beforeMidnight.day, '11');
  assert.equal(beforeMidnight.label, 'Dec 11');

  const atMidnight = getLocalDateParts(new Date('2026-12-11T21:00:00Z'), DEFAULT_TIMEZONE);
  assert.equal(atMidnight.isoDate, '2026-12-12');
  assert.equal(atMidnight.monthUpper, 'DEC');
  assert.equal(atMidnight.day, '12');
  assert.equal(atMidnight.label, 'Dec 12');
});

test('getLocalDateParts handles year-end and leap-day rollovers accurately', () => {
  const newYear = getLocalDateParts(new Date('2026-12-31T21:00:00Z'), DEFAULT_TIMEZONE);
  assert.equal(newYear.isoDate, '2027-01-01');
  assert.equal(newYear.monthUpper, 'JAN');
  assert.equal(newYear.day, '1');

  const leapDay = getLocalDateParts(new Date('2028-02-28T21:00:00Z'), DEFAULT_TIMEZONE);
  assert.equal(leapDay.isoDate, '2028-02-29');
  assert.equal(leapDay.monthUpper, 'FEB');
  assert.equal(leapDay.day, '29');
});

test('renderCalendarIcon outputs valid accessible dark and light SVGs for the given date', () => {
  const parts = getLocalDateParts(new Date('2026-12-11T21:20:00Z'), DEFAULT_TIMEZONE);
  for (const theme of ['dark', 'light']) {
    const svg = renderCalendarIcon(parts, theme);
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    assert.match(svg, /<\/svg>\n$/);
    assert.match(svg, /aria-label="Calendar showing Dec 12"/);
    assert.match(svg, />DEC<\/text>/);
    assert.match(svg, />12<\/text>/);
    assert.match(svg, new RegExp(`cal-hdr-${theme}`));
  }
});

test('updateCalendarHeading upgrades legacy heading and updates idempotently on date change', () => {
  const legacy = '---\n\n## 📅 Contribution Calendar\n\n<div>chart</div>\n';
  const dec12 = getLocalDateParts(new Date('2026-12-11T21:20:00Z'), DEFAULT_TIMEZONE);
  const upgraded = updateCalendarHeading(legacy, dec12);

  assert.ok(upgraded.includes(CALENDAR_HEADING_START));
  assert.ok(upgraded.includes(CALENDAR_HEADING_END));
  assert.match(upgraded, /calendar-icon-dark\.svg\?v=2026-12-12/);
  assert.match(upgraded, /calendar-icon-light\.svg\?v=2026-12-12/);
  assert.match(upgraded, /alt="Calendar showing Dec 12"/);
  assert.match(upgraded, /Contribution Calendar/);

  // Idempotent on the same date
  assert.equal(updateCalendarHeading(upgraded, dec12), upgraded);

  // Clean rollover to Dec 13
  const dec13 = getLocalDateParts(new Date('2026-12-12T21:00:00Z'), DEFAULT_TIMEZONE);
  const rolled = updateCalendarHeading(upgraded, dec13);
  assert.match(rolled, /calendar-icon-dark\.svg\?v=2026-12-13/);
  assert.match(rolled, /alt="Calendar showing Dec 13"/);
  assert.doesNotMatch(rolled, /2026-12-12/);
});

test('syncCalendarIconFiles writes once per date and skips unchanged hours', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'calendar-icon-test-'));
  try {
    await mkdir(join(dir, 'assets'));
    const root = pathToFileURL(`${dir}/`);
    const first = await syncCalendarIconFiles({ root, now: new Date('2026-12-11T21:00:00Z') });
    assert.equal(first.changed, true);
    assert.equal(first.dateParts.isoDate, '2026-12-12');

    const second = await syncCalendarIconFiles({ root, now: new Date('2026-12-12T10:00:00Z') });
    assert.equal(second.changed, false);

    const third = await syncCalendarIconFiles({ root, now: new Date('2026-12-12T21:00:00Z') });
    assert.equal(third.changed, true);
    assert.equal(third.dateParts.isoDate, '2026-12-13');

    const darkSvg = await readFile(join(dir, 'assets/calendar-icon-dark.svg'), 'utf8');
    assert.match(darkSvg, />13<\/text>/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
