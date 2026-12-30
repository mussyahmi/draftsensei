'use client';

import { useState } from 'react';
import { CircleHelp } from 'lucide-react';
import { HowToDialog } from '@/components/how-to';
import { LangProvider, LangToggle } from '@/components/lang';
import { LogoMark } from '@/components/logo';
import { MenuGroup, MenuRow, SupportRows } from '@/components/menu-rows';
import { SiteHeader } from '@/components/site-header';
import { useShell } from '@/components/use-shell';
import { STRINGS } from '@/lib/i18n';
import { cn, surface } from '@/lib/utils';

// Everything that is not the draft or the heroes, in one place.
// Its question: where is everything else?
export function MorePage() {
  const { lang, shell } = useShell();
  const t = STRINGS[lang];
  const [howTo, setHowTo] = useState(false);
  const props = shell(t);
  return (
    <LangProvider lang={lang}>
      <SiteHeader page="more" {...props} />
      <main className="mx-auto w-full max-w-xl flex-1 space-y-6 px-4 py-4">
        <h1 className="font-display text-2xl uppercase tracking-wide">{t.moreTitle}</h1>

        <MenuGroup>
          <SupportRows />
          <li>
            <MenuRow
              icon={<CircleHelp />}
              tint="bg-muted text-foreground"
              label={t.howToShow}
              onClick={() => setHowTo(true)}
            />
          </li>
        </MenuGroup>

        <div className={cn(surface, 'flex items-center justify-between gap-3 p-4')}>
          <span className="font-semibold">{t.language}</span>
          <LangToggle value={lang} onChange={props.onLang} />
        </div>

        <section className={cn(surface, 'space-y-3 p-5')}>
          <div className="flex items-center gap-3">
            <LogoMark size={40} />
            <div>
              <h2 className="font-display text-lg uppercase tracking-wide">{t.about}</h2>
              <p className="text-xs text-muted-foreground">DraftSensei v{process.env.NEXT_PUBLIC_APP_VERSION}</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">{t.aboutBody}</p>
        </section>
      </main>
      <HowToDialog open={howTo} onOpenChange={setHowTo} />
    </LangProvider>
  );
}
