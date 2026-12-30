'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { GameImage } from '@/components/game-image';
import { PatchMark } from '@/components/patch-mark';
import { InstantBuild, type TopBuild } from '@/components/instant-build';
import { HeroGuide } from '@/components/hero-guide';
import { BestLanes } from '@/components/best-lanes';
import { LangProvider } from '@/components/lang';
import { SiteHeader } from '@/components/site-header';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { WinRate } from '@/components/win-rate';
import type { MetaHero } from '@/lib/bans';
import { bestLanes, usualLanes } from '@/lib/best-lanes';
import { isSettling, PATCH, patchChange } from '@/lib/patch';
import { agoFrom, agoText } from '@/lib/updated';
import { LANES, newPool, RANKS, searchHeroes, type Lane, type Pool, type Rank } from '@/lib/draft';
import type { HeroDetail, HeroEdge } from '@/lib/hero-detail';
import { HERO_LANES, HERO_OTHER_LANES, HEROES, playsLane } from '@/lib/heroes';
import { signInWithGoogle, signOutOfGoogle, watchAccount, type Account } from '@/lib/cloud';
import { firebaseReady } from '@/lib/firebase';
import { STRINGS, langFor, type Lang, type Strings } from '@/lib/i18n';
import { loadDraft, loadPool, savePool, saveDraft } from '@/lib/storage';
import { RETRY_DELAYS, retryUntil } from '@/lib/retry';
import { DataTrouble, type Trouble } from '@/components/data-trouble';
import { countVisit } from '@/lib/visit';
import { chipOff, chipOn, cn, segBar, segItem, segOff, segOn, surface } from '@/lib/utils';

type SortKey = 'win' | 'ban' | 'pick';

const lanesOf = (hero: string): Lane[] => [
  ...(HERO_LANES[hero] ? [HERO_LANES[hero]] : []),
  ...(HERO_OTHER_LANES[hero] ?? []),
];

// The table's columns, shared with its loading rows so nothing moves when the
// numbers arrive.
const ROW = 'grid grid-cols-[1fr_repeat(3,3.25rem)_1rem] items-center gap-1 px-3 sm:grid-cols-[1fr_repeat(3,6rem)_1rem]';

// Grey stand-ins in the shape of what is coming, so the page does not jump.
function ListLoading({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className={surface}>
      <div className={cn(ROW, 'min-h-10')}>
        <Skeleton className="h-3 w-16" />
      </div>
      <ul>
        {Array.from({ length: 8 }, (_, i) => (
          <li key={i} className={cn(ROW, 'min-h-11 py-1.5')}>
            <span className="flex items-center gap-2">
              <Skeleton className="size-8 shrink-0 rounded-full" />
              <Skeleton className="h-3 w-24" />
            </span>
            <Skeleton className="h-3 w-10 justify-self-end" />
            <Skeleton className="h-3 w-8 justify-self-end" />
            <Skeleton className="h-3 w-8 justify-self-end" />
            <span />
          </li>
        ))}
      </ul>
    </div>
  );
}

