// Run with Node 24 from website. Only reads local sources and writes review files.
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

registerHooks({
  resolve(specifier, context, next) {
    return next(specifier.startsWith('.') && !/\.\w+$/.test(specifier)
      ? specifier + '.ts' : specifier, context);
  }
});
const { enMessages } = await import('../src/i18n/enMessages.ts');
const { translationProblems, publishedLocales } = await import('../src/i18n/translations.ts');
const seo = await import('../src/seo/publicRoutes.ts');
execFileSync('git', ['diff','--exit-code','822c058','--','src','public','index.html']);
assert.deepEqual(publishedLocales(), ['en']);
const file = name => new URL(name, import.meta.url);
const read = name => JSON.parse(readFileSync(file(name + '.json'), 'utf8'));
const rows = new Map();
function translate(value, path, draft) {
  if (Array.isArray(value)) return value.map((item,i) => translate(item,path+'['+i+']',draft));
  if (typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k,v]) =>
    [k, translate(v,path ? path+'.'+k : k,draft)]));
  if (!rows.has(path)) rows.set(path,[value]);
  rows.get(path).push(draft[path]);
  return draft[path];
}
for (const code of ['ur','urr']) {
  const draft = read(code);
  const nested = translate(enMessages,'',draft);
  assert.equal(rows.size,1188);
  assert.deepEqual(Object.keys(draft).sort(),[...rows.keys()].sort());
  assert.deepEqual(translationProblems(nested),[]);
}
const meta = read('metadata');
const english = {};
for (const {path,title,description} of seo.PUBLIC_ROUTES) {
  english[path+'.title']=title;
  english[path+'.description']=description;
}
Object.assign(english,{
  'image.alt':seo.OG_IMAGE_ALT, '/app.title':seo.APP_METADATA.title,
  '/demo.title':seo.DEMO_METADATA.title,
  '/demo.description':seo.DEMO_METADATA.metas.find(m=>m.key==='description').content,
  '404.title':seo.NOT_FOUND_METADATA.title
});
assert.deepEqual(Object.keys(meta).sort(),Object.keys(english).sort());
for (const [k,v] of Object.entries(english)) rows.set('metadata.'+k,[v,...meta[k]]);
const tokens = s => (s.match(/\{[\w]+\}|[+-]?\d+(?:,\d{3})*(?:\.\d+)?%?|\b(?:PKR|B2B|B2C|Marginovia|RTO|COD|CSV|CSVs|API|Clerk|[a-z]+(?:_[a-z]+)+)\b|(?:ORD|SHP|SAMPLE-[A-Z]+)-\d+/g)??[]).sort();
const csv = ['key,English,Urdu,Roman Urdu'];
for(const [k,values] of rows) {
  assert.equal(values.length,3);
  const [en,ur,urr]=values;
  if (/confirmed (?:financial )?loss/i.test(en)) {
    assert(ur.includes('نقصان کی تصدیق نہیں'), k);
    assert(/nuqsan ki tasdeeq nahi/i.test(urr), k);
  }
  if (/provisional/i.test(en)) {
    assert(ur.includes('ابتدائی') && /ibtidai/i.test(urr), k);
  }
  assert(!/\p{Script=Arabic}/u.test(urr),k);
  for(const v of [ur,urr]) {
    assert(v.trim(), k);
    assert.deepEqual(tokens(v),tokens(en),k+' '+v);
    if (/\.(href|id)$/.test(k)) assert.equal(v,en,k);
  }
  csv.push([k,...values].map(s=>'"'+s.replaceAll('"','""')+'"').join(','));
}
writeFileSync(file('sheet.csv'),'\uFEFF'+csv.join('\r\n')+'\r\n');
writeFileSync(file('preview-data.js'),'const messages = '+JSON.stringify(Object.fromEntries(rows),null,2)+';\n');
console.log('PASS 1188 keys per draft, 13 metadata fields, approval gate, English diff, placeholder, ID, number and token checks');
