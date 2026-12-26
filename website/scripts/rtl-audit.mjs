#!/usr/bin/env node
/**
 * R4-03A logical-property / RTL readiness static audit.
 *
 * Reports physical directional utilities that remain in UI source and verifies
 * that RTL rules and logical properties are present in `src/index.css`.
 * Intentional exceptions (chart/SVG geometry, icon transforms, third-party
 * overrides) are listed in `scripts/rtl-audit-allowlist.json`.
 */
import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import { join, relative } from 'node:path';

const root = process.cwd();
const srcRoot = join(root, 'src');
const outDir = join(root, 'artifacts', 'r4-03a');
const allowlist = JSON.parse(await readFile(join(root, 'scripts', 'rtl-audit-allowlist.json'), 'utf8'));
const rules = allowlist.entries.map((entry) => ({ ...entry, pattern: new RegExp(entry.pattern) }));

const PHYSICAL = /\b(?:[mp][lr]-[^\s"'`:]+|border-[lr]\b|border-[lr]-[^\s"'`:]+|rounded-[lr](?:-[^\s"'`:]+)?|text-(?:left|right)\b|(?:left|right)-[^\s"'`:]+)\b/g;

async function walk(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else if (/\.(tsx|css)$/.test(entry.name)) files.push(full);
  }
  return files.sort();
}

const hits = [];
for (const file of await walk(srcRoot)) {
  const rel = relative(root, file).replace(/\\/g, '/');
  if (rel.includes('__tests__')) continue;
  const lines = (await readFile(file, 'utf8')).split(/\r?\n/);
  lines.forEach((line, index) => {
    const matches = [...line.matchAll(PHYSICAL)];
    for (const match of matches) {
      const token = match[0];
      const reason = rules.find((r) => r.pattern.test(token))?.reason;
      hits.push({ file: rel, line: index + 1, token, ...(reason ? { reason } : {}) });
    }
  });
}

const css = await readFile(join(srcRoot, 'index.css'), 'utf8');
const moneyRule = [...css.matchAll(/\.money[^{]*\{([^}]*)\}/gs)].map((m) => m[1]).join('\n');
const cssChecks = {
  rtlDirectionRules: css.includes("[dir='rtl']"),
  logicalSelectArrow: css.includes("[dir='rtl'] .form-select"),
  moneyIsolation: /direction:\s*ltr/.test(moneyRule),
  bidiIsolate: /unicode-bidi:\s*isolate/.test(moneyRule),
};

const summary = {
  physicalDirectionalTokens: hits.length,
  unexplainedTokens: hits.filter((h) => !h.reason).length,
  allowlistedTokens: hits.filter((h) => h.reason).length,
  cssChecks,
};

const payload = { generatedAt: new Date().toISOString(), summary, hits };
await mkdir(outDir, { recursive: true });
await writeFile(join(outDir, 'rtl-audit.json'), JSON.stringify(payload, null, 2) + '\n');
console.log(JSON.stringify(summary, null, 2));
if (summary.unexplainedTokens) {
  console.log('\nUNEXPLAINED:');
  for (const hit of hits.filter((h) => !h.reason)) console.log(`  ${hit.file}:${hit.line}  ${hit.token}`);
}