function DetailLoading({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="grid gap-4 sm:grid-cols-3">
      {Array.from({ length: 3 }, (_, col) => (
        <div key={col} className="space-y-1.5">
          <Skeleton className="h-3 w-20" />
          <ul className="space-y-1">
            {Array.from({ length: 3 }, (_, i) => (
              <li key={i} className="flex min-h-6 items-center gap-2">
                <Skeleton className="size-6 rounded-full" />
                <Skeleton className="h-3 w-20" />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

const percent = (n: number | undefined) => (n == null ? '-' : `${(n * 100).toFixed(1)}%`);

function Edges({
  title,
  edges,
  portraits,
  bad,
}: {
  title: string;
  edges: HeroEdge[];
  portraits: Record<string, string | null>;
  // These count against the hero, so they read as a loss.
  bad?: boolean;
}) {
  if (!edges.length) return null;
  return (
    <div className="space-y-1.5">
      <h4 className="text-xs text-muted-foreground">{title}</h4>
      <ul className="space-y-1">
        {edges.map((e) => (
          <li key={e.hero} className="flex items-center gap-2 text-sm">
            {portraits[e.hero] ? (
              <GameImage src={portraits[e.hero]!} className="size-6 rounded-full" />
            ) : (
              <span className="size-6 rounded-full bg-muted" />
            )}
            <span>{e.hero}</span>
            <span className={cn('text-xs font-medium tabular-nums', bad ? 'text-red-400' : 'text-emerald-400')}>
              {bad ? '-' : '+'}
              {(e.gain * 100).toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function HeroPanel({
  hero,
  rank,
  lang,
  pool,
  portraits,
  onPool,
}: {
  hero: string;
  rank: Rank;
  lang: Lang;
  pool: Pool;
  portraits: Record<string, string | null>;
  onPool: (pool: Pool) => void;
}) {
  const t = STRINGS[lang];
  const lanes = lanesOf(hero);
  const [lane, setLane] = useState<Lane>(lanes[0] ?? 'mid');
  const [detail, setDetail] = useState<{ key: string; value: HeroDetail | null } | null>(null);
  const [build, setBuild] = useState<{ key: string; value: TopBuild | null } | null>(null);
  const detailKey = `${hero}|${rank}`;
  const buildKey = `${hero}|${lane}|${rank}`;

  useEffect(() => {
    let current = true;
    fetch(`/api/hero?${new URLSearchParams({ hero, rank })}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((value: HeroDetail | null) => {
        if (current) setDetail({ key: detailKey, value });
      })
      .catch(() => {
        if (current) setDetail({ key: detailKey, value: null });
      });
    return () => {
      current = false;
    };
  }, [hero, rank, detailKey]);

  useEffect(() => {
    let current = true;
    fetch(`/api/builds?${new URLSearchParams({ hero, lane, rank })}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((value: TopBuild | null) => {
        if (current) setBuild({ key: buildKey, value });
      })
      .catch(() => {
        if (current) setBuild({ key: buildKey, value: null });
      });
    return () => {
      current = false;
    };
  }, [hero, lane, rank, buildKey]);

  const info = detail?.key === detailKey ? detail : null;
  const shownBuild = build?.key === buildKey ? build : null;
  const listed = (pool[lane] ?? []).includes(hero);
  const change = patchChange(hero);

  return (
    <div className="space-y-4 p-3">
      <div className="flex flex-wrap items-center gap-1.5">
        {lanes.length === 1 && <span className="text-sm text-muted-foreground">{t.heroPlays(lane.toUpperCase())}</span>}
        {lanes.length > 1 &&
          lanes.map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={lane === l}
              onClick={() => setLane(l)}
              className={cn(
                'min-h-9 rounded-full px-3 font-display text-xs uppercase tracking-wide',
                lane === l ? chipOn : chipOff,
              )}
            >
              {l}
            </button>
          ))}
        <button
          type="button"
          aria-pressed={listed}
          onClick={() =>
            onPool({
              ...pool,
              [lane]: listed ? pool[lane].filter((h) => h !== hero) : [...(pool[lane] ?? []), hero],
            })
          }
          className="ms-auto min-h-9 rounded-full border border-border px-4 text-sm hover:bg-secondary"
        >
          {listed ? t.removeFromMine(lane.toUpperCase()) : t.addToMine(lane.toUpperCase())}
        </button>
      </div>

      {change && (
        <p className="flex items-center gap-1.5 text-sm">
          <PatchMark hero={hero} />
          <span>
            {change.change === 'buff' ? t.patchBuff : change.change === 'nerf' ? t.patchNerf : t.patchAdjust}
            {change.note && <span className="text-muted-foreground">: {change.note}</span>}
          </span>
        </p>
      )}
      {!info && <DetailLoading label={t.heroLoading} />}
      {info && !info.value && <p className="text-sm text-muted-foreground">{t.heroNoData}</p>}
      {info?.value && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Edges title={t.heroBeatenBy} edges={info.value.beatenBy} portraits={portraits} bad />
          <Edges title={t.heroBeats} edges={info.value.beats} portraits={portraits} />
          <Edges title={t.heroPartners} edges={info.value.partners} portraits={portraits} />
        </div>
      )}

      {shownBuild?.value && <InstantBuild top={shownBuild.value} wide />}
      <HeroGuide hero={hero} flat />
    </div>
  );
}

// Every hero's numbers at my rank, for choosing what to learn between games.
// It shares the rank, language and My heroes the draft page keeps.
export function HeroesPage() {
  const [lang, setLang] = useState<Lang>('en');
  const [rank, setRank] = useState<Rank>('all');
  const [pool, setPool] = useState<Pool>(newPool);
  const [ready, setReady] = useState(false);
  // With when the server fetched them, and when they arrived here, for how fresh they are.
  const [meta, setMeta] = useState<{ rank: Rank; heroes: MetaHero[]; at: number | null; seen: number } | null>(null);
  // For the rank asked about: the data source still busy, or given up on.
  const [trouble, setTrouble] = useState<{ rank: Rank; trouble: Trouble } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [portraits, setPortraits] = useState<Record<string, string | null>>({});
  const [lane, setLane] = useState<Lane | 'all'>('all');
  const [sort, setSort] = useState<{ key: SortKey; down: boolean }>({ key: 'win', down: true });
  const [query, setQuery] = useState('');
  const [patchOnly, setPatchOnly] = useState(false);
  // Depends on today, so it is worked out in the browser, not at build time.
  const [settling, setSettling] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [accountProblem, setAccountProblem] = useState<((t: Strings) => string) | null>(null);
  const t = STRINGS[lang];

  useEffect(() => watchAccount(setAccount), []);

  // Storage does not exist during the server render, as on the draft page.
  useEffect(() => {
    const saved = loadDraft();
    /* eslint-disable react-hooks/set-state-in-effect */
    setLang(saved.updatedAt ? saved.draft.lang : langFor(navigator.language));
    setRank(saved.draft.rank);
    setPool(loadPool());
    setSettling(isSettling(new Date()));
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    countVisit('heroes');
    fetch('/api/portraits')
      .then((r) => (r.ok ? r.json() : {}))
      .then(setPortraits)
      .catch(() => {
        /* names show without portraits */
      });
  }, []);

  useEffect(() => {
    if (!ready) return;
    type Answer = { heroes: MetaHero[]; at: number | null } | null;
    let got = false;
    return retryUntil<Answer>(
      () =>
        fetch(`/api/bans?rank=${rank}`).then(async (r) =>
          r.ok ? { heroes: await r.json(), at: Number(r.headers.get('x-data-at')) || null } : null,
        ),
      null,
      (answer) => answer !== null && answer.heroes.length > 0,
      (answer) => {
        // Busy: keep the loading rows up and say so.
        if (answer === null) return setTrouble({ rank, trouble: 'busy' });
        got = true;
        setTrouble(null);
        setMeta({ rank, ...answer, seen: Date.now() });
      },
      RETRY_DELAYS,
      () => !got && setTrouble({ rank, trouble: 'failed' }),
    );
  }, [ready, rank, attempt]);

  // Stamped as an edit, so an older copy in the account does not replace it.
  const saveSettings = (change: { lang?: Lang; rank?: Rank }) => {
    const saved = loadDraft();
    saveDraft({ draft: { ...saved.draft, ...change }, updatedAt: Date.now() });
  };
  const changePool = (next: Pool) => {
    setPool(next);
    savePool(next);
    saveSettings({});
  };

  const heroes = meta?.rank === rank ? meta.heroes : null;
  const shownTrouble = trouble?.rank === rank ? trouble.trouble : null;
  const fresh = meta?.rank === rank && meta.at ? { at: meta.at, seen: meta.seen } : null;
  const freshness = [
    PATCH.version && t.dataPatch(PATCH.version),
    fresh && t.dataUpdated(agoText(agoFrom(fresh.at, fresh.seen), lang, t.justNow)),
  ]
    .filter(Boolean)
    .join(' · ');
  const lanes = heroes ? bestLanes(heroes, usualLanes()) : [];
  const mine = heroes ? bestLanes(heroes, pool) : [];
  const found = query.trim() ? new Set(searchHeroes(query, HEROES)) : null;
  const shown = (heroes ?? [])
    .filter(
      (m) =>
        (lane === 'all' || playsLane(m.hero, lane)) &&
        (!found || found.has(m.hero)) &&
        (!patchOnly || patchChange(m.hero)),
    )
    .sort((a, b) => {
      const gap = (b[sort.key] ?? -1) - (a[sort.key] ?? -1);
      return sort.down ? gap : 0 - gap;
    });

  const patchCount = Object.keys(PATCH.heroes).length;

  const columns: { key: SortKey; label: string }[] = [
    { key: 'win', label: t.heroWin },
    { key: 'ban', label: t.heroBan },
    { key: 'pick', label: t.heroPick },
  ];

  return (
    <LangProvider lang={lang}>
      <SiteHeader
        page="heroes"
        lang={lang}
        onLang={(next) => {
          setLang(next);
          saveSettings({ lang: next });
        }}
        account={account}
        busy={false}
        problem={accountProblem?.(t) ?? null}
        onSignIn={() => signInWithGoogle().catch(() => setAccountProblem(() => (w: Strings) => w.signInFailed))}
        onSignOut={() => signOutOfGoogle().catch(() => setAccountProblem(() => (w: Strings) => w.signOutFailed))}
        canSignIn={firebaseReady}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-4">
        {/* A list of names and three numbers needs no more width than this;
            wider just puts a gap between a name and its numbers. */}
        <div className="max-w-3xl space-y-4">
        <div>
          <h1 className="font-display text-2xl uppercase tracking-wide">{t.heroesTitle}</h1>
          <p className="text-sm text-muted-foreground">{t.heroesHint}</p>
          {/* The hint above already says it is this week's games. */}
          {freshness && <p className="mt-1 text-xs text-muted-foreground">{freshness}</p>}
          {settling && <p className="mt-1 text-sm text-primary">{t.patchSettling(PATCH.version)}</p>}
          {/* Up top, where it is seen at once, not below the filters. */}
          <div className="mt-2 empty:hidden">
            <DataTrouble
              trouble={heroes ? null : shownTrouble}
              onRetry={() => {
                setTrouble({ rank, trouble: 'busy' });
                setAttempt((n) => n + 1);
              }}
            />
          </div>
        </div>

        <BestLanes loading={!heroes && shownTrouble !== 'failed'} lanes={lanes} mine={mine} selected={lane} portraits={portraits} onLane={setLane} />

        <div className="grid gap-2 sm:grid-cols-2">
          <Input
            value={query}
            autoComplete="off"
            spellCheck={false}
            placeholder={t.typeHero}
            aria-label={t.typeHero.replace(/…$/, '')}
            onValueChange={setQuery}
            className="h-10 bg-background/60 font-medium"
          />
          <label className="relative block">
            <span className="sr-only">{t.myRank}</span>
            <select
              value={rank}
              onChange={(e) => {
                const next = e.target.value as Rank;
                setRank(next);
                saveSettings({ rank: next });
              }}
              className="h-10 w-full appearance-none rounded-full border border-input bg-background/60 ps-4 pe-9 text-base sm:text-sm"
            >
              {RANKS.map((r) => (
                <option key={r.key} value={r.key}>
                  {r.key === 'all' ? t.allRanks : r.key === 'glory' ? t.gloryUp : r.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          </label>
        </div>

        {/* The lane filter and the patch filter narrow the same list, so they
            share a row. */}
        <div className="flex flex-wrap items-center gap-2">
          <div className={segBar}>
            {(['all', ...LANES.map((l) => l.key)] as const).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={lane === key}
                onClick={() => setLane(key)}
                className={cn(segItem, lane === key ? segOn : segOff)}
              >
                {key === 'all' ? t.allLanes : key}
              </button>
            ))}
          </div>
          {patchCount > 0 && (
            <button
              type="button"
              aria-pressed={patchOnly}
              onClick={() => setPatchOnly((on) => !on)}
              className={cn('min-h-10 rounded-full px-4 text-xs', patchOnly ? chipOn : chipOff)}
            >
              {t.patchOnly(patchCount)}
            </button>
          )}
        </div>

        {!heroes && shownTrouble !== 'failed' && <ListLoading label={t.heroLoading} />}
        {heroes && !heroes.length && <p className="text-sm text-muted-foreground">{t.heroNoData}</p>}
        {heroes && heroes.length > 0 && (
          // overflow-clip keeps the hover and open-row backgrounds inside the
          // round corners; unlike overflow-hidden it leaves the titles sticky.
          <div className={cn(surface, 'overflow-clip')}>
            {/* The titles stay in view down all 134 rows, just under the site
                header, which is sticky at the top too and would cover them. */}
            <div className={cn(ROW, 'sticky top-(--header-h) z-10 rounded-t-lg bg-card')}>
              <span className="text-xs text-muted-foreground">
                {t.heroCount(shown.length)}
              </span>
              {columns.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  aria-pressed={sort.key === c.key}
                  onClick={() =>
                    setSort((s) => (s.key === c.key ? { ...s, down: !s.down } : { key: c.key, down: true }))
                  }
                  className={cn(
                    'inline-flex min-h-10 items-center justify-end gap-0.5 text-xs',
                    sort.key === c.key ? 'font-medium text-primary' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {c.label}
                  {sort.key === c.key &&
                    (sort.down ? <ChevronDown className="size-3" /> : <ChevronUp className="size-3" />)}
                </button>
              ))}
              <span />
            </div>
            <ul>
              {shown.map((m) => (
                <li key={m.hero} className={cn(open === m.hero && 'bg-secondary/40')}>
                  <button
                    type="button"
                    aria-expanded={open === m.hero}
                    onClick={() => setOpen((o) => (o === m.hero ? null : m.hero))}
                    className={cn(ROW, 'min-h-11 w-full py-1.5 text-start hover:bg-secondary')}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      {portraits[m.hero] ? (
                        <GameImage src={portraits[m.hero]!} className="size-8 shrink-0 rounded-full" />
                      ) : (
                        <span className="size-8 shrink-0 rounded-full bg-muted" />
                      )}
                      {/* Two lines rather than "Popol and K..." on a phone. */}
                      <span className="line-clamp-2 text-sm leading-tight">{m.hero}</span>
                      <PatchMark hero={m.hero} />
                    </span>
                    {/* A screen reader gets each number with its column's name. */}
                    <span className="flex justify-end">
                      <span className="sr-only">{t.heroWin} </span>
                      <WinRate win={m.win} />
                    </span>
                    <span className="text-end text-xs tabular-nums text-muted-foreground">
                      <span className="sr-only">{t.heroBan} </span>
                      {percent(m.ban)}
                    </span>
                    <span className="text-end text-xs tabular-nums text-muted-foreground">
                      <span className="sr-only">{t.heroPick} </span>
                      {percent(m.pick)}
                    </span>
                    <ChevronDown
                      className={cn('size-4 justify-self-end text-muted-foreground transition-transform', open === m.hero && 'rotate-180')}
                    />
                  </button>
                  {open === m.hero && (
                    <HeroPanel
                      key={m.hero}
                      hero={m.hero}
                      rank={rank}
                      lang={lang}
                      pool={pool}
                      portraits={portraits}
                      onPool={changePool}
                    />
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
        </div>
      </main>

    </LangProvider>
  );
}
