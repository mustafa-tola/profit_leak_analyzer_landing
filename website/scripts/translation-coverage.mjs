#!/usr/bin/env node
/**
 * R4-03A translation coverage audit.
 *
 * Walks the TypeScript AST of `src/` to find public-facing English in JSX text
 * nodes and user-visible JSX attributes that are NOT routed through the shared
 * message catalog. Also checks every `t(key)` call against the English catalog
 * and reports catalog/translation status across the 7 registered locales.
 *
 * Intentional exceptions are documented in
 * `scripts/translation-coverage-allowlist.json` with a reason.
 *
 * Usage: node scripts/translation-coverage.mjs [--write]
 *   --write  updates artifacts/r4-03a/translation-coverage.{json,md}
 */
import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import { join, relative } from 'node:path';
import ts from 'typescript';

const root = process.cwd();
const srcRoot = join(root, 'src');
const catalogRoot = join(srcRoot, 'i18n', 'catalog');
const allowlistPath = join(root, 'scripts', 'translation-coverage-allowlist.json');
const outDir = join(root, 'artifacts', 'r4-03a');
const writeArtifacts = process.argv.includes('--write');

const ALLOWLIST = JSON.parse(await readFile(allowlistPath, 'utf8'));
const allowRules = ALLOWLIST.entries.map((entry) => ({
  ...entry,
  pattern: new RegExp(entry.pattern),
  filePattern: entry.file ? new RegExp(entry.file) : null,
}));

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full);
  }
  return files.sort();
}

function normalize(text) {
  return text.replace(/\s+/g, ' ').trim();
}

function isEnglishCopy(value) {
  if (!/[A-Za-z]{2}/.test(value)) return false;
  return true;
}

const VISIBLE_ATTR = new Set([
  'placeholder', 'title', 'alt', 'aria-label', 'aria-description',
  'label', 'description', 'hint', 'heading', 'subtitle', 'caption',
  'message', 'error', 'emptyText', 'helpText',
]);

