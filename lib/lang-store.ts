'use client';

import { langFor, type Lang } from '@/lib/i18n';
import { loadDraft } from '@/lib/storage';

// The page's language, for the parts of the shell that live outside any page
// (the bottom bar, kept in the layout so it slides instead of reloading).
// Each page's LangProvider reports its language here.
let current: Lang | null = null;
const listeners = new Set<() => void>();

const first = (): Lang => {
  const saved = loadDraft();
  return saved.updatedAt ? saved.draft.lang : langFor(navigator.language);
};

export const getLang = (): Lang => (current ??= first());
export const getServerLang = (): Lang => 'en';

export function reportLang(lang: Lang) {
  if (current === lang) return;
  current = lang;
  listeners.forEach((l) => l());
}

export function subscribeLang(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
