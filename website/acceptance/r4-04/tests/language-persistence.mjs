#!/usr/bin/env node
/**
 * Locale persistence and language-selector checks for R4-04.
 *
 * Verifies localStorage persistence, en->ur->urr->en switching through the
 * footer selector, URL precedence over stale storage, unapproved stored values
 * falling back to English, and the 7-option selector gating.
 */
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launchChrome, sleep, withServer, writeResult } from './lib/cdp.mjs';

const STORAGE_KEY = 'marginovia.locale';
const LOCALE_ATTRS = {
  en: { lang: 'en', dir: 'ltr' },
  ur: { lang: 'ur-PK', dir: 'rtl' },
  urr: { lang: 'ur-Latn-PK', dir: 'ltr' },
};

export async function runLanguagePersistence() {
  const checks = [];
  const add = (name, pass, detail = '') => checks.push({ name, pass: Boolean(pass), detail });

  await withServer(async ({ base }) => {
    const chrome = await launchChrome();
    try {
      const { send, evaluate, navigate } = chrome;
      await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });

      const state = () => evaluate(`({
        path: location.pathname,
        lang: document.documentElement.lang,
        dir: document.documentElement.dir,
        stored: localStorage.getItem('${STORAGE_KEY}'),
        h1: document.querySelector('h1')?.innerText ?? '',
        selected: document.querySelector('#language-select')?.value ?? '',
        options: [...document.querySelectorAll('#language-select option')]
          .map(o => [o.value, o.disabled]),
      })`);

      const waitForPath = async (pathname) => {
        for (let i = 0; i < 60; i += 1) {
          const current = await evaluate('location.pathname');
          if (current === pathname && await evaluate("document.querySelector('#root h1') !== null")) return;
          await sleep(100);
        }
        throw new Error(`Did not navigate to ${pathname}`);
      };

      const selectLocale = async (code, expectedPath) => {
        await evaluate(`(() => {
          const select = document.querySelector('#language-select');
          select.value = '${code}';
          select.dispatchEvent(new Event('change', { bubbles: true }));
        })()`);
        await waitForPath(expectedPath);
        await sleep(250);
        return state();
      };

      // Fresh profile: English default, 7 selector options, only en/ur/urr enabled.
      await navigate(`${base}/`);
      await sleep(350);
      let s = await state();
      add('fresh / resolves to English',
        s.path === '/' && s.lang === 'en' && s.dir === 'ltr' && s.selected === 'en' && s.stored === null,
        JSON.stringify(s));
      add('selector shows 7 options with only en/ur/urr enabled',
        s.options.length === 7 &&
        JSON.stringify(s.options.filter(([, disabled]) => !disabled).map(([code]) => code)) ===
          JSON.stringify(['en', 'ur', 'urr']),
        JSON.stringify(s.options));

      // en -> ur -> urr -> en through the footer selector.
      s = await selectLocale('ur', '/ur');
      add('selector switch en->ur persists and sets RTL',
        s.lang === 'ur-PK' && s.dir === 'rtl' && s.stored === 'ur' && s.selected === 'ur' &&
        /[\u0600-\u06ff]/.test(s.h1),
        JSON.stringify(s));

      s = await selectLocale('urr', '/urr');
      add('selector switch ur->urr persists and sets LTR',
        s.lang === 'ur-Latn-PK' && s.dir === 'ltr' && s.stored === 'urr' && s.selected === 'urr' &&
        s.h1.includes('Dekhein'),
        JSON.stringify(s));

      s = await selectLocale('en', '/');
      add('selector switch urr->en persists and sets English',
        s.lang === 'en' && s.dir === 'ltr' && s.stored === 'en' && s.selected === 'en' &&
        s.h1.includes('See what was paid'),
        JSON.stringify(s));

      // Prefixed URL beats stale storage (including a different published locale).
      for (const [path, expected, stored] of [
        ['/ur', 'ur', 'en'],
        ['/urr', 'urr', 'ur'],
        ['/industries', 'en', 'ur'],
        ['/ur/industries', 'ur', 'urr'],
      ]) {
        await evaluate(`localStorage.setItem('${STORAGE_KEY}', '${stored}')`);
        await navigate(`${base}${path}`);
        await sleep(350);
        s = await state();
        const attr = LOCALE_ATTRS[expected];
        add(`prefixed URL ${path} beats stale storage ${stored}`,
          s.lang === attr.lang && s.dir === attr.dir && s.selected === expected,
          JSON.stringify({ path: s.path, lang: s.lang, dir: s.dir, selected: s.selected }));
      }

      // Unapproved stored values resolve to English.
      for (const bad of ['sd', 'pa', 'xx-invalid', 'constructor', '__proto__']) {
        await evaluate(`localStorage.setItem('${STORAGE_KEY}', ${JSON.stringify(bad)})`);
        await navigate(`${base}/`);
        await sleep(350);
        s = await state();
        add(`unapproved stored "${bad}" resolves to English`,
          s.lang === 'en' && s.dir === 'ltr' && s.selected === 'en' &&
          s.h1.includes('See what was paid'),
          JSON.stringify({ lang: s.lang, dir: s.dir, selected: s.selected, h1: s.h1.slice(0, 40) }));
      }

      // A stale stored preference is preserved while the localized URL wins for rendering.
      await evaluate(`localStorage.setItem('${STORAGE_KEY}', 'en')`);
      await navigate(`${base}/ur`);
      await sleep(350);
      s = await state();
      add('localized URL wins while leaving stored preference intact',
        s.lang === 'ur-PK' && s.dir === 'rtl' && s.selected === 'ur' && s.stored === 'en',
        JSON.stringify({ lang: s.lang, dir: s.dir, selected: s.selected, stored: s.stored }));
    } finally {
      await chrome.close();
    }
  });

  const passed = checks.filter((item) => item.pass).length;
  const failed = checks.filter((item) => !item.pass).length;
  await writeResult('persistence.json', { passed, failed, checks });
  console.log(`language-persistence: ${passed} passed, ${failed} failed`);
  if (failed) console.log(checks.filter((c) => !c.pass).map((c) => `- ${c.name}: ${c.detail}`).join('\n'));
  if (failed) process.exitCode = 1;
  return { passed, failed };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await runLanguagePersistence();
}
