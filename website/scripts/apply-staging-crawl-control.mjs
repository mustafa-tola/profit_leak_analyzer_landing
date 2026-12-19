import { readdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const STAGING_FLAG = 'PLA_STAGING_SITE';
export const STAGING_ROBOTS_TXT = 'User-agent: *\nDisallow: /\n';

const ROBOTS_META = '<meta name="robots" content="noindex, nofollow" />';
const ROBOTS_META_PATTERN = /<meta\b[^>]*\bname=["']robots["'][^>]*>/i;

export function isStagingBuild(env = process.env) {
  return env[STAGING_FLAG] === '1';
}

export function applyNoindex(html) {
  if (ROBOTS_META_PATTERN.test(html)) {
    return html.replace(ROBOTS_META_PATTERN, ROBOTS_META);
  }

  const headMatch = html.match(/<head\b[^>]*>/i);
  if (!headMatch) return html;

  const insertAt = (headMatch.index ?? 0) + headMatch[0].length;
  return `${html.slice(0, insertAt)}\n    ${ROBOTS_META}${html.slice(insertAt)}`;
}

async function htmlFilesIn(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await htmlFilesIn(path)));
    else if (entry.isFile() && extname(entry.name).toLowerCase() === '.html') files.push(path);
  }

  return files.sort();
}

export async function applyStagingCrawlControl(distDir, env = process.env) {
  if (!isStagingBuild(env)) {
    return { applied: false, htmlFilesUpdated: 0, robotsTxtUpdated: false };
  }

  const htmlFiles = await htmlFilesIn(distDir);
  let htmlFilesUpdated = 0;

  for (const file of htmlFiles) {
    const original = await readFile(file, 'utf8');
    const updated = applyNoindex(original);
    if (updated !== original) {
      await writeFile(file, updated, 'utf8');
      htmlFilesUpdated += 1;
    }
  }

  await writeFile(join(distDir, 'robots.txt'), STAGING_ROBOTS_TXT, 'utf8');

  return {
    applied: true,
    htmlFilesUpdated,
    htmlFilesScanned: htmlFiles.length,
    robotsTxtUpdated: true,
  };
}

const invokedDirectly =
  process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (invokedDirectly) {
  const result = await applyStagingCrawlControl(resolve(process.argv[2] ?? 'dist'));
  console.log(JSON.stringify(result));
}
