'use client';

import { Suspense, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { LangProvider } from '@/components/lang';
import { SiteHeader } from '@/components/site-header';
import { useShell } from '@/components/use-shell';
import type { Release } from '@/lib/changelog';
import { STRINGS, type Lang, type Strings } from '@/lib/i18n';
import { cn, surface } from '@/lib/utils';

// Five releases a page, as in KiraPoket and MariSolat, so the latest is never
// buried. Change one, change all three.
const PER_PAGE = 5;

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
        {/* Only the list reads the URL, so only it waits for the browser: the
            header and title arrive in the first HTML, and so does page 1, the
            page nearly everyone opens. */}
        <Suspense fallback={<Releases releases={releases} page={1} lang={lang} t={t} />}>
          <PagedReleases releases={releases} lang={lang} t={t} />
        </Suspense>
      </main>
    </LangProvider>
  );
}

type ListProps = { releases: Release[]; lang: Lang; t: Strings };

function PagedReleases({ releases, lang, t }: ListProps) {
  const params = useSearchParams();
  const pages = Math.max(1, Math.ceil(releases.length / PER_PAGE));
  const raw = Number(params.get('page') ?? '1');
  const page = Number.isInteger(raw) ? Math.min(Math.max(raw, 1), pages) : 1;

  // A new page starts at the top, not wherever the last one was scrolled to.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [page]);

  // replaceState, not router.push, as in the sibling apps: the page is built
  // once for every query string, so Next would treat ?page=2 as the page
  // already showing. Replace rather than push: paging is not navigation, so
  // Back leaves What's new instead of stepping back through each page. The
  // page stays in the URL for a refresh or a shared link.
  const go = (p: number) => window.history.replaceState(null, '', p === 1 ? '/whats-new' : `/whats-new?page=${p}`);
  return <Releases releases={releases} page={page} lang={lang} t={t} go={go} />;
}

function Releases({ releases, page, lang, t, go }: ListProps & { page: number; go?: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(releases.length / PER_PAGE));
  const shown = releases.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  return (
    <>
      <ol className="mt-6 space-y-8 border-s-2 border-border ps-5">
        {shown.map((r) => (
          <li key={r.version} className="relative">
            <span
              aria-hidden="true"
              className={cn(
                'absolute -start-[27px] top-1.5 size-3 rounded-full ring-4 ring-background',
                r === releases[0] ? 'bg-primary' : 'bg-muted-foreground/40',
              )}
            />
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg tracking-wide">v{r.version}</h2>
              {r === releases[0] && (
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
                        {/* Grey for New too: gold dots mean the AI's doing (DESIGN.md). */}
                        <span aria-hidden="true" className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-muted-foreground/60" />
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

      {pages > 1 && (
        <nav aria-label={t.whatsNewPages} className="mt-8 flex items-center justify-between gap-2 border-t border-border pt-4">
          <button
            type="button"
            onClick={() => go?.(page - 1)}
            disabled={page === 1}
            className="inline-flex h-11 items-center gap-1 rounded-full px-4 text-sm font-medium transition-colors hover:bg-secondary disabled:pointer-events-none disabled:opacity-30"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            {t.newer}
          </button>
          <span className="text-sm tabular-nums text-muted-foreground">{t.pageOf(page, pages)}</span>
          <button
            type="button"
            onClick={() => go?.(page + 1)}
            disabled={page === pages}
            className="inline-flex h-11 items-center gap-1 rounded-full px-4 text-sm font-medium transition-colors hover:bg-secondary disabled:pointer-events-none disabled:opacity-30"
          >
            {t.older}
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </nav>
      )}
    </>
  );
}
