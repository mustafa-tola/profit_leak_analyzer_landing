import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  applyStagingCrawlControl,
  STAGING_ROBOTS_TXT,
} from '../../scripts/apply-staging-crawl-control.mjs';

let distDir: string;

async function put(relativePath: string, content: string): Promise<string> {
  const filePath = join(distDir, relativePath);
  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(filePath, content, 'utf8');
  return filePath;
}

beforeEach(async () => {
  distDir = await mkdtemp(join(tmpdir(), 'pla-staging-crawl-'));
});

afterEach(async () => {
  await rm(distDir, { recursive: true, force: true });
});

describe('staging crawl control', () => {
  it('leaves production output unchanged when the staging flag is unset', async () => {
    const html = '<html><head><meta name="robots" content="index, follow" /></head></html>';
    const robots = 'User-agent: *\nAllow: /\nSitemap: https://marginovia.com/sitemap.xml\n';
    const htmlPath = await put('index.html', html);
    const robotsPath = await put('robots.txt', robots);

    const result = await applyStagingCrawlControl(distDir, {});

    expect(result).toEqual({ applied: false, htmlFilesUpdated: 0, robotsTxtUpdated: false });
    expect(await readFile(htmlPath, 'utf8')).toBe(html);
    expect(await readFile(robotsPath, 'utf8')).toBe(robots);
  });

  it('does not treat Vercel preview alone as the staging opt-in', async () => {
    const html = '<html><head><meta name="robots" content="index, follow" /></head></html>';
    const htmlPath = await put('index.html', html);

    const result = await applyStagingCrawlControl(distDir, { VERCEL_ENV: 'preview' });

    expect(result.applied).toBe(false);
    expect(await readFile(htmlPath, 'utf8')).toBe(html);
  });

  it('forces noindex on all generated pages and disallows crawling for staging', async () => {
    const indexHtml = '<html><head><meta name="robots" content="index, follow" /></head></html>';
    const appHtml = '<html><head><meta charset="UTF-8" /></head><body>app</body></html>';
    const indexPath = await put('index.html', indexHtml);
    const appPath = await put('app/index.html', appHtml);
    await put('robots.txt', 'User-agent: *\nAllow: /\n');

    const result = await applyStagingCrawlControl(distDir, { PLA_STAGING_SITE: '1' });

    expect(result).toEqual({
      applied: true,
      htmlFilesUpdated: 2,
      htmlFilesScanned: 2,
      robotsTxtUpdated: true,
    });
    expect(await readFile(indexPath, 'utf8')).toContain('<meta name="robots" content="noindex, nofollow" />');
    expect(await readFile(appPath, 'utf8')).toContain('<meta name="robots" content="noindex, nofollow" />');
    expect(await readFile(indexPath, 'utf8')).not.toContain('index, follow');
    expect(await readFile(join(distDir, 'robots.txt'), 'utf8')).toBe(STAGING_ROBOTS_TXT);
  });
});
