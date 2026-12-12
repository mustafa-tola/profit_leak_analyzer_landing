#!/usr/bin/env node
/**
 * Generates the branded favicon, Apple touch icon and 1200x630 social image.
 *
 * Everything is drawn from the checked-in Marginovia mark (the same three
 * stripes the in-app `LogoMark` renders) and the brand palette, so no
 * placeholder artwork, stock imagery or fabricated badge is introduced.
 *
 * Run with `npm run brand:assets`. The PNG outputs are committed, so a normal
 * build does not need Chrome. Chrome/Edge is only required to regenerate.
 */
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const root = process.cwd();
const publicDir = join(root, 'public');

const NAVY = '#0B1F44';
const TEAL = '#14B8A6';
const EMERALD = '#10B981';
const MUTED = '#C7D2E3';

/** Brand mark geometry, identical to `src/components/Logo.tsx`. */
const MARK_PATHS = [
  { d: 'M0 100 L37 43 H65 L28 100 Z', fill: 'var(--mark-1)' },
  { d: 'M40 100 L83 24 H111 L68 100 Z', fill: TEAL },
  { d: 'M80 100 L137 0 H165 L108 100 Z', fill: EMERALD },
];

function markSvg({ size, mark1 }) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 220 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="translate(27 30)">${MARK_PATHS.map(
    (path) => `<path d="${path.d}" fill="${path.fill === 'var(--mark-1)' ? mark1 : path.fill}" />`,
  ).join('')}</g></svg>`;
}

const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="Marginovia"><rect width="64" height="64" rx="14" fill="${NAVY}"/><g transform="translate(9.7 18.6) scale(0.27)">${MARK_PATHS.map(
  (path) => `<path d="${path.d}" fill="${path.fill === 'var(--mark-1)' ? '#FFFFFF' : path.fill}" />`,
).join('')}</g></svg>
`;

function iconHtml(size) {
  return `<!doctype html>
<html><head><meta charset="utf-8" /><style>
  html, body { margin: 0; width: 100%; height: 100%; background: ${NAVY}; }
  svg { position: fixed; left: 0; top: 0; display: block; }
</style></head>
<body>${iconSvg(size)}</body></html>
`;
}

