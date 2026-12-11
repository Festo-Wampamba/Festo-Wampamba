import { mkdir, readFile, writeFile, rename, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const HEADING_ICON_REVISION = 'icons-v2';

export const HEADING_ICONS = {
  about: { width: 34, height: 34, viewBox: '0 0 36 36', alt: 'About Me icon', title: 'About Me' },
  connect: { width: 48, height: 32, viewBox: '0 0 54 36', alt: 'Modern connecting hands icon', title: 'Connect with me' },
  showcase: { width: 34, height: 34, viewBox: '0 0 36 36', alt: 'Project Showcase window icon', title: 'Project Showcase' },
  youtube: { width: 32, height: 32, viewBox: '0 0 36 36', alt: 'Dynamic YouTube Videos icon', title: 'Featured YouTube Videos' },
  tech: { width: 34, height: 34, viewBox: '0 0 36 36', alt: 'Layered Tech Stacks icon', title: 'Tech Stacks' },
  repos: { width: 32, height: 32, viewBox: '0 0 36 36', alt: 'Top Repositories icon', title: 'Top Repositories' },
  support: { width: 32, height: 32, viewBox: '0 0 36 36', alt: 'Support my work coffee icon', title: 'Support my work' },
  quotes: { width: 32, height: 32, viewBox: '0 0 36 36', alt: 'Random Quotes icon', title: "Festo's Random Quotes" },
  sponsor: { width: 34, height: 34, viewBox: '0 0 36 36', alt: 'Sponsor my projects heart icon', title: 'Support me by sponsoring my projects' },
};

const STANDALONE_HEADINGS = [
  {
    id: 'youtube',
    level: '###',
    text: 'Featured YouTube Videos',
    marker: 'YOUTUBE-HEADING',
    legacy: /^### 📺 Featured YouTube Videos$/m,
  },
  {
    id: 'repos',
    level: '###',
    text: 'Top Repositories',
    marker: 'REPOS-HEADING',
    legacy: /^### 📦 Top Repositories$/m,
  },
  {
    id: 'quotes',
    level: '###',
    text: "Festo's Random Quotes",
    marker: 'QUOTES-HEADING',
    legacy: /^### ✍️ Festo's Random Quotes$/m,
  },
];

function themeTokens(theme) {
  const isDark = theme === 'dark';
  return {
    isDark,
    bgTop: isDark ? '#1e2736' : '#ffffff',
    bgBot: isDark ? '#10151e' : '#f3f0e6',
    border: isDark ? '#384454' : '#d5d0c3',
    gold: isDark ? '#e8c764' : '#b88414',
    goldBright: isDark ? '#ffe58f' : '#e0a016',
    cyan: isDark ? '#38bdf8' : '#0284c7',
    cyanBright: isDark ? '#7dd3fc' : '#0ea5e9',
    cyanDeep: isDark ? '#0284c7' : '#0369a1',
    emerald: isDark ? '#3fb950' : '#1a7f37',
    rose: isDark ? '#fb7185' : '#e11d48',
    roseDeep: isDark ? '#e11d48' : '#be123c',
    redTop: '#ff2b4a',
    redBot: '#cc0022',
    ink: isDark ? '#e6edf3' : '#252821',
    muted: isDark ? '#9aa5b1' : '#57606a',
    surface: isDark ? '#131a24' : '#f7f5ef',
    surfaceStroke: isDark ? '#435164' : '#c4bfb2',
    skinLight: isDark ? '#ffe0b5' : '#f5c794',
    skinShade: isDark ? '#e3a86b' : '#d49557',
    skinDeep: isDark ? '#c9884a' : '#b5743c',
  };
}

function wrapTile(id, theme, defs, body, { scaleInner = 1.1 } = {}) {
  const meta = HEADING_ICONS[id];
  const t = themeTokens(theme);
  const [, , vw, vh] = meta.viewBox.split(' ').map(Number);
  const inner = scaleInner === 1
    ? body
    : [`  <g transform="translate(${vw / 2} ${vh / 2}) scale(${scaleInner}) translate(${-vw / 2} ${-vh / 2})">`, ...body.map(line => `  ${line}`), '  </g>'];

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${meta.width}" height="${meta.height}" viewBox="${meta.viewBox}" role="img" aria-label="${meta.alt}">`,
    `  <title>${meta.title}</title>`,
    '  <defs>',
    `    <linearGradient id="hi-bg-${id}-${theme}" x1="0" y1="0" x2="1" y2="1">`,
    `      <stop offset="0%" stop-color="${t.bgTop}"/>`,
    `      <stop offset="100%" stop-color="${t.bgBot}"/>`,
    '    </linearGradient>',
    ...defs,
    '  </defs>',
    `  <rect x="1.2" y="1.2" width="${vw - 2.4}" height="${vh - 2.4}" rx="8.5" fill="url(#hi-bg-${id}-${theme})" stroke="${t.border}" stroke-width="1.25"/>`,
    ...inner,
    '</svg>',
    '',
  ].join('\n');
}

