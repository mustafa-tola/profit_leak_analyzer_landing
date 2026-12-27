#!/usr/bin/env node
/**
 * Automated accessibility and keyboard checks for R4-04 local acceptance.
 *
 * Covers 3 locales x 4 public routes x 3 widths x 2 themes = 72 states using
 * the CDP accessibility tree and WCAG 2.2 AA style/contrast checks, plus
 * keyboard interaction, language-selector description, RTL select arrow and
 * financial token isolation.
 *
 * Screen-reader verification (NVDA / VoiceOver) and 200% / 400% zoom checks
 * require a human owner and are explicitly reported as pending, NOT passed.
 */
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launchChrome, sleep, withServer, writeResult } from './lib/cdp.mjs';

const LOCALES = [
  { code: 'en', prefix: '', lang: 'en', dir: 'ltr' },
  { code: 'ur', prefix: '/ur', lang: 'ur-PK', dir: 'rtl' },
  { code: 'urr', prefix: '/urr', lang: 'ur-Latn-PK', dir: 'ltr' },
];
const ROUTES = ['/', '/industries','/privacy','/terms'];
const WIDTHS = [390, 768, 1280];
const THEMES = ['light', 'dark'];
const NAMED_AX_ROLES = new Set(['link', 'button', 'image', 'textbox', 'combobox', 'radio', 'heading']);

const DOM_CHECKS = `(() => {
  const problems = [];
  const h1s = document.querySelectorAll('h1');
  if (h1s.length !== 1) problems.push('h1 count=' + h1s.length);
  let previous = 0;
  for (const node of document.querySelectorAll('h1,h2,h3,h4,h5,h6')) {
    const level = Number(node.tagName.slice(1));
    if (previous && level > previous + 1) { problems.push('heading jump ' + previous + '->' + level); break; }
    previous = level;
  }
  for (const landmark of ['header', 'main', 'footer']) {
    if (!document.querySelector(landmark)) problems.push('missing landmark ' + landmark);
  }
  for (const control of document.querySelectorAll('input:not([type=hidden]), select, textarea')) {
    const labelled = (control.id && document.querySelector('label[for="' + CSS.escape(control.id) + '"]')) ||
      control.hasAttribute('aria-label') || control.hasAttribute('aria-labelledby') || control.closest('label');
    if (!labelled) problems.push('unlabelled control ' + (control.id || control.name || control.type));
  }
  for (const control of document.querySelectorAll('a, button')) {
    const text = (control.textContent || '').replace(/\\s+/g, ' ').trim();
    if (!text && !control.getAttribute('aria-label') && !control.getAttribute('title')) {
      problems.push('unnamed interactive ' + control.tagName.toLowerCase());
    }
  }
  for (const node of document.querySelectorAll('[tabindex]')) {
    if (Number(node.getAttribute('tabindex')) > 0) problems.push('positive tabindex ' + node.getAttribute('tabindex'));
  }
  const rgb = value => value.match(/[0-9.]+/g).map(Number);
  const blend = ([r,g,b,a = 1], bg) => [r,g,b].map((v,i) => v*a + bg[i]*(1-a));
  const luminance = color => color.reduce((sum,v,i) => {
    const c = v / 255;
    return sum + [0.2126,0.7152,0.0722][i] * (c <= 0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4);
  }, 0);
  for (const el of document.querySelectorAll('body *')) {
    if (!(el instanceof HTMLElement) || !el.offsetWidth || !el.offsetHeight ||
        el.closest(':disabled,.sr-only') || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    const style = getComputedStyle(el);
    if (style.visibility !== 'visible') continue;
    let bg = [255,255,255];
    const layers = [];
    for (let n = el; n; n = n.parentElement) layers.push(rgb(getComputedStyle(n).backgroundColor));
    for (const layer of layers.reverse()) bg = blend(layer,bg);
    const a = luminance(bg), b = luminance(blend(rgb(style.color),bg));
    const ratio = (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
    const large = parseFloat(style.fontSize) >= (Number(style.fontWeight) >= 700 ? 18.67 : 24);
    if (ratio < (large ? 3 : 4.5)) problems.push('contrast ' + ratio.toFixed(2) + ' ' + el.innerText.slice(0,40));
  }
  return problems;
})()`;

