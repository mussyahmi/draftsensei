'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { HowToButton } from '@/components/how-to';
import { useT } from '@/components/lang';
import { Logo } from '@/components/logo';
import { AccountSheet, type AccountProps } from '@/components/account-sheet';
import { TABS, tabIndex } from '@/components/bottom-bar';
import { cn } from '@/lib/utils';

export type Page = 'draft' | 'heroes' | 'more' | 'whats-new' | 'stats';

const PAGE_PATH: Record<Page, string> = { draft: '/', heroes: '/heroes', more: '/more', 'whats-new': '/whats-new', stats: '/stats' };

type Props = AccountProps & { page: Page };

// The same bar on every page (DESIGN.md section 2): the logo on the left, the
// help button and the avatar on the right, the page links in the middle on a
// wide screen. Clear at the top, glass once the page scrolls under it. On a
// phone the page links are the bottom bar instead.
export function SiteHeader({ page, ...account }: Props) {
  const t = useT();
  const scrolled = useScrolled();
  const current = tabIndex(PAGE_PATH[page]);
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
            {TABS.map(({ href, label }, i) => (
              <Link
                key={href}
                href={href}
                aria-current={current === i ? 'page' : undefined}
                className={cn(
                  'rounded-full px-4 py-2 font-display text-sm uppercase tracking-wide',
                  current === i ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:text-foreground',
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
    </>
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
