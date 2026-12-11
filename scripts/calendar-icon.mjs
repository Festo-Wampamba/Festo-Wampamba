import { readFile, writeFile, rename, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const DEFAULT_TIMEZONE = 'Africa/Kampala';
export const CALENDAR_HEADING_START = '<!-- CALENDAR-HEADING:START -->';
export const CALENDAR_HEADING_END = '<!-- CALENDAR-HEADING:END -->';
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function getLocalDateParts(now = new Date(), timeZone = DEFAULT_TIMEZONE) {
  const date = now instanceof Date ? now : new Date(now);
  if (Number.isNaN(date.getTime())) throw new Error('Invalid date provided to getLocalDateParts');

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const map = Object.fromEntries(parts.filter(part => part.type !== 'literal').map(part => [part.type, part.value]));
  const year = map.year;
  const month = map.month;
  const dayPadded = map.day;
  const monthIndex = Number(month) - 1;
  const day = String(Number(dayPadded));
  const monthShort = MONTHS_SHORT[monthIndex];

  if (!year || !monthShort || Number.isNaN(Number(day))) {
    throw new Error(`Unable to resolve local date for timezone ${timeZone}`);
  }

  return {
    year,
    month,
    monthShort,
    monthUpper: monthShort.toUpperCase(),
    day,
    dayPadded,
    isoDate: `${year}-${month}-${dayPadded}`,
    label: `${monthShort} ${day}`,
    timeZone,
  };
}

export function renderCalendarIcon(dateParts, theme = 'dark') {
  const isDark = theme === 'dark';
  const paper = isDark ? '#f6f8fa' : '#ffffff';
  const paperEdge = isDark ? '#d0d7de' : '#e6ebf1';
  const border = isDark ? '#30363d' : '#c9d1d9';
  const ink = '#1f2328';
  const ring = isDark ? '#d0d7de' : '#6e7781';
  const ringStroke = isDark ? '#24292f' : '#ffffff';
  const headerTop = '#ef4444';
  const headerBottom = '#dc2626';
  const headerRule = '#b91c1c';
  const title = `Calendar showing ${dateParts.label}`;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" role="img" aria-label="${title}">`,
    `  <title>${title}</title>`,
    '  <defs>',
    `    <linearGradient id="cal-hdr-${theme}" x1="0" y1="0" x2="0" y2="1">`,
    `      <stop offset="0%" stop-color="${headerTop}"/>`,
    `      <stop offset="100%" stop-color="${headerBottom}"/>`,
    '    </linearGradient>',
    `    <clipPath id="cal-clip-${theme}">`,
    '      <rect x="2.5" y="4.5" width="27" height="25.5" rx="4.2"/>',
    '    </clipPath>',
    '  </defs>',
    `  <g clip-path="url(#cal-clip-${theme})">`,
    `    <rect x="2.5" y="4.5" width="27" height="25.5" fill="${paper}"/>`,
    `    <rect x="2.5" y="27.4" width="27" height="2.6" fill="${paperEdge}"/>`,
    `    <rect x="2.5" y="4.5" width="27" height="9.7" fill="url(#cal-hdr-${theme})"/>`,
    `    <rect x="2.5" y="13.8" width="27" height="0.7" fill="${headerRule}"/>`,
    '  </g>',
    `  <rect x="2.5" y="4.5" width="27" height="25.5" rx="4.2" fill="none" stroke="${border}" stroke-width="1.15"/>`,
    `  <rect x="8.6" y="1.4" width="2.8" height="4.8" rx="1.4" fill="${ring}" stroke="${ringStroke}" stroke-width="0.65"/>`,
    `  <rect x="20.6" y="1.4" width="2.8" height="4.8" rx="1.4" fill="${ring}" stroke="${ringStroke}" stroke-width="0.65"/>`,
    `  <text x="16" y="12.1" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="6.1" font-weight="800" letter-spacing="0.45" fill="#ffffff">${dateParts.monthUpper}</text>`,
    `  <text x="16" y="25.8" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="13.8" font-weight="800" letter-spacing="-0.3" fill="${ink}">${dateParts.day}</text>`,
    '</svg>',
    '',
  ].join('\n');
}

export function calendarHeadingBlock(dateParts) {
  const version = dateParts.isoDate;
  const alt = `Calendar showing ${dateParts.label}`;
  return [
    CALENDAR_HEADING_START,
    `## <picture><source media="(prefers-color-scheme: dark)" srcset="./assets/calendar-icon-dark.svg?v=${version}" /><source media="(prefers-color-scheme: light)" srcset="./assets/calendar-icon-light.svg?v=${version}" /><img src="./assets/calendar-icon-dark.svg?v=${version}" alt="${alt}" width="32" height="32" /></picture> Contribution Calendar`,
    CALENDAR_HEADING_END,
  ].join('\n');
}

export function updateCalendarHeading(readme, dateParts) {
  const block = calendarHeadingBlock(dateParts);
  const startIndex = readme.indexOf(CALENDAR_HEADING_START);
  const endIndex = readme.indexOf(CALENDAR_HEADING_END);
  if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
    return `${readme.slice(0, startIndex)}${block}${readme.slice(endIndex + CALENDAR_HEADING_END.length)}`;
  }
  const legacyHeading = /^## (?:📅|🗓️|📈) Contribution (?:Calendar|Graph)$/m;
  if (legacyHeading.test(readme)) {
    return readme.replace(legacyHeading, block);
  }
  throw new Error('Could not locate Contribution Calendar heading or markers in README.md');
}

async function writeIfChanged(fileUrl, content) {
  let existing = null;
  try {
    existing = await readFile(fileUrl, 'utf8');
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
  if (existing === content) return false;
  const tmpUrl = new URL(`${fileUrl.pathname}.${process.pid}.tmp`, fileUrl);
  try {
    await writeFile(tmpUrl, content, 'utf8');
    await rename(tmpUrl, fileUrl);
  } catch (error) {
    await rm(tmpUrl, { force: true });
    throw error;
  }
  return true;
}

export async function syncCalendarIconFiles({ root = new URL('../', import.meta.url), now = new Date(), timeZone = DEFAULT_TIMEZONE } = {}) {
  const dateParts = getLocalDateParts(now, timeZone);
  const darkUrl = new URL('assets/calendar-icon-dark.svg', root);
  const lightUrl = new URL('assets/calendar-icon-light.svg', root);
  const darkChanged = await writeIfChanged(darkUrl, renderCalendarIcon(dateParts, 'dark'));
  const lightChanged = await writeIfChanged(lightUrl, renderCalendarIcon(dateParts, 'light'));
  return { dateParts, darkChanged, lightChanged, changed: darkChanged || lightChanged };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const root = new URL('../', import.meta.url);
  const timeZone = process.env.CALENDAR_TIMEZONE || DEFAULT_TIMEZONE;
  const { dateParts, changed } = await syncCalendarIconFiles({ root, timeZone });
  const readmeUrl = new URL('README.md', root);
  const readme = await readFile(readmeUrl, 'utf8');
  const nextReadme = updateCalendarHeading(readme, dateParts);
  const readmeChanged = readme !== nextReadme;
  if (readmeChanged) await writeFile(readmeUrl, nextReadme, 'utf8');
  console.log(
    changed || readmeChanged
      ? `Updated calendar icon to ${dateParts.label} (${dateParts.isoDate}, ${dateParts.timeZone}).`
      : `Calendar icon is already up to date for ${dateParts.label} (${dateParts.isoDate}, ${dateParts.timeZone}).`,
  );
}
