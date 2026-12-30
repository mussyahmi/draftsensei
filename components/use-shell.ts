'use client';

import { useEffect, useState } from 'react';
import { signInWithGoogle, signOutOfGoogle, watchAccount, type Account } from '@/lib/cloud';
import { firebaseReady } from '@/lib/firebase';
import { langFor, type Lang, type Strings } from '@/lib/i18n';
import { loadDraft, saveDraft } from '@/lib/storage';

// The language and account a page without a board of its own needs for the
// top bar: the same saved language as the draft, and the same Google account.
export function useShell() {
  const [lang, setLang] = useState<Lang>('en');
  const [account, setAccount] = useState<Account | null>(null);
  const [problem, setProblem] = useState<((t: Strings) => string) | null>(null);

  useEffect(() => watchAccount(setAccount), []);
  // Storage does not exist during the server render.
  useEffect(() => {
    const saved = loadDraft();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLang(saved.updatedAt ? saved.draft.lang : langFor(navigator.language));
  }, []);

  return {
    lang,
    shell: (t: Strings) => ({
      lang,
      // Stamped as an edit, so an older copy in the account does not replace it.
      onLang: (next: Lang) => {
        setLang(next);
        const saved = loadDraft();
        saveDraft({ draft: { ...saved.draft, lang: next }, updatedAt: Date.now() });
      },
      account,
      busy: false,
      problem: problem?.(t) ?? null,
      onSignIn: () => signInWithGoogle().catch(() => setProblem(() => (w: Strings) => w.signInFailed)),
      onSignOut: () => signOutOfGoogle().catch(() => setProblem(() => (w: Strings) => w.signOutFailed)),
      canSignIn: firebaseReady,
    }),
  };
}
