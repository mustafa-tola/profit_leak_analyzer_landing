/**
 * Pre-hydration document language/direction boot script.
 *
 * Applies only published locales from localStorage before paint so an approved
 * RTL locale will not flash in the wrong direction. Stale or unapproved values
 * are ignored. Shared by index.html (kept in parity by tests) and prerender.mjs.
 */
export const LOCALE_STORAGE_KEY = 'marginovia.locale';

export function localeBootScript(publishedSettings) {
  const map = JSON.stringify(publishedSettings);
  return `<script>(function(){try{var m=${map},v=localStorage.getItem('${LOCALE_STORAGE_KEY}');if(Object.prototype.hasOwnProperty.call(m,v)){document.documentElement.lang=m[v].lang;document.documentElement.dir=m[v].dir;}}catch(e){}})();</script>`;
}
