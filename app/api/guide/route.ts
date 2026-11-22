import { NextResponse } from 'next/server';
import { loadGuide } from '@/lib/arena';
import { HEROES } from '@/lib/heroes';

// How to play one hero: skill order and combos, from the game's own guide.
export async function GET(request: Request) {
  const hero = new URL(request.url).searchParams.get('hero') ?? '';
  if (!HEROES.includes(hero)) return NextResponse.json({ error: 'No such hero.' }, { status: 400 });
  const guide = await loadGuide(hero).catch(() => null);
  const empty = !guide || (!guide.order.length && !guide.combos.length);
  return NextResponse.json(empty ? null : guide, {
    headers: { 'cache-control': empty ? 'no-store' : 'public, max-age=86400' },
  });
}