function iconSvg(size) {
  const width = size * 0.68;
  const scale = width / 165;
  const x = (size - width) / 2;
  const y = (size - 100 * scale) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><rect width="${size}" height="${size}" fill="${NAVY}"/><g transform="translate(${x} ${y}) scale(${scale})">${MARK_PATHS.map(
    (path) => `<path d="${path.d}" fill="${path.fill === 'var(--mark-1)' ? '#FFFFFF' : path.fill}" />`,
  ).join('')}</g></svg>`;
}

function socialHtml() {
  return `<!doctype html>
<html><head><meta charset="utf-8" /><style>
  * { box-sizing: border-box; }
  html, body { margin: 0; width: 1200px; height: 630px; }
  body {
    position: relative; overflow: hidden;
    background: ${NAVY};
    color: #FFFFFF;
    font-family: "Segoe UI", "Inter", system-ui, -apple-system, Arial, sans-serif;
    padding: 56px 80px 52px;
    display: flex; flex-direction: column;
  }
  .glow {
    position: absolute; right: -160px; top: -180px; width: 620px; height: 620px;
    background: radial-gradient(circle, rgba(16,185,129,0.30) 0%, rgba(16,185,129,0) 68%);
  }
  .rule { position: absolute; left: 0; top: 0; width: 12px; height: 100%; background: ${EMERALD}; }
  .brand { position: relative; display: flex; align-items: center; gap: 16px; }
  .brand-text { font-size: 36px; font-weight: 700; letter-spacing: -0.03em; }
  .eyebrow {
    position: relative; margin-top: 44px; font-size: 19px; font-weight: 600;
    letter-spacing: 0.16em; text-transform: uppercase; color: #6EE7B7;
  }
  h1 { position: relative; margin: 18px 0 0; font-size: 66px; line-height: 1.02; letter-spacing: -0.035em; font-weight: 700; max-width: 920px; }
  h1 span { color: #6EE7B7; }
  p { position: relative; margin: 22px 0 0; font-size: 25px; line-height: 1.35; color: ${MUTED}; max-width: 840px; }
  .footer {
    position: relative; margin-top: auto; display: flex; align-items: center;
    justify-content: space-between; border-top: 1px solid rgba(255,255,255,0.16);
    padding-top: 22px; font-size: 21px; color: #93A4BF;
  }
  .footer strong { color: #FFFFFF; font-weight: 600; letter-spacing: -0.01em; }
</style>
<script>
  window.addEventListener('load', () => {
    const footer = document.querySelector('.footer').getBoundingClientRect();
    document.title = 'footer=' + Math.round(footer.bottom);
  });
</script>
</head>
<body>
  <div class="glow"></div>
  <div class="rule"></div>
  <div class="brand">${markSvg({ size: 62, mark1: '#FFFFFF' })}<span class="brand-text">marginovia</span></div>
  <div class="eyebrow">Financial reconciliation · B2B &amp; B2C</div>
  <h1>Discover leaks.<br />Recover revenue.<br /><span>Protect profits.</span></h1>
  <p>Orders, jobs, invoices, payments and settlements reconciled in one workspace, with evidence for every exception.</p>
  <div class="footer"><strong>marginovia.com</strong><span>E-commerce · Freight</span></div>
</body></html>
`;
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  return candidates.find((candidate) => existsSync(candidate));
}

function pngSize(buffer) {
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

/** Wraps a 32x32 PNG in a single-image ICO container (PNG-compressed ICO). */
function pngToIco(png) {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header[6] = 32;
  header[7] = 32;
  header[8] = 0;
  header[9] = 0;
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(header.length, 18);
  return Buffer.concat([header, png]);
}

async function screenshot(chrome, workDir, name, html, width, height) {
  const htmlPath = join(workDir, `${name}.html`);
  const pngPath = join(workDir, `${name}.png`);
  await writeFile(htmlPath, html, 'utf8');

  await execFileAsync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--no-sandbox',
      '--force-device-scale-factor=1',
      `--user-data-dir=${join(workDir, 'chrome-profile')}`,
      `--screenshot=${pngPath}`,
      `--window-size=${width},${height}`,
      `file:///${htmlPath.replace(/\\/g, '/').replace(/^\//, '')}`,
    ],
    { timeout: 60_000 },
  );

  const buffer = await readFile(pngPath);
  const size = pngSize(buffer);
  if (size.width !== width || size.height !== height) {
    throw new Error(`${name}: expected ${width}x${height}, rendered ${size.width}x${size.height}`);
  }
  return buffer;
}

async function main() {
  await writeFile(join(publicDir, 'favicon.svg'), FAVICON_SVG, 'utf8');

  const chrome = findChrome();
  if (!chrome) {
    console.log('favicon.svg written. Chrome/Edge not found, so PNG assets were not regenerated.');
    return;
  }

  const workDir = await mkdtemp(join(tmpdir(), 'marginovia-brand-'));
  try {
    const social = await screenshot(chrome, workDir, 'og-image', socialHtml(), 1200, 630);
    await writeFile(join(publicDir, 'og-image.png'), social);

    const { stdout } = await execFileAsync(
      chrome,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        `--user-data-dir=${join(workDir, 'chrome-verify')}`,
        '--window-size=1200,630',
        '--virtual-time-budget=2000',
        '--dump-dom',
        `file:///${join(workDir, 'og-image.html').replace(/\\/g, '/')}`,
      ],
      { maxBuffer: 20 * 1024 * 1024, timeout: 60_000 },
    );
    const footerBottom = Number(stdout.match(/<title>footer=(-?\d+)<\/title>/)?.[1]);
    if (!Number.isFinite(footerBottom) || footerBottom > 630) {
      throw new Error(`Social image content overflows its 630px height (footer bottom: ${footerBottom}).`);
    }

    const touch = await screenshot(chrome, workDir, 'apple-touch-icon', iconHtml(180), 180, 180);
    await writeFile(join(publicDir, 'apple-touch-icon.png'), touch);

    const favicon = await screenshot(chrome, workDir, 'favicon', iconHtml(32), 32, 32);
    await writeFile(join(publicDir, 'favicon.ico'), pngToIco(favicon));

    console.log(
      `wrote public/og-image.png (${social.length} bytes), public/apple-touch-icon.png (${touch.length} bytes), public/favicon.ico (32x32)`,
    );
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
}

await main();
