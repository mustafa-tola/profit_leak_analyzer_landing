/**
 * Approved English content is the single source of truth for all translations.
 *
 * The shared message structure references the approved R4-01 data modules
 * directly instead of duplicating strings, so a future translation catalog
 * cannot drift from the published English copy. Only English is published;
 * other locales stay gated behind `APPROVED_TRANSLATIONS`.
 */
import { dataMessages } from './catalog/data';
import { freightMessages } from './catalog/freight';
import { publicMessages } from './catalog/public';
import { workspaceMessages } from './catalog/workspace';

export const enMessages = {
  ...publicMessages,
  ...dataMessages,
  ...workspaceMessages,
  ...freightMessages,
} as const;

export type Messages = typeof enMessages;

/** Widens readonly literal leaves to `string` while keeping arrays readonly. */
export type DeepWiden<T> = T extends string
  ? string
  : T extends readonly (infer Item)[]
    ? readonly DeepWiden<Item>[]
    : T extends object
      ? { -readonly [K in keyof T]: DeepWiden<T[K]> }
      : T;

/** Translation-ready catalog type; `enMessages` stays the `as const` source of truth. */
export type Catalog = DeepWiden<Messages>;
