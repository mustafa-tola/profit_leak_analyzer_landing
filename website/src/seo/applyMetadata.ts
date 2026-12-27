import type { DocumentMetadata } from './publicRoutes';
import { MANAGED_META_KEYS } from './publicRoutes';

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function canonicalLink(): HTMLLinkElement {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  return link;
}

/**
 * Applies one complete metadata set to the document, removing any managed tag
 * or canonical link the new page does not define.
 *
 * Runs only in the browser (an effect after hydration), so it never affects
 * hydration matching. The prerendered document already contains exactly the
 * same values.
 */
export function applyDocumentMetadata(metadata: DocumentMetadata): void {
  document.title = metadata.title;
  setMeta('name', 'robots', metadata.robots);

  const wanted = new Set(metadata.metas.map((meta) => `${meta.attr}:${meta.key}`));
  for (const meta of metadata.metas) {
    setMeta(meta.attr, meta.key, meta.content);
  }

  for (const key of MANAGED_META_KEYS) {
    const attr = key.startsWith('og:') ? 'property' : 'name';
    if (wanted.has(`${attr}:${key}`)) continue;
    document.head
      .querySelectorAll(`meta[${attr}="${key}"]`)
      .forEach((el) => el.remove());
  }

  if (metadata.canonical) {
    canonicalLink().setAttribute('href', metadata.canonical);
  } else {
    document.head.querySelectorAll('link[rel="canonical"]').forEach((el) => el.remove());
  }

  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
  for (const alternate of metadata.alternates ?? []) {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', alternate.hreflang);
    link.setAttribute('href', alternate.href);
    document.head.appendChild(link);
  }

  // Meta keywords are obsolete and must never be reintroduced by a stale build.
  document.head.querySelectorAll('meta[name="keywords"]').forEach((el) => el.remove());
}
