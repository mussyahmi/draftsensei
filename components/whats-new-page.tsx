'use client';

import { LangProvider } from '@/components/lang';
import { SiteHeader } from '@/components/site-header';
import { useShell } from '@/components/use-shell';
import type { Release } from '@/lib/changelog';
import { STRINGS } from '@/lib/i18n';
import { cn, surface } from '@/lib/utils';

// Every release, newest first, on a timeline (the sibling apps' layout).
// Its question: what changed since I last came?
export function WhatsNewPage({ releases }: { releases: Release[] }) {
  const { lang, shell } = useShell();
  const t = STRINGS[lang];
  return (
    <LangProvider lang={lang}>
      <SiteHeader page="whats-new" {...shell(t)} />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-4">
        <h1 className="font-display text-2xl uppercase tracking-wide">{t.whatsNew}</h1>
        <p className="text-sm text-muted-foreground">
          {t.whatsNewHint} {t.changelogNote}
        </p>
        <ol className="mt-6 space-y-8 border-s-2 border-border ps-5">
          {releases.map((r, i) => (
            <li key={r.version} className="relative">
              <span
                aria-hidden="true"
                className={cn(
                  'absolute -start-[27px] top-1.5 size-3 rounded-full ring-4 ring-background',
                  i === 0 ? 'bg-primary' : 'bg-muted-foreground/40',
                )}
              />
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg tracking-wide">v{r.version}</h2>
                {i === 0 && (
                  <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    {t.latest}
                  </span>
                )}
                <time dateTime={r.date} className="text-sm text-muted-foreground">
                  {new Date(`${r.date}T00:00:00Z`).toLocaleDateString(lang, {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    timeZone: 'UTC',
                  })}
                </time>
              </div>
              <div className={cn(surface, 'mt-3 space-y-4 p-5')}>
                {r.sections.map((s) => (
                  <section key={s.heading}>
                    <h3 className="font-display text-xs uppercase tracking-widest text-muted-foreground">
                      {s.heading}
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-sm">
                      {s.items.map((item) => (
                        <li key={item} className="flex gap-2.5">
                          <span
                            aria-hidden="true"
                            className={cn(
                              'mt-[0.45rem] size-1.5 shrink-0 rounded-full',
                              s.heading === 'Added' ? 'bg-primary' : 'bg-muted-foreground/60',
                            )}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </main>
    </LangProvider>
  );
}
