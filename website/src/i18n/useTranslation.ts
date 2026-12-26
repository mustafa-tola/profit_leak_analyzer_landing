/**
 * Typed message lookup for the active locale.
 *
 * Calls resolve the requested leaf from `useLocale().messages` with an English
 * fallback and substitute `{param}` tokens only. Gate validation stays at
 * catalog load / locale switch; no rendering call rescans the message tree.
 */
import { useCallback } from 'react';
import { enMessages, type Catalog, type Messages } from './enMessages';
import { useLocale } from './localeContext';

/** Recursive leaf paths with a leading separator on object keys, stripped at the root. */
type LeafPaths<T> = T extends string
  ? ''
  : T extends readonly (infer Item)[]
    ? `[${number}]${LeafPaths<Item>}`
    : T extends object
      ? {
          [K in keyof T & string]: `.${K}${LeafPaths<T[K]>}`;
        }[keyof T & string]
      : never;

/** Every leaf path (dotted keys and array indices) in the approved English catalog. */
export type MessageKey = LeafPaths<Messages> extends `.${infer Key}` ? Key : never;

export type Translate = (key: MessageKey, params?: Record<string, string | number>) => string;

/**
 * Builds a typed key for an array entry in the canonical catalog. The index
 * refers to the corresponding item in the approved English data module.
 */
export function indexedKey(prefix: string, index: number, suffix = ''): MessageKey {
  return `${prefix}[${index}]${suffix}` as MessageKey;
}

const PATH_SEGMENTS = /[.[\]]/;
const PLACEHOLDER_PATTERN = /\{([a-zA-Z0-9_]+)\}/g;

function resolvePath(root: unknown, key: string): unknown {
  return key
    .split(PATH_SEGMENTS)
    .filter(Boolean)
    .reduce<unknown>((node, segment) => {
      if (node === null || typeof node !== 'object') return undefined;
      const property = /^\d+$/.test(segment) ? Number(segment) : segment;
      return Object.prototype.hasOwnProperty.call(node, property)
        ? (node as Record<string | number, unknown>)[property]
        : undefined;
    }, root);
}

const resolvedByMessages = new WeakMap<Catalog, Map<string, string>>();
const englishFallbacks = new Map<string, string>();

function resolveMessage(messages: Catalog, key: MessageKey): string {
  let cache = resolvedByMessages.get(messages);
  if (!cache) {
    cache = new Map();
    resolvedByMessages.set(messages, cache);
  }
  const cached = cache.get(key);
  if (cached !== undefined) return cached;

  const active = resolvePath(messages, key);
  let result: string;
  if (typeof active === 'string' && active.trim()) {
    result = active;
  } else {
    let fallback = englishFallbacks.get(key);
    if (fallback === undefined) {
      const source = resolvePath(enMessages, key);
      fallback = typeof source === 'string' ? source : key;
      englishFallbacks.set(key, fallback);
    }
    result = fallback;
  }
  cache.set(key, result);
  return result;
}

function interpolate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(PLACEHOLDER_PATTERN, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match,
  );
}

/** Non-hook translator for tests and catalog-level rendering. */
export function createTranslator(messages: Catalog): Translate {
  return (key, params) => interpolate(resolveMessage(messages, key), params);
}

export function useTranslation(): Translate {
  const { messages } = useLocale();
  return useCallback(
    (key, params) => interpolate(resolveMessage(messages, key), params),
    [messages],
  );
}
