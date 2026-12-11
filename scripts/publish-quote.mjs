import { readFile, writeFile, rename } from 'node:fs/promises';
import { rotate, quoteReadme } from '../quotes/engine.mjs';
import { syncCalendarIconFiles, updateCalendarHeading } from './calendar-icon.mjs';
const root = new URL('../', import.meta.url), path = new URL('assets/quote-state.json', root);
const state = JSON.parse(await readFile(path, 'utf8'));
const now = new Date();
const result = rotate(state, now);
const calendar = await syncCalendarIconFiles({ root, now });
const readmePath = new URL('README.md', root);
const readme = await readFile(readmePath, 'utf8');
const next = updateCalendarHeading(quoteReadme(readme, result.state.current), calendar.dateParts);
if (result.changed) {
  const temp = new URL('assets/.quote-state.tmp', root);
  await writeFile(temp, JSON.stringify(result.state, null, 2) + '\n'); await rename(temp, path);
}
if (readme !== next) await writeFile(readmePath, next);
console.log(result.changed ? `Published quote for slot ${result.state.current.slot}.` : 'This hourly slot is already published.');
if (calendar.changed) console.log(`Flipped calendar icon to ${calendar.dateParts.label} (${calendar.dateParts.isoDate}, ${calendar.dateParts.timeZone}).`);