export function renderHeadingIcon(id, theme = 'dark') {
  if (!HEADING_ICONS[id]) throw new Error(`Unknown heading icon: ${id}`);
  if (!['dark', 'light'].includes(theme)) throw new Error(`Invalid theme: ${theme}`);
  const t = themeTokens(theme);

  if (id === 'about') {
    return wrapTile(
      id,
      theme,
      [
        `    <linearGradient id="ab-g-${theme}" x1="0" y1="0" x2="1" y2="1">`,
        `      <stop offset="0%" stop-color="${t.goldBright}"/>`,
        `      <stop offset="100%" stop-color="${t.cyan}"/>`,
        '    </linearGradient>',
      ],
      [
        `  <circle cx="15" cy="12" r="4.5" fill="url(#ab-g-${theme})"/>`,
        `  <path d="M7.5 26.2c0-4.3 3.3-7.1 7.5-7.1 2.2 0 4.2.9 5.5 2.4" fill="none" stroke="url(#ab-g-${theme})" stroke-width="2.7" stroke-linecap="round"/>`,
        `  <rect x="17.2" y="18.6" width="13.4" height="10.8" rx="2.8" fill="${t.surface}" stroke="${t.gold}" stroke-width="1.3"/>`,
        `  <path d="M20.2 22.0l2.5 2.1-2.5 2.1" fill="none" stroke="${t.cyan}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
        `  <line x1="24.4" y1="26.2" x2="28.0" y2="26.2" stroke="${t.emerald}" stroke-width="1.8" stroke-linecap="round">`,
        '    <animate attributeName="opacity" values="1;0.1;1" dur="1.3s" repeatCount="indefinite"/>',
        '  </line>',
      ],
    );
  }

  if (id === 'connect') {
    // Wide 54x36 landscape tile: iconic Nokia two-hands-reaching connection gesture in bold Gen-Z neon style!
    return wrapTile(
      id,
      theme,
      [
        `    <linearGradient id="cn-cuff-l-${theme}" x1="0" y1="0" x2="1" y2="1">`,
        `      <stop offset="0%" stop-color="${t.cyanDeep}"/>`,
        `      <stop offset="100%" stop-color="${t.cyan}"/>`,
        '    </linearGradient>',
        `    <linearGradient id="cn-cuff-r-${theme}" x1="0" y1="0" x2="1" y2="1">`,
        `      <stop offset="0%" stop-color="${t.goldBright}"/>`,
        `      <stop offset="100%" stop-color="${t.gold}"/>`,
        '    </linearGradient>',
        `    <linearGradient id="cn-hand-l-${theme}" x1="0" y1="0" x2="1" y2="0.4">`,
        `      <stop offset="0%" stop-color="${t.cyan}"/>`,
        `      <stop offset="100%" stop-color="${t.cyanBright}"/>`,
        '    </linearGradient>',
        `    <linearGradient id="cn-hand-r-${theme}" x1="1" y1="0" x2="0" y2="0.4">`,
        `      <stop offset="0%" stop-color="${t.gold}"/>`,
        `      <stop offset="100%" stop-color="${t.goldBright}"/>`,
        '    </linearGradient>',
        `    <radialGradient id="cn-glow-${theme}" cx="50%" cy="50%" r="50%">`,
        `      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>`,
        `      <stop offset="45%" stop-color="${t.cyanBright}" stop-opacity="0.65"/>`,
        `      <stop offset="100%" stop-color="${t.goldBright}" stop-opacity="0"/>`,
        '    </radialGradient>',
        `    <clipPath id="cn-clip-${theme}">`,
        '      <rect x="2.2" y="2.2" width="49.6" height="31.6" rx="7.5"/>',
        '    </clipPath>',
      ],
      [
        `  <g clip-path="url(#cn-clip-${theme})">`,
        // Soft radial neon aura in center when fingertips meet
        `    <circle cx="27" cy="18" r="12" fill="url(#cn-glow-${theme})">`,
        '      <animate attributeName="opacity" values="0;0;0.9;0.75;0" keyTimes="0;0.34;0.48;0.68;0.88" dur="2.8s" repeatCount="indefinite"/>',
        '    </circle>',
        // LEFT REACHING ARM + HAND (electric cyan/blue Gen-Z silhouette, Nokia reaching pose)
        '    <g>',
        '      <animateTransform attributeName="transform" type="translate" values="-3.4 0;0.5 0;0.5 0;-3.4 0" keyTimes="0;0.40;0.68;1" dur="2.8s" repeatCount="indefinite" calcMode="spline" keySplines="0.35 0 0.2 1;0 0 1 1;0.4 0 0.2 1"/>',
        // Sleeve cuff on far left
        `      <path d="M1 17.5 L9.5 16.0 L10.8 25.4 L1 27.6 Z" fill="url(#cn-cuff-l-${theme})"/>`,
        // Palm + extended index finger reaching right + sculpted thumb on top + curled lower fingers
        `      <path d="M9.6 16.4 L15.2 15.6 C16.3 15.4 17.4 14.3 18.8 13.6 C19.8 13.1 20.8 13.9 20.3 14.9 L18.9 16.7 L24.5 16.5 C25.7 16.5 26.3 17.2 26.3 18.0 C26.3 18.9 25.6 19.6 24.4 19.7 L19.6 20.0 L21.4 20.9 C22.3 21.3 22.3 22.4 21.3 22.8 L19.2 23.4 L20.1 24.0 C20.8 24.5 20.5 25.6 19.5 25.8 C17.0 26.2 13.5 25.9 10.6 25.1 Z" fill="url(#cn-hand-l-${theme})"/>`,
        // Crisp knuckle/finger accent line for clarity
        `      <path d="M18.8 16.8 L24.6 16.8" stroke="#ffffff" stroke-width="0.9" stroke-linecap="round" opacity="0.55"/>`,
        '    </g>',
        // RIGHT REACHING ARM + HAND (warm gold/amber Gen-Z silhouette, mirrored Nokia reaching pose)
        '    <g>',
        '      <animateTransform attributeName="transform" type="translate" values="3.4 0;-0.5 0;-0.5 0;3.4 0" keyTimes="0;0.40;0.68;1" dur="2.8s" repeatCount="indefinite" calcMode="spline" keySplines="0.35 0 0.2 1;0 0 1 1;0.4 0 0.2 1"/>',
        // Sleeve cuff on far right
        `      <path d="M53 8.4 L44.5 10.6 L43.2 20.0 L53 18.5 Z" fill="url(#cn-cuff-r-${theme})"/>`,
        // Palm + extended index finger reaching left + sculpted thumb below + curled upper fingers
        `      <path d="M44.4 19.6 L38.8 20.4 C37.7 20.6 36.6 21.7 35.2 22.4 C34.2 22.9 33.2 22.1 33.7 21.1 L35.1 19.3 L29.5 19.5 C28.3 19.5 27.7 18.8 27.7 18.0 C27.7 17.1 28.4 16.4 29.6 16.3 L34.4 16.0 L32.6 15.1 C31.7 14.7 31.7 13.6 32.7 13.2 L34.8 12.6 L33.9 12.0 C33.2 11.5 33.5 10.4 34.5 10.2 C37.0 9.8 40.5 10.1 43.4 10.9 Z" fill="url(#cn-hand-r-${theme})"/>`,
        `      <path d="M35.2 19.2 L29.4 19.2" stroke="#ffffff" stroke-width="0.9" stroke-linecap="round" opacity="0.55"/>`,
        '    </g>',
        // Electric fingertip connection pulse rings + 4-point neon spark burst at exact contact (27, 18)
        `    <circle cx="27" cy="18" r="2" fill="none" stroke="${t.cyanBright}" stroke-width="1.6">`,
        '      <animate attributeName="r" values="1.5;1.5;11.5;14" keyTimes="0;0.37;0.74;1" dur="2.8s" repeatCount="indefinite"/>',
        '      <animate attributeName="opacity" values="0;0;0.95;0" keyTimes="0;0.37;0.52;0.84" dur="2.8s" repeatCount="indefinite"/>',
        '    </circle>',
        `    <circle cx="27" cy="18" r="2" fill="none" stroke="${t.goldBright}" stroke-width="1.2">`,
        '      <animate attributeName="r" values="1.5;1.5;8;11" keyTimes="0;0.42;0.78;1" dur="2.8s" repeatCount="indefinite"/>',
        '      <animate attributeName="opacity" values="0;0;0.85;0" keyTimes="0;0.42;0.58;0.88" dur="2.8s" repeatCount="indefinite"/>',
        '    </circle>',
        `    <path d="M27 11.6 L28.4 16.6 L33.4 18 L28.4 19.4 L27 24.4 L25.6 19.4 L20.6 18 L25.6 16.6 Z" fill="#ffffff">`,
        '      <animate attributeName="opacity" values="0;0;1;0.9;0" keyTimes="0;0.35;0.44;0.66;0.82" dur="2.8s" repeatCount="indefinite"/>',
        '    </path>',
        '  </g>',
      ],
      { scaleInner: 1 },
    );
  }

  if (id === 'showcase') {
    return wrapTile(
      id,
      theme,
      [
        `    <linearGradient id="sc-a-${theme}" x1="0" y1="0" x2="1" y2="1">`,
        `      <stop offset="0%" stop-color="${t.cyan}"/>`,
        `      <stop offset="100%" stop-color="${t.emerald}"/>`,
        '    </linearGradient>',
        `    <linearGradient id="sc-b-${theme}" x1="0" y1="0" x2="1" y2="1">`,
        `      <stop offset="0%" stop-color="${t.goldBright}"/>`,
        `      <stop offset="100%" stop-color="${t.gold}"/>`,
        '    </linearGradient>',
      ],
      [
        `  <rect x="5.8" y="7.2" width="24.4" height="21.6" rx="3.6" fill="${t.surface}" stroke="${t.surfaceStroke}" stroke-width="1.25"/>`,
        `  <line x1="6.4" y1="12.2" x2="29.6" y2="12.2" stroke="${t.surfaceStroke}" stroke-width="1"/>`,
        `  <circle cx="9.0" cy="9.8" r="1.15" fill="${t.rose}"/>`,
        `  <circle cx="12.2" cy="9.8" r="1.15" fill="${t.gold}"/>`,
        `  <circle cx="15.4" cy="9.8" r="1.15" fill="${t.emerald}"/>`,
        `  <rect x="8.3" y="14.6" width="8.9" height="11.6" rx="2.1" fill="url(#sc-a-${theme})" opacity="0.95">`,
        '    <animate attributeName="opacity" values="0.72;1;0.72" dur="3s" repeatCount="indefinite"/>',
        '  </rect>',
        `  <rect x="19" y="14.6" width="8.8" height="5.4" rx="1.8" fill="url(#sc-b-${theme})">`,
        '    <animate attributeName="opacity" values="1;0.68;1" dur="3s" begin="0.5s" repeatCount="indefinite"/>',
        '  </rect>',
        `  <rect x="19" y="21.5" width="8.8" height="4.7" rx="1.6" fill="${t.surfaceStroke}" opacity="0.9"/>`,
        `  <path d="M27.8 4.8 L28.7 7.4 L31.3 8.3 L28.7 9.2 L27.8 11.8 L26.9 9.2 L24.3 8.3 L26.9 7.4 Z" fill="${t.goldBright}">`,
        '    <animate attributeName="opacity" values="0.35;1;0.35" dur="2.2s" repeatCount="indefinite"/>',
        '  </path>',
      ],
    );
  }

  if (id === 'youtube') {
    return wrapTile(
      id,
      theme,
      [
        `    <linearGradient id="yt-r-${theme}" x1="0" y1="0" x2="1" y2="1">`,
        `      <stop offset="0%" stop-color="${t.redTop}"/>`,
        `      <stop offset="100%" stop-color="${t.redBot}"/>`,
        '    </linearGradient>',
      ],
      [
        `  <rect x="5.8" y="9.8" width="24.4" height="16.4" rx="4.8" fill="url(#yt-r-${theme})"/>`,
        '  <g transform="translate(18 18.0)">',
        '    <g>',
        '      <animateTransform attributeName="transform" type="scale" values="1;1.1;1" dur="2.2s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1"/>',
        '      <path d="M-2.8 -3.8 L4.8 0 L-2.8 3.8 Z" fill="#ffffff"/>',
        '    </g>',
        '  </g>',
        `  <path d="M26.2 6.8 A4.8 4.8 0 0 1 30.1 10.7" fill="none" stroke="${t.redTop}" stroke-width="1.55" stroke-linecap="round">`,
        '    <animate attributeName="opacity" values="0.2;1;0.2" dur="1.8s" repeatCount="indefinite"/>',
        '  </path>',
        `  <path d="M27.6 4.7 A7.5 7.5 0 0 1 32.1 9.2" fill="none" stroke="${t.goldBright}" stroke-width="1.35" stroke-linecap="round">`,
        '    <animate attributeName="opacity" values="0.15;0.95;0.15" dur="1.8s" begin="0.35s" repeatCount="indefinite"/>',
        '  </path>',
        `  <rect x="12.0" y="28.4" width="2.4" height="2.6" rx="1.1" fill="${t.redTop}">`,
        '    <animate attributeName="height" values="1.6;3.4;1.6" dur="1.1s" repeatCount="indefinite"/>',
        '    <animate attributeName="y" values="29.4;27.6;29.4" dur="1.1s" repeatCount="indefinite"/>',
        '  </rect>',
        `  <rect x="16.8" y="27.8" width="2.4" height="3.2" rx="1.1" fill="${t.goldBright}">`,
        '    <animate attributeName="height" values="3.4;1.6;3.4" dur="1.1s" begin="0.25s" repeatCount="indefinite"/>',
        '    <animate attributeName="y" values="27.6;29.4;27.6" dur="1.1s" begin="0.25s" repeatCount="indefinite"/>',
        '  </rect>',
        `  <rect x="21.6" y="28.4" width="2.4" height="2.6" rx="1.1" fill="${t.redTop}">`,
        '    <animate attributeName="height" values="1.8;3.4;1.8" dur="1.1s" begin="0.5s" repeatCount="indefinite"/>',
        '    <animate attributeName="y" values="29.2;27.6;29.2" dur="1.1s" begin="0.5s" repeatCount="indefinite"/>',
        '  </rect>',
      ],
    );
  }

  if (id === 'tech') {
    return wrapTile(
      id,
      theme,
      [
        `    <linearGradient id="ts-top-${theme}" x1="0" y1="0" x2="1" y2="1">`,
        `      <stop offset="0%" stop-color="${t.goldBright}"/>`,
        `      <stop offset="100%" stop-color="${t.gold}"/>`,
        '    </linearGradient>',
      ],
      [
        '  <g>',
        '    <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.0;0 0" dur="2.8s" begin="0.6s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1"/>',
        `    <path d="M7.2 24.0 L18 29.2 L28.8 24.0" fill="none" stroke="${t.muted}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
        '  </g>',
        '  <g>',
        '    <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.3;0 0" dur="2.8s" begin="0.3s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1"/>',
        `    <path d="M7.2 18.8 L18 24.0 L28.8 18.8" fill="none" stroke="${t.cyan}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`,
        '  </g>',
        '  <g>',
        '    <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.6;0 0" dur="2.8s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1"/>',
        `    <polygon points="18,7.6 28.8,13.0 18,18.4 7.2,13.0" fill="url(#ts-top-${theme})"/>`,
        '  </g>',
      ],
    );
  }

  if (id === 'repos') {
    return wrapTile(
      id,
      theme,
      [],
      [
        `  <polygon points="18,11.4 27.6,16.2 18,21.0 8.4,16.2" fill="${t.cyan}" opacity="0.95"/>`,
        `  <polygon points="8.4,16.2 18,21.0 18,30.0 8.4,25.2" fill="${t.cyanDeep}" opacity="0.9"/>`,
        `  <polygon points="27.6,16.2 18,21.0 18,30.0 27.6,25.2" fill="${t.surface}" stroke="${t.cyan}" stroke-width="1.05"/>`,
        '  <g>',
        '    <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.6;0 0" dur="2.4s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1"/>',
        `    <path d="M18 4.6 L19.4 7.7 L22.7 8.1 L20.2 10.2 L20.9 13.4 L18 11.7 L15.1 13.4 L15.8 10.2 L13.3 8.1 L16.6 7.7 Z" fill="${t.goldBright}">`,
        '      <animate attributeName="opacity" values="0.78;1;0.78" dur="2.4s" repeatCount="indefinite"/>',
        '    </path>',
        '  </g>',
      ],
    );
  }

  if (id === 'support') {
    return wrapTile(
      id,
      theme,
      [
        `    <linearGradient id="sp-cup-${theme}" x1="0" y1="0" x2="1" y2="1">`,
        `      <stop offset="0%" stop-color="${t.goldBright}"/>`,
        `      <stop offset="100%" stop-color="${t.gold}"/>`,
        '    </linearGradient>',
      ],
      [
        `  <path d="M13.2 12.8 C12.2 10.8 14.2 9.2 13.2 7.2" fill="none" stroke="${t.goldBright}" stroke-width="1.7" stroke-linecap="round">`,
        '    <animate attributeName="opacity" values="0.25;0.95;0.25" dur="2.2s" repeatCount="indefinite"/>',
        '    <animateTransform attributeName="transform" type="translate" values="0 1;0 -1.2;0 1" dur="2.2s" repeatCount="indefinite"/>',
        '  </path>',
        `  <path d="M18.4 12.4 C17.4 10.2 19.4 8.6 18.4 6.4" fill="none" stroke="${t.gold}" stroke-width="1.7" stroke-linecap="round">`,
        '    <animate attributeName="opacity" values="0.9;0.25;0.9" dur="2.2s" begin="0.45s" repeatCount="indefinite"/>',
        '    <animateTransform attributeName="transform" type="translate" values="0 1;0 -1.4;0 1" dur="2.2s" begin="0.45s" repeatCount="indefinite"/>',
        '  </path>',
        `  <path d="M9.0 15.0 H23.0 V21.6 C23.0 25.1 20.2 27.6 16.0 27.6 C11.8 27.6 9.0 25.1 9.0 21.6 Z" fill="url(#sp-cup-${theme})"/>`,
        `  <path d="M23.0 16.8 H25.6 C27.3 16.8 28.4 18.0 28.4 19.8 C28.4 21.6 27.3 22.8 25.6 22.8 H23.0" fill="none" stroke="${t.gold}" stroke-width="2.2" stroke-linecap="round"/>`,
        `  <line x1="7.8" y1="29.8" x2="25.8" y2="29.8" stroke="${t.goldBright}" stroke-width="2.1" stroke-linecap="round"/>`,
      ],
    );
  }

  if (id === 'quotes') {
    return wrapTile(
      id,
      theme,
      [
        `    <linearGradient id="qt-g-${theme}" x1="0" y1="0" x2="1" y2="1">`,
        `      <stop offset="0%" stop-color="${t.goldBright}"/>`,
        `      <stop offset="100%" stop-color="${t.gold}"/>`,
        '    </linearGradient>',
      ],
      [
        `  <path d="M8.6 19.8 C8.6 14.4 11.4 11.0 15.8 9.9 L16.7 12.2 C14.0 13.1 12.8 15.0 12.7 17.2 H15.8 V23.8 H8.6 Z" fill="url(#qt-g-${theme})"/>`,
        `  <path d="M19.2 19.8 C19.2 14.4 22.0 11.0 26.4 9.9 L27.3 12.2 C24.6 13.1 23.4 15.0 23.3 17.2 H26.4 V23.8 H19.2 Z" fill="url(#qt-g-${theme})"/>`,
        `  <line x1="8.6" y1="28.0" x2="27.2" y2="28.0" stroke="${t.cyan}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="19" stroke-dashoffset="19">`,
        '    <animate attributeName="stroke-dashoffset" values="19;0;0;19" keyTimes="0;0.45;0.82;1" dur="3s" repeatCount="indefinite"/>',
        '  </line>',
        `  <path d="M27.8 5.4 L28.6 7.8 L31.0 8.6 L28.6 9.4 L27.8 11.8 L27.0 9.4 L24.6 8.6 L27.0 7.8 Z" fill="${t.goldBright}">`,
        '    <animate attributeName="opacity" values="0.25;1;0.25" dur="2.4s" repeatCount="indefinite"/>',
        '  </path>',
      ],
    );
  }

  // id === 'sponsor'
  return wrapTile(
    id,
    theme,
    [
      `    <linearGradient id="sn-h-${theme}" x1="0" y1="0" x2="1" y2="1">`,
      `      <stop offset="0%" stop-color="${t.rose}"/>`,
      `      <stop offset="100%" stop-color="${t.roseDeep}"/>`,
      '    </linearGradient>',
    ],
    [
      `  <circle cx="18" cy="18.6" r="8.8" fill="${t.rose}" opacity="0.18">`,
      '    <animate attributeName="r" values="8.0;10.8;8.0" dur="2.4s" repeatCount="indefinite"/>',
      '    <animate attributeName="opacity" values="0.24;0.08;0.24" dur="2.4s" repeatCount="indefinite"/>',
      '  </circle>',
      '  <g transform="translate(18 18.8)">',
      '    <g>',
      '      <animateTransform attributeName="transform" type="scale" values="1;1.1;1;1.05;1" keyTimes="0;0.18;0.34;0.48;1" dur="2.4s" repeatCount="indefinite"/>',
      `      <path d="M0 8.2 C-0.5 7.8 -8.8 2.4 -8.8 -2.8 C-8.8 -5.9 -6.4 -8.2 -3.5 -8.2 C-1.7 -8.2 -0.4 -7.2 0 -6.0 C0.4 -7.2 1.7 -8.2 3.5 -8.2 C6.4 -8.2 8.8 -5.9 8.8 -2.8 C8.8 2.4 0.5 7.8 0 8.2 Z" fill="url(#sn-h-${theme})"/>`,
      '      <path d="M-4.9 -4.6 C-3.8 -5.7 -2.3 -5.6 -1.7 -4.8" fill="none" stroke="#ffffff" stroke-width="1.45" stroke-linecap="round" opacity="0.7"/>',
      '    </g>',
      '  </g>',
      `  <path d="M27.8 5.8 L28.6 8.0 L30.8 8.8 L28.6 9.6 L27.8 11.8 L27.0 9.6 L24.8 8.8 L27.0 8.0 Z" fill="${t.goldBright}">`,
      '    <animate attributeName="opacity" values="0.3;1;0.3" dur="2.0s" repeatCount="indefinite"/>',
      '  </path>',
      `  <path d="M8.0 24.4 L8.6 26.0 L10.2 26.6 L8.6 27.2 L8.0 28.8 L7.4 27.2 L5.8 26.6 L7.4 26.0 Z" fill="${t.goldBright}">`,
      '    <animate attributeName="opacity" values="1;0.3;1" dur="2.0s" begin="0.7s" repeatCount="indefinite"/>',
      '  </path>',
    ],
  );
}

