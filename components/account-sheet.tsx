'use client';

import { useEffect, useState } from 'react';
import { ChartColumn, Loader2, LogIn, UserRound } from 'lucide-react';
import { idToken, type Account } from '@/lib/cloud';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { LangToggle, useT } from '@/components/lang';
import { MenuGroup, MenuRow, SupportRows } from '@/components/menu-rows';
import type { Lang } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export type AccountProps = {
  account: Account | null;
  busy: boolean;
  problem: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  lang: Lang;
  onLang: (lang: Lang) => void;
  // False when sign-in isn't set up here (no Firebase config).
  canSignIn?: boolean;
};

// The avatar at the top right. It opens one sheet with everything about you
// and the app: who is signed in, language, What's new, feedback, the coffee,
// and Sign out last (DESIGN.md section 2). Signing out sits behind the sheet,
// so a stray tap mid-draft never drops you out of your account.
export function AccountSheet({
  account,
  busy,
  problem,
  onSignIn,
  onSignOut,
  lang,
  onLang,
  canSignIn = true,
}: AccountProps) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const owner = useOwner(account?.uid);
  const initial = (account?.name ?? account?.email)?.trim().charAt(0).toUpperCase() || undefined;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        // The red dot is only seen; the problem itself is said in the name.
        aria-label={problem ? `${t.account}: ${problem}` : t.account}
        title={account?.email ?? t.account}
        className="grid size-11 shrink-0 place-items-center rounded-full sm:size-9"
      >
        <span className="relative">
          {busy ? (
            <span className="grid size-9 place-items-center rounded-full bg-secondary sm:size-8">
              <Loader2 className="size-4 animate-spin" />
            </span>
          ) : account ? (
            <Avatar photo={account.photo} initial={initial} className="size-9 text-base sm:size-8" />
          ) : (
            <span className="grid size-9 place-items-center rounded-full bg-secondary text-muted-foreground sm:size-8">
              <UserRound className="size-4" />
            </span>
          )}
          {problem && (
            <span className="absolute -end-0.5 -top-0.5 size-2.5 rounded-full bg-destructive ring-2 ring-background" />
          )}
        </span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent sheet className="gap-5 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{t.account}</DialogTitle>
            <DialogDescription className="sr-only">{t.signInWhy}</DialogDescription>
          </DialogHeader>

          {account ? (
            // Who is signed in, as MariSolat shows it: Google photo, name, email.
            <div className="space-y-2 rounded-card bg-muted/50 p-3">
              <div className="flex items-center gap-3">
                <Avatar photo={account.photo} initial={initial} className="size-11 text-lg" />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{account.name ?? account.email ?? t.signedIn}</span>
                  {account.name && account.email && (
                    <span className="block truncate text-sm text-muted-foreground">{account.email}</span>
                  )}
                </span>
              </div>
              <p className={cn('text-sm', problem ? 'text-destructive' : 'text-muted-foreground')}>
                {problem ?? t.savedToAccount}
              </p>
            </div>
          ) : (
            canSignIn && (
              <MenuGroup>
                <li>
                  <MenuRow
                    icon={<LogIn />}
                    tint="bg-primary/15 text-primary"
                    label={t.signInGoogle}
                    hint={t.signInWhy}
                    onClick={() => {
                      setOpen(false);
                      onSignIn();
                    }}
                  />
                </li>
              </MenuGroup>
            )
          )}

          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold">{t.language}</span>
            <LangToggle value={lang} onChange={onLang} />
          </div>

          <MenuGroup>
            <SupportRows onNavigate={() => setOpen(false)} />
            {owner && account && owner === account.uid && (
              <li>
                <MenuRow
                  icon={<ChartColumn />}
                  tint="bg-muted text-foreground"
                  label={t.stats}
                  href="/stats"
                  onClick={() => setOpen(false)}
                />
              </li>
            )}
          </MenuGroup>

          {account && (
            <Button
              variant="outline"
              className="h-11 w-full rounded-full text-base"
              onClick={() => {
                setOpen(false);
                onSignOut();
              }}
            >
              {t.signOut}
            </Button>
          )}

          <p className="text-center text-xs text-muted-foreground">
            DraftSensei v{process.env.NEXT_PUBLIC_APP_VERSION}
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}

// Only the owner's sheet offers Stats; the server says who that is.
function useOwner(uid: string | undefined) {
  const [owner, setOwner] = useState<string | null>(null);
  useEffect(() => {
    if (!uid) return;
    let current = true;
    idToken()
      .then((token) => (token ? fetch('/api/owner', { headers: { authorization: `Bearer ${token}` } }) : null))
      .then((r) => r?.json())
      .then((answer: { owner?: boolean } | undefined) => {
        if (current && answer?.owner) setOwner(uid);
      })
      .catch(() => {
        /* no Stats in the sheet */
      });
    return () => {
      current = false;
    };
  }, [uid]);
  return owner;
}

// The Google photo over the first letter, so a slow or failed photo still
// shows the letter (as on iOS and Android, and in MariSolat).
function Avatar({ photo, initial, className }: { photo: string | null; initial?: string; className?: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  const [loaded, setLoaded] = useState<string | null>(null);
  const show = !!photo && failed !== photo;
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-primary font-display font-semibold text-primary-foreground',
        className,
      )}
    >
      {initial ?? <UserRound className="size-1/2" />}
      {show && (
        // eslint-disable-next-line @next/next/no-img-element -- a small Google photo; next/image would proxy it for nothing
        <img
          src={photo}
          alt=""
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(photo)}
          onError={() => setFailed(photo)}
          className={cn('absolute inset-0 size-full object-cover transition-opacity', loaded === photo ? 'opacity-100' : 'opacity-0')}
        />
      )}
    </span>
  );
}
