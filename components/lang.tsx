'use client';

import { createContext, useContext, useEffect } from 'react';
import { LANGS, STRINGS, type Lang, type Strings } from '@/lib/i18n';
import { reportLang } from '@/lib/lang-store';
import { cn } from '@/lib/utils';

const LangContext = createContext<Strings>(STRINGS.en);

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  // The bottom bar sits outside the page, so it hears the language from here.
  useEffect(() => reportLang(lang), [lang]);
  return <LangContext.Provider value={STRINGS[lang]}>{children}</LangContext.Provider>;
}

/** The words for the page's current language. */
export const useT = () => useContext(LangContext);

// EN | BM, both always visible so switching is one tap and it is clear which
// is on.
export function LangToggle({ value, onChange }: { value: Lang; onChange: (lang: Lang) => void }) {
  const t = useT();
  return (
    <div role="group" aria-label={t.language} className="flex shrink-0 rounded-full bg-secondary/60 p-0.5">
      {LANGS.map((l) => (
        <button
          key={l.key}
          type="button"
          lang={l.key}
          aria-pressed={value === l.key}
          title={l.name}
          onClick={() => onChange(l.key)}
          className={cn(
            'h-9 min-w-11 rounded-full px-3 font-display text-sm tracking-wide',
            value === l.key ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
