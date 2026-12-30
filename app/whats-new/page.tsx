import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { WhatsNewPage } from '@/components/whats-new-page';
import { parseChangelog } from '@/lib/changelog';

export const metadata: Metadata = { title: "What's new | DraftSensei" };

export default function Page() {
  // Read at build time, so the deployed page carries its own changelog.
  const releases = parseChangelog(readFileSync(join(process.cwd(), 'CHANGELOG.md'), 'utf8'));
  // The page number is read from the URL, which needs a Suspense boundary.
  return (
    <Suspense>
      <WhatsNewPage releases={releases} />
    </Suspense>
  );
}
