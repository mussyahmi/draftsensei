'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Ellipsis, Swords, UsersRound } from 'lucide-react';
import { STRINGS, type Strings } from '@/lib/i18n';
import { getLang, getServerLang, subscribeLang } from '@/lib/lang-store';
import { cn } from '@/lib/utils';

export const TABS: { href: string; label: (t: Strings) => string; Icon: typeof Swords }[] = [
  { href: '/', label: (t) => t.navDraft, Icon: Swords },
  { href: '/heroes', label: (t) => t.navHeroes, Icon: UsersRound },
  { href: '/more', label: (t) => t.navMore, Icon: Ellipsis },
];

// Draft and Heroes by their own path; every other page (More, What's new,
// Stats) is reached from More, so More stays lit there.
// The path can be missing while a page is prerendered; Draft is the default then.
export const tabIndex = (path: string | null | undefined) =>
  !path || path === '/' ? 0 : path.startsWith('/heroes') ? 1 : 2;

// A spring: overshoots a little, then settles (the same curve as MariSolat).
const SPRING = 'cubic-bezier(0.34,1.45,0.55,1)';

// Phones and tablets: a floating glass bar with the three pages, kept in the
// layout so it stays put between pages and the pill slides to the new tab.
// Always full size; it never hides on scroll.
export function BottomBar() {
  const path = usePathname();
  const lang = useSyncExternalStore(subscribeLang, getLang, getServerLang);
  const t = STRINGS[lang];
  const active = tabIndex(path);

  // The pill stretches only when the tab really changes, not on first load.
  const [last, setLast] = useState(active);
  const [stretch, setStretch] = useState({ count: 0, right: true });
  if (last !== active) {
    setLast(active);
    setStretch((s) => ({ count: s.count + 1, right: active > last }));
  }

  return (
    <nav className="glass fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 mx-auto h-16 max-w-sm rounded-full lg:hidden">
      <div className="absolute inset-0 flex p-1.5">
        {/* The selected pill: one tab wide, sliding on a spring. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-1.5 start-1.5"
          style={{
            width: `calc((100% - 0.75rem) / ${TABS.length})`,
            transform: `translateX(${active * 100}%)`,
            transition: `transform 520ms ${SPRING}`,
          }}
        >
          <span
            key={stretch.count}
            className="block size-full rounded-full bg-white/[0.08] shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]"
            style={{
              transformOrigin: stretch.right ? 'left center' : 'right center',
              animation: stretch.count > 0 ? `pill-stretch 520ms ${SPRING}` : undefined,
            }}
          />
        </span>
        {TABS.map(({ href, label, Icon }, i) => {
          const on = i === active;
          return (
            <Link
              key={href}
              href={href}
              aria-current={on ? 'page' : undefined}
              className="relative z-10 min-w-0 flex-1 rounded-full"
            >
              <span
                className={cn(
                  'flex size-full flex-col items-center justify-center gap-0.5 transition-[color,transform] duration-200 active:scale-95',
                  on ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                <Icon className="size-[22px]" strokeWidth={on ? 2.4 : 1.8} />
                <span className={cn('text-[11px] leading-none', on ? 'font-semibold' : 'font-medium')}>
                  {label(t)}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