export function headingIconPicture(id, revision = HEADING_ICON_REVISION) {
  const meta = HEADING_ICONS[id];
  if (!meta) throw new Error(`Unknown heading icon: ${id}`);
  const dark = `./assets/icons/${id}-dark.svg?v=${revision}`;
  const light = `./assets/icons/${id}-light.svg?v=${revision}`;
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="${dark}" /><source media="(prefers-color-scheme: light)" srcset="${light}" /><img src="${dark}" alt="${meta.alt}" width="${meta.width}" height="${meta.height}" /></picture>`;
}

export function updateStandaloneHeadings(readme, revision = HEADING_ICON_REVISION) {
  let next = readme;
  for (const item of STANDALONE_HEADINGS) {
    const start = `<!-- ${item.marker}:START -->`;
    const end = `<!-- ${item.marker}:END -->`;
    const block = `${start}\n${item.level} ${headingIconPicture(item.id, revision)} ${item.text}\n${end}`;
    const startIdx = next.indexOf(start);
    const endIdx = next.indexOf(end);
    if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
      next = `${next.slice(0, startIdx)}${block}${next.slice(endIdx + end.length)}`;
    } else if (item.legacy.test(next)) {
      next = next.replace(item.legacy, block);
    } else {
      throw new Error(`Could not locate heading "${item.text}" in README.md`);
    }
  }
  return next;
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
  const iconsDir = new URL('assets/icons/', root);
  await mkdir(iconsDir, { recursive: true });
  for (const id of Object.keys(HEADING_ICONS)) {
    for (const theme of ['dark', 'light']) {
      await writeAtomic(new URL(`${id}-${theme}.svg`, iconsDir), renderHeadingIcon(id, theme));
    }
  }
  const readmeUrl = new URL('README.md', root);
  const readme = await readFile(readmeUrl, 'utf8');
  const next = updateStandaloneHeadings(readme);
  if (next !== readme) await writeFile(readmeUrl, next, 'utf8');
  console.log(`Generated ${Object.keys(HEADING_ICONS).length * 2} enlarged adaptive animated README heading icons and updated standalone headings.`);
}
