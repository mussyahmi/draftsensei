import { NextResponse } from 'next/server';
import { loadInfo } from '@/lib/arena';
import { infoFor } from '@/lib/game-info';

// A build names six items, a spell and three talents; past a dozen is not the app.
const MAX_NAMES = 12;

// What each named item, spell or talent does, for tapping it on a build.
export async function GET(request: Request) {
  const names = [...new Set(new URL(request.url).searchParams.getAll('n').map((n) => n.trim()))]
    .filter(Boolean)
    .slice(0, MAX_NAMES);
  if (!names.length) return NextResponse.json({ error: 'No names.' }, { status: 400 });
  const info = await loadInfo().catch(() => null);
  if (!info) return NextResponse.json(null, { headers: { 'cache-control': 'no-store' } });
  return NextResponse.json(Object.fromEntries(names.map((n) => [n, infoFor(info, n)])), {
    headers: { 'cache-control': 'public, max-age=86400' },
  });
}
