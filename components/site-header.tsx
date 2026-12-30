'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Ellipsis, Swords, UsersRound } from 'lucide-react';
import { HowToButton } from '@/components/how-to';
import { useT } from '@/components/lang';
import { Logo } from '@/components/logo';
import { AccountSheet, type AccountProps } from '@/components/account-sheet';
import type { Strings } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export type Page = 'draft' | 'heroes' | 'more' | 'whats-new';

const TABS: { page: Page; href: string; label: (t: Strings) => string; Icon: typeof Swords }[] = [
  { page: 'draft', href: '/', label: (t) => t.navDraft, Icon: Swords },
  { page: 'heroes', href: '/heroes', label: (t) => t.navHeroes, Icon: UsersRound },
  { page: 'more', href: '/more', label: (t) => t.navMore, Icon: Ellipsis },
];

// What's new is reached from More, so More stays lit there.
const tabOf = (page: Page): Page => (page === 'whats-new' ? 'more' : page);

type Props = AccountProps & { page: Page };

// The same bar on every page (DESIGN.md section 2): the logo on the left, the
// help button and the avatar on the right, the page links in the middle on a
// wide screen. Clear at the top, glass once the page scrolls under it. On a
// phone the page links are the bottom bar instead.
export function SiteHeader({ page, ...account }: Props) {
  const t = useT();
  const scrolled = useScrolled();
  const current = tabOf(page);
  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 border-b transition-[background-color,border-color] duration-200',
          scrolled ? 'glass border-x-0 border-t-0 shadow-none' : 'border-transparent bg-transparent',
        )}
      >
        <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-4 py-2">
          <Link href="/" aria-label="DraftSensei" className="-my-1 shrink-0 py-1">
            <Logo />
          </Link>
          <nav className="mx-auto hidden items-center gap-1 lg:flex">
            {TABS.map(({ page: p, href, label }) => (
              <Link
                key={p}
                href={href}
                aria-current={current === p ? 'page' : undefined}
                className={cn(
                  'rounded-full px-4 py-2 font-display text-sm uppercase tracking-wide',
                  current === p ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {label(t)}
              </Link>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-1 lg:ms-0">
            <HowToButton />
            <AccountSheet {...account} />
          </div>
        </div>
      </header>
      <BottomBar current={current} />
    </>
  );
}

// Phones and tablets: a floating glass bar with the three pages. Always full
// size; it never hides on scroll.
function BottomBar({ current }: { current: Page }) {
  const t = useT();
  return (
    <nav
      className="glass fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 mx-auto flex h-16 max-w-sm items-stretch rounded-full p-1.5 lg:hidden"
    >
      {TABS.map(({ page, href, label, Icon }) => {
        const on = current === page;
        return (
          <Link
            key={page}
            href={href}
            aria-current={on ? 'page' : undefined}
            className={cn(
              'flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full active:scale-95',
              on ? 'bg-white/[0.08] text-primary' : 'text-muted-foreground',
            )}
          >
            <Icon className="size-[22px]" strokeWidth={on ? 2.4 : 1.8} />
            <span className={cn('text-[11px] leading-none', on ? 'font-semibold' : 'font-medium')}>{label(t)}</span>
          </Link>
        );
      })}
    </nav>
  );
}

// True once the page has scrolled under the top bar.
function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const check = () => setScrolled(window.scrollY > 4);
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);
  return scrolled;
}
