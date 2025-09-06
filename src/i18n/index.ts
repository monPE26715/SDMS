// src/i18n/index.ts  (FULL REPLACEMENT)

import { writable, derived } from 'svelte/store';
import en from './en.json';
import th from './th.json';

export type Lang = 'en' | 'th';

// current language
export const lang = writable<Lang>('en');

// pick the dictionary by language
const dictionaries = { en, th } as const;
const dict = derived(lang, ($lang) => dictionaries[$lang]);

// safely resolve "a.b.c" keys
function getPath(obj: any, path: string) {
  return path.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), obj);
}

// simple {name} interpolation
function fmt(s: string, params?: Record<string, any>) {
  if (!params) return s;
  return s.replace(/\{(\w+)\}/g, (_, k) => (k in params ? String(params[k]) : `{${k}}`));
}

/**
 * Reactive translator:
 * In Svelte markup, use: {$t('nav.home')} or {$t('event.count', { n: 3 })}
 */
export const t = derived(dict, ($dict) => {
  return (key: string, params?: Record<string, any>) => {
    const raw = getPath($dict, key);
    if (typeof raw !== 'string') return key; // fallback shows the key
    return fmt(raw, params);
  };
});

// programmatic language switch
export function setLanguage(next: Lang) {
  lang.set(next);
}
