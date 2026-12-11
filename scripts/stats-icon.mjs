import { readFile, writeFile, rename, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const STATS_HEADING_START = '<!-- STATS-HEADING:START -->';
export const STATS_HEADING_END = '<!-- STATS-HEADING:END -->';
export const STATS_ICON_REVISION = 'stats-v1';

export function renderStatsIcon(theme = 'dark') {
  const isDark = theme === 'dark';
  const bgTop = isDark ? '#1c2430' : '#ffffff';
  const bgBottom = isDark ? '#0f141c' : '#f4f2ea';
  const border = isDark ? '#303a47' : '#d8d4c8';
  const grid = isDark ? '#26303d' : '#e6e2d5';
  const bar1 = isDark ? '#e5c565' : '#b8860b';
  const bar2 = isDark ? '#f2a93b' : '#d48216';
  const bar3 = isDark ? '#3fb950' : '#1a7f37';
  const spark = isDark ? '#7ee787' : '#1a7f37';

  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 36 36" role="img" aria-label="Dynamic GitHub Stats icon">',
    '  <title>Dynamic GitHub Stats</title>',
    '  <defs>',
    `    <linearGradient id="si-bg-${theme}" x1="0" y1="0" x2="1" y2="1">`,
    `      <stop offset="0%" stop-color="${bgTop}"/>`,
    `      <stop offset="100%" stop-color="${bgBottom}"/>`,
    '    </linearGradient>',
    `    <linearGradient id="si-b1-${theme}" x1="0" y1="0" x2="0" y2="1">`,
    `      <stop offset="0%" stop-color="${bar1}"/>`,
    `      <stop offset="100%" stop-color="${bar1}" stop-opacity="0.55"/>`,
    '    </linearGradient>',
    `    <linearGradient id="si-b2-${theme}" x1="0" y1="0" x2="0" y2="1">`,
    `      <stop offset="0%" stop-color="${bar2}"/>`,
    `      <stop offset="100%" stop-color="${bar2}" stop-opacity="0.55"/>`,
    '    </linearGradient>',
    `    <linearGradient id="si-b3-${theme}" x1="0" y1="0" x2="0" y2="1">`,
    `      <stop offset="0%" stop-color="${bar3}"/>`,
    `      <stop offset="100%" stop-color="${bar3}" stop-opacity="0.55"/>`,
    '    </linearGradient>',
    '  </defs>',
    `  <rect x="2" y="2" width="32" height="32" rx="8.5" fill="url(#si-bg-${theme})" stroke="${border}" stroke-width="1.2"/>`,
    `  <line x1="7" y1="28.5" x2="29" y2="28.5" stroke="${grid}" stroke-width="1.2" stroke-linecap="round"/>`,
    `  <line x1="7" y1="21.5" x2="29" y2="21.5" stroke="${grid}" stroke-width="0.8" stroke-dasharray="1.5 2.5" opacity="0.65"/>`,
    `  <rect x="8" y="20.5" width="4.8" height="7.5" rx="2" fill="url(#si-b1-${theme})">`,
    '    <animate attributeName="y" values="20.5;16.5;19.5;20.5" dur="2.8s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1"/>',
    '    <animate attributeName="height" values="7.5;11.5;8.5;7.5" dur="2.8s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1"/>',
    '  </rect>',
    `  <rect x="15.6" y="16" width="4.8" height="12" rx="2" fill="url(#si-b2-${theme})">`,
    '    <animate attributeName="y" values="16;12.5;17;16" dur="3.2s" begin="0.35s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1"/>',
    '    <animate attributeName="height" values="12;15.5;11;12" dur="3.2s" begin="0.35s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1"/>',
    '  </rect>',
    `  <rect x="23.2" y="12" width="4.8" height="16" rx="2" fill="url(#si-b3-${theme})">`,
    '    <animate attributeName="y" values="12;10;14;12" dur="2.6s" begin="0.7s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1"/>',
    '    <animate attributeName="height" values="16;18;14;16" dur="2.6s" begin="0.7s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1"/>',
    '  </rect>',
    `  <path d="M8.5 15.2 L16.2 11.4 L25.6 7.4" fill="none" stroke="${spark}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>`,
    `  <circle cx="25.6" cy="7.4" r="2.1" fill="${spark}">`,
    '    <animate attributeName="opacity" values="1;0.6;1" dur="2s" repeatCount="indefinite"/>',
    '  </circle>',
    `  <circle cx="25.6" cy="7.4" r="2.1" fill="none" stroke="${spark}" stroke-width="1.2">`,
    '    <animate attributeName="r" values="2.1;5.2" dur="2s" repeatCount="indefinite"/>',
    '    <animate attributeName="opacity" values="0.8;0" dur="2s" repeatCount="indefinite"/>',
    '  </circle>',
    '</svg>',
    '',
  ].join('\n');
}

export function statsHeadingBlock(revision = STATS_ICON_REVISION) {
  return [
    STATS_HEADING_START,
    `# <picture><source media="(prefers-color-scheme: dark)" srcset="./assets/stats-icon-dark.svg?v=${revision}" /><source media="(prefers-color-scheme: light)" srcset="./assets/stats-icon-light.svg?v=${revision}" /><img src="./assets/stats-icon-dark.svg?v=${revision}" alt="Dynamic GitHub Stats icon" width="30" height="30" /></picture> GitHub Stats`,
    STATS_HEADING_END,
  ].join('\n');
}

export function updateStatsHeading(readme, revision = STATS_ICON_REVISION) {
  const block = statsHeadingBlock(revision);
  const startIndex = readme.indexOf(STATS_HEADING_START);
  const endIndex = readme.indexOf(STATS_HEADING_END);
  if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
    return `${readme.slice(0, startIndex)}${block}${readme.slice(endIndex + STATS_HEADING_END.length)}`;
  }
  const legacyHeading = /^# 📊 GitHub Stats$/m;
  if (legacyHeading.test(readme)) {
    return readme.replace(legacyHeading, block);
  }
  throw new Error('Could not locate GitHub Stats heading or markers in README.md');
}

async function writeAtomic(fileUrl, content) {
  const tmpUrl = new URL(`${fileUrl.pathname}.${process.pid}.tmp`, fileUrl);
  try {
    await writeFile(tmpUrl, content, 'utf8');
    await rename(tmpUrl, fileUrl);
  } catch (error) {
    await rm(tmpUrl, { force: true });
    throw error;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const root = new URL('../', import.meta.url);
  await writeAtomic(new URL('assets/stats-icon-dark.svg', root), renderStatsIcon('dark'));
  await writeAtomic(new URL('assets/stats-icon-light.svg', root), renderStatsIcon('light'));
  const readmeUrl = new URL('README.md', root);
  const readme = await readFile(readmeUrl, 'utf8');
  const next = updateStatsHeading(readme);
  if (next !== readme) await writeFile(readmeUrl, next, 'utf8');
  console.log('Generated dynamic dark/light GitHub Stats heading icons and updated README.md.');
}
