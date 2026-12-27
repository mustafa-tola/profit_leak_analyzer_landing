/**
 * Local-only metadata helpers shared by the Node prerenderer and HTTP tests.
 * Reads the reviewed `review/metadata.json` (index 0 = ur, index 1 = urr).
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const metadataPath = fileURLToPath(new URL('../../../review/metadata.json', import.meta.url));

export function readReviewMetadata() {
  return JSON.parse(readFileSync(metadataPath, 'utf8'));
}

export function localizedCopyFromMetadata(key, locale) {
  if (locale === 'en') return undefined;
  const pair = readReviewMetadata()[key];
  return pair?.[locale === 'ur' ? 0 : 1];
}
