import { mkdir, readFile, writeFile, rename, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const HEADING_ICON_REVISION = 'icons-v1';

export const HEADING_ICONS = {
  about: { size: 26, alt: 'About Me icon', title: 'About Me' },
  connect: { size: 24, alt: 'Modern connecting hands icon', title: 'Connect with me' },
  showcase: { size: 26, alt: 'Project Showcase window icon', title: 'Project Showcase' },
  youtube: { size: 24, alt: 'Dynamic YouTube Videos icon', title: 'Featured YouTube Videos' },
  tech: { size: 26, alt: 'Layered Tech Stacks icon', title: 'Tech Stacks' },
  repos: { size: 24, alt: 'Top Repositories icon', title: 'Top Repositories' },
  support: { size: 24, alt: 'Support my work coffee icon', title: 'Support my work' },
  quotes: { size: 24, alt: 'Random Quotes icon', title: "Festo's Random Quotes" },
  sponsor: { size: 26, alt: 'Sponsor my projects heart icon', title: 'Support me by sponsoring my projects' },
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
    bgTop: isDark ? '#1c2430' : '#ffffff',
    bgBot: isDark ? '#0f141c' : '#f4f2ea',
    border: isDark ? '#303a47' : '#d8d4c8',
    gold: isDark ? '#e5c565' : '#b88414',
    goldBright: isDark ? '#ffe28a' : '#d99b18',
    cyan: isDark ? '#38bdf8' : '#0284c7',
    cyanDeep: isDark ? '#0284c7' : '#0369a1',
    emerald: isDark ? '#3fb950' : '#1a7f37',
    rose: isDark ? '#fb7185' : '#e11d48',
    roseDeep: isDark ? '#e11d48' : '#be123c',
    redTop: '#ff2b4a',
    redBot: '#cc0022',
    ink: isDark ? '#e6edf3' : '#252821',
    muted: isDark ? '#8b949e' : '#57606a',
    surface: isDark ? '#121821' : '#f6f5f1',
    surfaceStroke: isDark ? '#3a4656' : '#c8c4b8',
  };
}