export async function runA11yKeyboard() {
  const checks = [];
  const add = (name, pass, detail = '') => checks.push({ name, pass: Boolean(pass), detail });

  await withServer(async ({ base }) => {
    const chrome = await launchChrome();
    try {
      const { send, evaluate, navigate } = chrome;
      await send('Accessibility.enable');
      await send('DOM.enable');
      await send('CSS.enable');
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });

      const waitReady = async () => {
        for (let i = 0; i < 60; i += 1) {
          if (await evaluate("Boolean(document.querySelector('#root h1')) && document.readyState === 'complete'")) return;
          await sleep(100);
        }
        throw new Error('A11y page did not render an h1');
      };

      for (const locale of LOCALES) {
        for (const route of ROUTES) {
          for (const width of WIDTHS) {
            await send('Emulation.setDeviceMetricsOverride', {
              width, height: width === 390 ? 844 : 900,
              deviceScaleFactor: 1, mobile: width === 390,
            });
            const url = `${locale.prefix}${route === '/' ? '' : route}` || '/';
            await navigate(`${base}${url}`);
            await waitReady();
            await sleep(250);
            for (const theme of THEMES) {
              if (await evaluate("document.documentElement.classList.contains('dark')") !== (theme === 'dark')) {
                await evaluate(`document.querySelector('header [data-locale-ui="theme-toggle"]').click()`);
                await sleep(350);
              }
              const label = `${locale.code} ${url} ${theme} @${width}`;
              const problems = await evaluate(DOM_CHECKS);
              add(`${label} WCAG 2.2 AA DOM/contrast`, problems.length === 0, problems.slice(0, 3).join(' | '));

              const { nodes } = await send('Accessibility.getFullAXTree');
              const unnamed = nodes
                .filter((node) => !node.ignored && NAMED_AX_ROLES.has(node.role?.value))
                .filter((node) => !(node.name?.value ?? '').trim())
                .map((node) => node.role.value);
              add(`${label} AX tree accessible names`, unnamed.length === 0, unnamed.slice(0, 4).join(', '));

              // Visible Tab focus check.
              await evaluate('document.activeElement?.blur?.()');
              await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
              await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
              await sleep(80);
              const focus = await evaluate(`(() => {
                const el = document.activeElement;
                if (!el || el === document.body) return { ok: false, reason: 'no focused element' };
                const style = getComputedStyle(el);
                return {
                  ok: /focus-visible|outline|ring/.test(el.className) || style.outlineStyle !== 'none' ||
                    style.boxShadow !== 'none',
                  tag: el.tagName, text: (el.innerText || el.getAttribute('aria-label') || '').slice(0, 40),
                  outline: style.outlineStyle, shadow: style.boxShadow,
                };
              })()`);
              add(`${label} visible Tab focus`, focus.ok, JSON.stringify(focus));

              if (width === 390 && theme === 'light') {
                const selector = await evaluate(`(() => {
                  const select = document.querySelector('#language-select');
                  const help = document.getElementById('language-help');
                  const style = getComputedStyle(select);
                  return {
                    describedBy: select.getAttribute('aria-describedby'),
                    helpExists: Boolean(help && help.textContent.trim()),
                    labelExists: Boolean(document.querySelector('label[for="language-select"]')),
                    backgroundPosition: style.backgroundPosition,
                    paddingInlineStart: style.paddingInlineStart,
                  };
                })()`);
                add(`${locale.code} ${url} language selector description & label`,
                  selector.describedBy === 'language-help' && selector.helpExists && selector.labelExists,
                  JSON.stringify(selector));
                const rtlArrowOk = locale.code !== 'ur' ||
                  (selector.backgroundPosition === '12px 50%' && parseFloat(selector.paddingInlineStart) >= 40);
                add(`${locale.code} ${url} RTL select arrow mirrored`, rtlArrowOk,
                  `background-position=${selector.backgroundPosition}; padding-inline-start=${selector.paddingInlineStart}`);

                const financial = await evaluate(`(() => {
                  const nodes = [...document.querySelectorAll('td,span,dd,p,bdi')]
                    .filter(el => el.children.length === 0 && /PKR\\s+[\\d,]+/.test(el.textContent));
                  return {
                    count: nodes.length,
                    isolated: nodes.every(el => getComputedStyle(el).direction === 'ltr' &&
                      getComputedStyle(el).unicodeBidi === 'isolate'),
                    sample: nodes[0]?.textContent?.trim() ?? '',
                    sampleDirection: nodes[0] ? getComputedStyle(nodes[0]).direction : '',
                  };
                })()`);
                if (financial.count > 0) {
                  add(`${locale.code} ${url} financial tokens LTR-isolated`,
                    financial.isolated, JSON.stringify(financial));
                }
              }
            }
          }
        }
      }

      // Keyboard-only interactions on /ur (RTL) at mobile width.
      await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
      await navigate(`${base}/ur`);
      await waitReady();
      await sleep(250);

      const startedDark = await evaluate("document.documentElement.classList.contains('dark')");
      const press = async (key, code, windowsVirtualKeyCode, text) => {
        const baseParams = {
          key, code, windowsVirtualKeyCode, nativeVirtualKeyCode: windowsVirtualKeyCode,
          ...(text ? { text } : {}),
        };
        await send('Input.dispatchKeyEvent', { type: 'keyDown', ...baseParams });
        await send('Input.dispatchKeyEvent', { type: 'keyUp', ...baseParams });
        await sleep(150);
      };

      await press('Tab', 'Tab', 9);
      const firstFocus = await evaluate('document.activeElement?.getAttribute("data-locale-ui") || document.activeElement?.tagName');
      add('RTL keyboard Tab reaches header control', Boolean(firstFocus), String(firstFocus));

      await evaluate(`document.querySelector('[data-locale-ui="menu-toggle"]').focus()`);
      await press('Enter', 'Enter', 13, '\r');
      const menuOpen = await evaluate('Boolean(document.querySelector("#mobile-primary-navigation")?.offsetWidth)');
      add('RTL keyboard Enter opens mobile menu', menuOpen);
      await press('Escape', 'Escape', 27);
      const escaped = await evaluate(`document.activeElement.matches('[data-locale-ui="menu-toggle"]')`);
      add('RTL keyboard Escape closes menu and restores focus', escaped);

      await evaluate(`document.querySelector('header [data-locale-ui="theme-toggle"]').focus()`);
      await press(' ', 'Space', 32, ' ');
      const themeToggled = await evaluate(`document.documentElement.classList.contains('dark')`);
      add('RTL keyboard Space toggles theme', themeToggled !== startedDark);

      await evaluate(`document.querySelector('#faq-button-1').scrollIntoView({block:'center'}); document.querySelector('#faq-button-1').focus()`);
      await sleep(350);
      await press('Enter', 'Enter', 13, '\r');
      const faqExpanded = await evaluate(`document.querySelector('#faq-button-1').getAttribute('aria-expanded') === 'true'`);
      add('RTL keyboard Enter expands FAQ', faqExpanded);
    } finally {
      await chrome.close();
    }
  });

  const passed = checks.filter((item) => item.pass).length;
  const failed = checks.filter((item) => !item.pass).length;
  await writeResult('a11y-keyboard.json', {
    passed,
    failed,
    pendingManual: [
      'NVDA on Windows and VoiceOver on macOS screen-reader walkthroughs require owner action and are NOT claimed passed.',
      '200% and 400% browser zoom/reflow checks require owner action and are NOT claimed passed.',
    ],
    checks,
  });
  console.log(`a11y-keyboard: ${passed} passed, ${failed} failed; 2 manual checks pending (NVDA/VoiceOver, 200%/400% zoom)`);
  if (failed) {
    const grouped = new Map();
    for (const item of checks.filter((c) => !c.pass)) {
      const key = item.name.replace(/^.*?( @\d+)/, '');
      grouped.set(key, (grouped.get(key) ?? 0) + 1);
    }
    console.log('failure groups:', [...grouped.entries()].map(([k, n]) => `${n}x ${k}`).join('; '));
    process.exitCode = 1;
  }
  return { passed, failed };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await runA11yKeyboard();
}
