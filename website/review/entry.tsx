import '../src/index.css';
import './review.css';
import { useLayoutEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppShellContent } from '../src/App';
import { ScrollManager } from '../src/components/ScrollManager';
import { LocaleContext } from '../src/i18n/localeContext';
import { directionFor, htmlLangFor } from '../src/i18n/locales';
import { enMessages, type Catalog } from '../src/i18n/enMessages';
import { translationProblems } from '../src/i18n/translations';
import { getPublicRoute, isAppPath, isDemoPath, APP_METADATA, DEMO_METADATA, NOT_FOUND_METADATA } from '../src/seo/publicRoutes';
import { buildLocaleMetadata } from '../src/i18n/localeUrlRules';
import { applyDocumentMetadata } from '../src/seo/applyMetadata';
import ur from './ur.json';
import urr from './urr.json';
import metadata from './metadata.json';

if (!import.meta.env.DEV || location.hostname !== '127.0.0.1') throw Error('Local review only');

function catalog(flat: Record<string,string>): Catalog {
  function visit(value: unknown, key = ''): unknown {
    if (Array.isArray(value)) return value.map((v,i) => visit(v,key+'['+i+']'));
    if (value && typeof value === 'object') return Object.fromEntries(
      Object.entries(value).map(([k,v]) => [k,visit(v,key ? key+'.'+k : k)]));
    return flat[key];
  }
  const result = visit(enMessages) as Catalog;
  const errors = translationProblems(result);
  if (errors.length) throw Error(errors.join(', '));
  return result;
}

const drafts = { en: enMessages, ur: catalog(ur), urr: catalog(urr) };
const languages = ['en','ur','urr'] as const;
type Code = typeof languages[number];
const valid = (v: string | null): v is Code => languages.some(code => code === v);
const storageKey = 'marginovia.localReview';
function Review() {
  const { pathname } = useLocation();
  const [theme,setTheme] = useState<'light'|'dark'>('light');
  const [locale,select] = useState<Code>(() => {
    const saved = localStorage.getItem(storageKey);
    return valid(saved) ? saved : 'en';
  });
  const dir = directionFor(locale);
  function setLocale(code: string) {
    if (!valid(code)) return false;
    localStorage.setItem(storageKey,code);
    select(code);
    return true;
  }
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark',theme === 'dark');
  },[theme]);
  useLayoutEffect(() => {
    const route = getPublicRoute(pathname);
    const base = route ? buildLocaleMetadata(route) : isAppPath(pathname) ? APP_METADATA
      : isDemoPath(pathname) ? DEMO_METADATA : NOT_FOUND_METADATA;
    const prefix = route?.path ?? (isAppPath(pathname) ? '/app' : isDemoPath(pathname) ? '/demo' : '404');
    const copy = (key: string, fallback: string) => locale === 'en' ? fallback :
      metadata[key as keyof typeof metadata]?.[locale === 'ur' ? 0 : 1] ?? fallback;
    const title = copy(prefix+'.title',base.title);
    applyDocumentMetadata({...base, title, robots:'noindex, nofollow',
      metas: base.metas.map(tag => ({...tag, content: tag.key.endsWith('description')
        ? copy(prefix+'.description',tag.content) : tag.key.endsWith(':title') ? title :
          tag.key.endsWith('image:alt') ? copy('image.alt',tag.content) :
          tag.key === 'og:locale' && locale !== 'en' ? 'ur_PK' : tag.content}))});
    document.documentElement.lang = htmlLangFor(locale);
    document.documentElement.dir = dir;
  },[pathname,locale,dir]);
  return <LocaleContext.Provider value={{locale,dir,setLocale,messages:drafts[locale],availableLocales:languages}}>
    <div id="review-tools" lang="en" dir="ltr">
      Local draft
      <select aria-label="Preview language" value={locale} onChange={e=>setLocale(e.target.value)}>
        <option value="en">English</option><option value="ur">اردو</option><option value="urr">Roman Urdu</option>
      </select>
      <button onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?'Light':'Dark'}</button>
    </div>
    <ScrollManager />
    <AppShellContent theme={theme} setTheme={setTheme} isDark={theme==='dark'}/>
  </LocaleContext.Provider>;
}
createRoot(document.getElementById('root')!).render(<BrowserRouter>
  <MotionConfig reducedMotion="user"><Review /></MotionConfig>
</BrowserRouter>);