function wrapTile(id, theme, defs, body) {
  const meta = HEADING_ICONS[id];
  const t = themeTokens(theme);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${meta.size}" height="${meta.size}" viewBox="0 0 36 36" role="img" aria-label="${meta.alt}">`,
    `  <title>${meta.title}</title>`,
    '  <defs>',
    `    <linearGradient id="hi-bg-${id}-${theme}" x1="0" y1="0" x2="1" y2="1">`,
    `      <stop offset="0%" stop-color="${t.bgTop}"/>`,
    `      <stop offset="100%" stop-color="${t.bgBot}"/>`,
    '    </linearGradient>',
    ...defs,
    '  </defs>',
    `  <rect x="2" y="2" width="32" height="32" rx="8.5" fill="url(#hi-bg-${id}-${theme})" stroke="${t.border}" stroke-width="1.2"/>`,
    ...body,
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
        `  <circle cx="15.5" cy="12.5" r="4.3" fill="url(#ab-g-${theme})"/>`,
        `  <path d="M8.5 25.8c0-4.1 3.1-6.8 7-6.8 2.2 0 4.1.8 5.4 2.3" fill="none" stroke="url(#ab-g-${theme})" stroke-width="2.4" stroke-linecap="round"/>`,
        `  <rect x="17.8" y="19.2" width="12.6" height="10.2" rx="2.6" fill="${t.surface}" stroke="${t.gold}" stroke-width="1.15"/>`,
        `  <path d="M20.6 22.3l2.3 2-2.3 2" fill="none" stroke="${t.cyan}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`,
        `  <line x1="24.5" y1="26.3" x2="27.8" y2="26.3" stroke="${t.emerald}" stroke-width="1.6" stroke-linecap="round">`,
        '    <animate attributeName="opacity" values="1;0.1;1" dur="1.3s" repeatCount="indefinite"/>',
        '  </line>',
      ],
    );
  }

  if (id === 'connect') {
    // Modern Gen-Z reimagining of the iconic Nokia two-hands-reaching connection gesture
    return wrapTile(
      id,
      theme,
      [
        `    <linearGradient id="cn-l-${theme}" x1="0" y1="0" x2="1" y2="0">`,
        `      <stop offset="0%" stop-color="${t.cyanDeep}"/>`,
        `      <stop offset="100%" stop-color="${t.cyan}"/>`,
        '    </linearGradient>',
        `    <linearGradient id="cn-r-${theme}" x1="1" y1="0" x2="0" y2="0">`,
        `      <stop offset="0%" stop-color="${t.gold}"/>`,
        `      <stop offset="100%" stop-color="${t.goldBright}"/>`,
        '    </linearGradient>',
        `    <clipPath id="cn-clip-${theme}">`,
        '      <rect x="3" y="3" width="30" height="30" rx="7.5"/>',
        '    </clipPath>',
      ],
      [
        `  <g clip-path="url(#cn-clip-${theme})">`,
        // Left stylized hand reaching right toward center
        '    <g>',
        '      <animateTransform attributeName="transform" type="translate" values="-2.2 0;0.3 0;0.3 0;-2.2 0" keyTimes="0;0.42;0.66;1" dur="2.8s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.2 1;0 0 1 1;0.4 0 0.2 1"/>',
        `      <path d="M2.5 21.8 L9.2 19.6 C10.6 19.1 11.7 17.6 13.6 17.4 L16.7 17.4 C17.5 17.4 17.9 18.0 17.9 18.6 C17.9 19.3 17.4 19.8 16.5 19.9 L13.8 20.1 L15.4 21.2 C16.0 21.6 16.0 22.5 15.3 22.9 C14.6 23.3 12.2 23.8 9.8 23.8 L2.5 25.4 Z" fill="url(#cn-l-${theme})"/>`,
        `      <path d="M9.6 19.3 C10.5 17.4 12.0 15.8 13.6 15.4 C14.3 15.2 14.9 15.8 14.5 16.5 L13.2 18.1" fill="none" stroke="${t.cyan}" stroke-width="1.7" stroke-linecap="round"/>`,
        '    </g>',
        // Right stylized hand reaching left toward center
        '    <g>',
        '      <animateTransform attributeName="transform" type="translate" values="2.2 0;-0.3 0;-0.3 0;2.2 0" keyTimes="0;0.42;0.66;1" dur="2.8s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.2 1;0 0 1 1;0.4 0 0.2 1"/>',
        `      <path d="M33.5 14.2 L26.8 16.4 C25.4 16.9 24.3 18.4 22.4 18.6 L19.3 18.6 C18.5 18.6 18.1 18.0 18.1 17.4 C18.1 16.7 18.6 16.2 19.5 16.1 L22.2 15.9 L20.6 14.8 C20.0 14.4 20.0 13.5 20.7 13.1 C21.4 12.7 23.8 12.2 26.2 12.2 L33.5 10.6 Z" fill="url(#cn-r-${theme})"/>`,
        `      <path d="M26.4 16.7 C25.5 18.6 24.0 20.2 22.4 20.6 C21.7 20.8 21.1 20.2 21.5 19.5 L22.8 17.9" fill="none" stroke="${t.goldBright}" stroke-width="1.7" stroke-linecap="round"/>`,
        '    </g>',
        // Electric Gen-Z connection spark & expanding pulse when fingertips touch!
        `    <circle cx="18" cy="18" r="2" fill="none" stroke="${t.cyan}" stroke-width="1.3">`,
        '      <animate attributeName="r" values="1.5;1.5;9.5;11" keyTimes="0;0.38;0.74;1" dur="2.8s" repeatCount="indefinite"/>',
        '      <animate attributeName="opacity" values="0;0;0.9;0" keyTimes="0;0.38;0.54;0.82" dur="2.8s" repeatCount="indefinite"/>',
        '    </circle>',
        `    <path d="M18 12.8 L19.1 16.9 L23.2 18 L19.1 19.1 L18 23.2 L16.9 19.1 L12.8 18 L16.9 16.9 Z" fill="${t.goldBright}">`,
        '      <animate attributeName="opacity" values="0;0;1;0.9;0" keyTimes="0;0.36;0.46;0.68;0.84" dur="2.8s" repeatCount="indefinite"/>',
        '    </path>',
        '  </g>',
      ],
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
        // Sleek showcase browser/app gallery window
        `  <rect x="6.2" y="7.5" width="23.6" height="21" rx="3.5" fill="${t.surface}" stroke="${t.surfaceStroke}" stroke-width="1.15"/>`,
        `  <line x1="6.8" y1="12.4" x2="29.2" y2="12.4" stroke="${t.surfaceStroke}" stroke-width="0.95"/>`,
        `  <circle cx="9.2" cy="10" r="1.05" fill="${t.rose}"/>`,
        `  <circle cx="12.2" cy="10" r="1.05" fill="${t.gold}"/>`,
        `  <circle cx="15.2" cy="10" r="1.05" fill="${t.emerald}"/>`,
        // Two glowing live project tiles inside window
        `  <rect x="8.6" y="14.8" width="8.6" height="11.2" rx="2" fill="url(#sc-a-${theme})" opacity="0.92">`,
        '    <animate attributeName="opacity" values="0.72;1;0.72" dur="3s" repeatCount="indefinite"/>',
        '  </rect>',
        `  <rect x="19" y="14.8" width="8.4" height="5.2" rx="1.7" fill="url(#sc-b-${theme})">`,
        '    <animate attributeName="opacity" values="1;0.68;1" dur="3s" begin="0.5s" repeatCount="indefinite"/>',
        '  </rect>',
        `  <rect x="19" y="21.5" width="8.4" height="4.5" rx="1.6" fill="${t.surfaceStroke}" opacity="0.85"/>`,
        // Top-right showcase sparkle
        `  <path d="M27.6 5.2 L28.4 7.6 L30.8 8.4 L28.4 9.2 L27.6 11.6 L26.8 9.2 L24.4 8.4 L26.8 7.6 Z" fill="${t.goldBright}">`,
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
        // Vibrant crimson modern YouTube cinema pill
        `  <rect x="6.5" y="10.2" width="23" height="15.8" rx="4.6" fill="url(#yt-r-${theme})"/>`,
        // Crisp pulsing play triangle centered cleanly inside the red pill
        '  <g transform="translate(18 18.1)">',
        '    <g>',
        '      <animateTransform attributeName="transform" type="scale" values="1;1.09;1" dur="2.2s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1"/>',
        '      <path d="M-2.6 -3.5 L4.4 0 L-2.6 3.5 Z" fill="#ffffff"/>',
        '    </g>',
        '  </g>',
        // Subtle live broadcast waves top-right
        `  <path d="M26.2 7.2 A4.5 4.5 0 0 1 29.8 10.8" fill="none" stroke="${t.redTop}" stroke-width="1.4" stroke-linecap="round">`,
        '    <animate attributeName="opacity" values="0.2;1;0.2" dur="1.8s" repeatCount="indefinite"/>',
        '  </path>',
        `  <path d="M27.6 5.2 A7.2 7.2 0 0 1 31.8 9.4" fill="none" stroke="${t.goldBright}" stroke-width="1.2" stroke-linecap="round">`,
        '    <animate attributeName="opacity" values="0.15;0.9;0.15" dur="1.8s" begin="0.35s" repeatCount="indefinite"/>',
        '  </path>',
        // Mini animated equalizer bars at bottom
        `  <rect x="12.2" y="28.2" width="2.2" height="2.4" rx="1" fill="${t.redTop}">`,
        '    <animate attributeName="height" values="1.6;3.2;1.6" dur="1.1s" repeatCount="indefinite"/>',
        '    <animate attributeName="y" values="29.0;27.4;29.0" dur="1.1s" repeatCount="indefinite"/>',
        '  </rect>',
        `  <rect x="16.9" y="27.6" width="2.2" height="3.0" rx="1" fill="${t.goldBright}">`,
        '    <animate attributeName="height" values="3.2;1.6;3.2" dur="1.1s" begin="0.25s" repeatCount="indefinite"/>',
        '    <animate attributeName="y" values="27.4;29.0;27.4" dur="1.1s" begin="0.25s" repeatCount="indefinite"/>',
        '  </rect>',
        `  <rect x="21.6" y="28.2" width="2.2" height="2.4" rx="1" fill="${t.redTop}">`,
        '    <animate attributeName="height" values="1.8;3.2;1.8" dur="1.1s" begin="0.5s" repeatCount="indefinite"/>',
        '    <animate attributeName="y" values="28.8;27.4;28.8" dur="1.1s" begin="0.5s" repeatCount="indefinite"/>',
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
        // Bottom isometric stack layer
        '  <g>',
        '    <animateTransform attributeName="transform" type="translate" values="0 0;0 -0.9;0 0" dur="2.8s" begin="0.6s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1"/>',
        `    <path d="M8 23.6 L18 28.4 L28 23.6" fill="none" stroke="${t.muted}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`,
        '  </g>',
        // Middle cyan stack layer
        '  <g>',
        '    <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.2;0 0" dur="2.8s" begin="0.3s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1"/>',
        `    <path d="M8 18.8 L18 23.6 L28 18.8" fill="none" stroke="${t.cyan}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
        '  </g>',
        // Top glowing golden diamond layer
        '  <g>',
        '    <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.5;0 0" dur="2.8s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1"/>',
        `    <polygon points="18,8.4 28,13.4 18,18.4 8,13.4" fill="url(#ts-top-${theme})"/>`,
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
        // Crisp 3D isometric repo cube
        `  <polygon points="18,11.6 27,16.2 18,20.8 9,16.2" fill="${t.cyan}" opacity="0.9"/>`,
        `  <polygon points="9,16.2 18,20.8 18,29.4 9,24.8" fill="${t.cyanDeep}" opacity="0.88"/>`,
        `  <polygon points="27,16.2 18,20.8 18,29.4 27,24.8" fill="${t.surface}" stroke="${t.cyan}" stroke-width="0.9"/>`,
        // Floating twinkling gold star crest above cube
        '  <g>',
        '    <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.6;0 0" dur="2.4s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1"/>',
        `    <path d="M18 5.2 L19.2 8.0 L22.2 8.3 L19.9 10.2 L20.6 13.1 L18 11.6 L15.4 13.1 L16.1 10.2 L13.8 8.3 L16.8 8.0 Z" fill="${t.goldBright}">`,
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
        // Animated rising warm steam curls
        `  <path d="M13.4 13.2 C12.4 11.2 14.4 9.6 13.4 7.6" fill="none" stroke="${t.goldBright}" stroke-width="1.5" stroke-linecap="round">`,
        '    <animate attributeName="opacity" values="0.25;0.95;0.25" dur="2.2s" repeatCount="indefinite"/>',
        '    <animateTransform attributeName="transform" type="translate" values="0 1;0 -1.2;0 1" dur="2.2s" repeatCount="indefinite"/>',
        '  </path>',
        `  <path d="M18.2 12.8 C17.2 10.6 19.2 9.0 18.2 6.8" fill="none" stroke="${t.gold}" stroke-width="1.5" stroke-linecap="round">`,
        '    <animate attributeName="opacity" values="0.9;0.25;0.9" dur="2.2s" begin="0.45s" repeatCount="indefinite"/>',
        '    <animateTransform attributeName="transform" type="translate" values="0 1;0 -1.4;0 1" dur="2.2s" begin="0.45s" repeatCount="indefinite"/>',
        '  </path>',
        // Golden coffee cup + handle + saucer
        `  <path d="M9.5 15.2 H22.8 V21.4 C22.8 24.8 20.1 27.2 16.15 27.2 C12.2 27.2 9.5 24.8 9.5 21.4 Z" fill="url(#sp-cup-${theme})"/>`,
        `  <path d="M22.8 17.0 H25.2 C26.8 17.0 27.8 18.1 27.8 19.7 C27.8 21.3 26.8 22.4 25.2 22.4 H22.8" fill="none" stroke="${t.gold}" stroke-width="2" stroke-linecap="round"/>`,
        `  <line x1="8.2" y1="29.2" x2="25.2" y2="29.2" stroke="${t.goldBright}" stroke-width="1.9" stroke-linecap="round"/>`,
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
        // Sculpted modern quote marks
        `  <path d="M9.2 19.6 C9.2 14.6 11.8 11.4 15.8 10.4 L16.6 12.6 C14.1 13.4 13.0 15.2 12.9 17.2 H15.8 V23.4 H9.2 Z" fill="url(#qt-g-${theme})"/>`,
        `  <path d="M19.2 19.6 C19.2 14.6 21.8 11.4 25.8 10.4 L26.6 12.6 C24.1 13.4 23.0 15.2 22.9 17.2 H25.8 V23.4 H19.2 Z" fill="url(#qt-g-${theme})"/>`,
        // Animated writing ink-stroke underline
        `  <line x1="9.2" y1="27.4" x2="26.6" y2="27.4" stroke="${t.cyan}" stroke-width="1.9" stroke-linecap="round" stroke-dasharray="18" stroke-dashoffset="18">`,
        '    <animate attributeName="stroke-dashoffset" values="18;0;0;18" keyTimes="0;0.45;0.82;1" dur="3s" repeatCount="indefinite"/>',
        '  </line>',
        // Subtle gold inspiration sparkle
        `  <path d="M27.6 6.0 L28.3 8.1 L30.4 8.8 L28.3 9.5 L27.6 11.6 L26.9 9.5 L24.8 8.8 L26.9 8.1 Z" fill="${t.goldBright}">`,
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
      // Soft pulsing halo behind sponsor heart
      `  <circle cx="18" cy="18.6" r="8.2" fill="${t.rose}" opacity="0.16">`,
      '    <animate attributeName="r" values="7.6;10.2;7.6" dur="2.4s" repeatCount="indefinite"/>',
      '    <animate attributeName="opacity" values="0.22;0.08;0.22" dur="2.4s" repeatCount="indefinite"/>',
      '  </circle>',
      // Rhythmic glowing heart centered cleanly
      '  <g transform="translate(18 18.8)">',
      '    <g>',
      '      <animateTransform attributeName="transform" type="scale" values="1;1.09;1;1.05;1" keyTimes="0;0.18;0.34;0.48;1" dur="2.4s" repeatCount="indefinite"/>',
      `      <path d="M0 7.6 C-0.5 7.2 -8.2 2.2 -8.2 -2.6 C-8.2 -5.5 -6.0 -7.6 -3.3 -7.6 C-1.6 -7.6 -0.4 -6.7 0 -5.6 C0.4 -6.7 1.6 -7.6 3.3 -7.6 C6.0 -7.6 8.2 -5.5 8.2 -2.6 C8.2 2.2 0.5 7.2 0 7.6 Z" fill="url(#sn-h-${theme})"/>`,
      '      <path d="M-4.6 -4.3 C-3.6 -5.3 -2.2 -5.2 -1.6 -4.5" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity="0.65"/>',
      '    </g>',
      '  </g>',
      // Gold sponsor sparkles
      `  <path d="M27.4 6.4 L28.1 8.4 L30.1 9.1 L28.1 9.8 L27.4 11.8 L26.7 9.8 L24.7 9.1 L26.7 8.4 Z" fill="${t.goldBright}">`,
      '    <animate attributeName="opacity" values="0.3;1;0.3" dur="2.0s" repeatCount="indefinite"/>',
      '  </path>',
      `  <path d="M8.4 24.4 L8.9 25.8 L10.3 26.3 L8.9 26.8 L8.4 28.2 L7.9 26.8 L6.5 26.3 L7.9 25.8 Z" fill="${t.goldBright}">`,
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
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="${dark}" /><source media="(prefers-color-scheme: light)" srcset="${light}" /><img src="${dark}" alt="${meta.alt}" width="${meta.size}" height="${meta.size}" /></picture>`;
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
  console.log(`Generated ${Object.keys(HEADING_ICONS).length * 2} adaptive animated README heading icons and updated standalone headings.`);
}