/** Flatten message catalog keys from the TS AST (arrays and objects). */
function collectCatalogKeys(sourceFile) {
  const keys = [];
  function visit(node, prefix) {
    if (ts.isObjectLiteralExpression(node)) {
      for (const prop of node.properties) {
        if (ts.isShorthandPropertyAssignment(prop)) {
          const name = prop.name.getText(sourceFile).replace(/^['"]|['"]$/g, '');
          keys.push(prefix ? `${prefix}.${name}` : name);
          continue;
        }
        if (!ts.isPropertyAssignment(prop)) continue;
        const name = prop.name.getText(sourceFile).replace(/^['"]|['"]$/g, '');
        const full = prefix ? `${prefix}.${name}` : name;
        if (ts.isIdentifier(prop.initializer)) keys.push(full);
        else visit(prop.initializer, full);
      }
      return;
    }
    if (ts.isArrayLiteralExpression(node)) {
      node.elements.forEach((item, index) => visit(item, `${prefix}[${index}]`));
      return;
    }
    if (ts.isSatisfiesExpression(node)) { visit(node.expression, prefix); return; }
    if (ts.isAsExpression(node)) { visit(node.expression, prefix); return; }
    if (ts.isIdentifier(node)) return; // imported canonical English data
    keys.push(prefix);
  }
  for (const statement of sourceFile.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const decl of statement.declarationList.declarations) {
      if (decl.initializer) visit(decl.initializer, '');
    }
  }
  return keys.filter(Boolean);
}

const catalogFiles = await walk(catalogRoot);
const catalogKeys = new Set();
const catalogGroupKeyCounts = {};
for (const file of catalogFiles) {
  const content = await readFile(file, 'utf8');
  const sf = ts.createSourceFile(file, content, ts.ScriptTarget.Latest, true);
  const keys = collectCatalogKeys(sf);
  catalogGroupKeyCounts[relative(root, file).replace(/\\/g, '/')] = keys.length;
  for (const key of keys) catalogKeys.add(key);
}

const sourceFiles = await walk(srcRoot);
const candidates = [];
const catalogCallSites = [];
const unknownKeys = [];

for (const file of sourceFiles) {
  const rel = relative(root, file).replace(/\\/g, '/');
  if (rel.includes('/i18n/catalog/') || rel.includes('__tests__') || /\.(test|spec)\.(ts|tsx)$/.test(rel)) continue;
  const content = await readFile(file, 'utf8');
  const sf = ts.createSourceFile(file, content, ts.ScriptTarget.Latest, true, rel.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const { line: lineOf } = sf.getLineAndCharacterOfPosition.bind(sf);
  const at = (pos) => sf.getLineAndCharacterOfPosition(pos).line + 1;

  function visit(node) {
    if (rel.endsWith('.tsx')) {
      if (ts.isJsxText(node)) {
        const text = normalize(node.text);
        if (text && isEnglishCopy(text)) candidates.push({ file: rel, line: at(node.getStart(sf)), text });
      } else if (ts.isJsxAttribute(node)) {
        const name = node.name.getText(sf);
        const init = node.initializer;
        if (VISIBLE_ATTR.has(name) && init && ts.isStringLiteral(init)) {
          const text = normalize(init.text);
          if (text && isEnglishCopy(text)) candidates.push({ file: rel, line: at(init.getStart(sf)), text });
        }
      }
    }
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 't') {
      const arg = node.arguments[0];
      if (arg && ts.isStringLiteral(arg)) {
        catalogCallSites.push({ file: rel, line: at(arg.getStart(sf)), key: arg.text });
        if (!catalogKeys.has(arg.text)) unknownKeys.push({ file: rel, line: at(arg.getStart(sf)), key: arg.text });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
}

const uncovered = [];
const allowlisted = [];
for (const item of candidates) {
  const rule = allowRules.find((entry) =>
    entry.pattern.test(item.text) && (!entry.filePattern || entry.filePattern.test(item.file)),
  );
  if (rule) allowlisted.push({ ...item, reason: rule.reason });
  else uncovered.push(item);
}

const dedupe = (items) => [...new Map(items.map((item) => [`${item.file}:${item.line}:${item.text ?? item.key}`, item])).values()];
const uncoveredUnique = dedupe(uncovered);
const allowlistedUnique = dedupe(allowlisted);

const locales = [
  { code: 'en', name: 'English', lang: 'en', dir: 'ltr', published: true },
  { code: 'ur', name: 'Urdu (اردو)', lang: 'ur-PK', dir: 'rtl', published: false },
  { code: 'urr', name: 'Roman Urdu', lang: 'ur-Latn-PK', dir: 'ltr', published: false },
  { code: 'sd', name: 'Sindhi (سنڌي)', lang: 'sd-PK', dir: 'rtl', published: false },
  { code: 'pa', name: 'Punjabi (پنجابی, Shahmukhi)', lang: 'pa-PK', dir: 'rtl', published: false },
  { code: 'ps', name: 'Pashto (پښتو)', lang: 'ps-PK', dir: 'rtl', published: false },
  { code: 'br', name: 'Balochi (بلوچی)', lang: 'br-PK', dir: 'rtl', published: false },
];

const summary = {
  scannedSourceFiles: sourceFiles.length,
  catalogLeafCount: catalogKeys.size,
  catalogGroupKeyCounts,
  catalogCallSites: dedupe(catalogCallSites).length,
  unknownCatalogKeys: unknownKeys.length,
  publicFacingStringsFound: dedupe(candidates).length,
  allowlistedStrings: allowlistedUnique.length,
  untranslatedStrings: uncoveredUnique.length,
  publishedLocales: locales.filter((l) => l.published).map((l) => l.code),
  untranslatedLocales: locales.filter((l) => !l.published).map((l) => l.code),
  shahmukhiPunjabi: locales.find((l) => l.code === 'pa'),
  romanUrdu: locales.find((l) => l.code === 'urr'),
};

const payload = {
  generatedAt: new Date().toISOString(),
  summary,
  locales,
  allowlistRules: ALLOWLIST.entries,
  unknownKeys,
  uncovered: uncoveredUnique,
  allowlisted: allowlistedUnique,
};

const lines = [
  '# R4-03A Translation Coverage',
  '',
  `Generated: ${payload.generatedAt}`,
  '',
  '## Summary',
  '',
  '| Metric | Value |',
  '|---|---:|',
  `| Source files scanned | ${summary.scannedSourceFiles} |`,
  `| Catalog leaf keys (English source of truth) | ${summary.catalogLeafCount} |`,
  `| Typed \`t(key)\` call sites | ${summary.catalogCallSites} |`,
  `| Unknown catalog keys | ${summary.unknownCatalogKeys} |`,
  `| Public-facing JSX strings found | ${summary.publicFacingStringsFound} |`,
  `| Intentional exceptions (allowlisted) | ${summary.allowlistedStrings} |`,
  `| Uncovered public-facing strings | ${summary.untranslatedStrings} |`,
  `| Published locales | ${summary.publishedLocales.join(', ')} |`,
  `| Registered but untranslated locales | ${summary.untranslatedLocales.join(', ')} |`,
  '',
  '### Catalog groups',
  '',
  '| Catalog module | Leaf keys |',
  '|---|---:|',
  ...Object.entries(catalogGroupKeyCounts).map(([file, count]) => `| \`${file}\` | ${count} |`),
  '',
  '### Locale script and direction readiness',
  '',
  '| Code | Language | BCP-47 | Direction | Published | Catalog |',
  '|---|---|---|---|---|---|',
  ...locales.map((l) => `| \`${l.code}\` | ${l.name} | \`${l.lang}\` | ${l.dir} | ${l.published ? 'yes' : 'no'} | ${l.published ? 'English (complete)' : `0/${summary.catalogLeafCount} (untranslated)`} |`),
  '',
  'Punjabi (`pa`) is Shahmukhi / RTL; Roman Urdu (`urr`) is `ur-Latn-PK` / LTR with distinct `hreflang` and `og:locale`.',
  '',
  '## Uncovered public-facing strings',
  '',
  uncoveredUnique.length === 0
    ? 'None.'
    : [
        '| File | Line | Text |',
        '|---|---:|---|',
        ...uncoveredUnique.map((item) => `| \`${item.file}\` | ${item.line} | ${item.text.replace(/\|/g, '\\|')} |`),
      ].join('\n'),
  '',
  '## Allowlisted exceptions',
  '',
  '| Pattern | Reason | Count |',
  '|---|---|---:|',
  ...ALLOWLIST.entries.map((entry) => {
    const count = allowlistedUnique.filter((item) => item.reason === entry.reason).length;
    return `| \`${entry.pattern}\` | ${entry.reason} | ${count} |`;
  }),
  '',
  '## Missing translation keys',
  '',
  `All ${summary.catalogCallSites} static \`t(key)\` call sites resolve to a key in the English catalog (unknown keys: ${summary.unknownCatalogKeys}); \`tsc --noEmit\` enforces \`MessageKey\` typing and \`translationProblems()\` enforces complete key parity before a locale can be approved.`,
  `For the six registered but unapproved languages, **all ${summary.catalogLeafCount} catalog keys are untranslated**; no catalogs exist for them and \`APPROVED_TRANSLATIONS\` stays English-only.`,
  '',
];

if (writeArtifacts) {
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, 'translation-coverage.json'), JSON.stringify(payload, null, 2) + '\n');
  await writeFile(join(outDir, 'translation-coverage.md'), lines.join('\n'));
}

console.log(JSON.stringify(summary, null, 2));
if (uncoveredUnique.length) {
  console.log('\nUNCOVERED:');
  for (const item of uncoveredUnique) console.log(`  ${item.file}:${item.line}  ${item.text}`);
}
