import { test, expect, vi, afterEach } from 'vitest';
import { POST } from '../app/api/picks/route';
import { forgetArena } from '../lib/arena';
import { pickReason } from '../lib/matchups';

afterEach(() => {
  vi.unstubAllGlobals();
  forgetArena();
});

// Sun (27) is the enemy, Tigreal (60) is on my team, three roamers compete.
const stats = (url: string) => {
  const hero = (hero_id: number, name: string) => ({ data: { hero_id, hero: { data: { name } } } });
  const table = (rows: [number, number][]) => ({
    data: { records: [{ data: { sub_hero: rows.map(([heroid, increase_win_rate]) => ({ heroid, increase_win_rate })) } }] },
  });
  if (url.includes('/heroes?size')) {
    return { data: { records: [hero(27, 'Sun'), hero(60, 'Tigreal'), hero(1, 'Franco'), hero(2, 'Akai'), hero(3, 'Diggie')] } };
  }
  // The API's sign: how Sun does against each, so a good counter is negative.
  if (url.includes('/27/counters')) return table([[1, -0.01], [2, 0.02], [3, -0.031]]);
  if (url.includes('/60/teammates')) return table([[1, 0.005], [2, 0.04]]);
  return null;
};

const post = (body: unknown) =>
  POST(new Request('http://x/api/picks', { method: 'POST', body: JSON.stringify(body) }));

test('the best three for my lane come back from match data alone', async () => {
  vi.stubGlobal('fetch', async (url: string) => new Response(JSON.stringify(stats(url))));
  const res = await post({ picks: { lane: 'roam', enemy: ['Sun'], team: ['Tigreal'], pool: [] } });
  const ranked = await res.json();
  expect(ranked.map((r: { hero: string }) => r.hero)).toEqual(['Diggie', 'Akai', 'Franco']);
});

test('an empty board ranks my lane by win rate, so the first picker gets suggestions', async () => {
  const record = (name: string, win: number) => ({
    data: { main_hero: { data: { name } }, main_hero_win_rate: win, main_hero_ban_rate: 0 },
  });
  const meta = { data: { records: [record('Franco', 0.48), record('Diggie', 0.55), record('Akai', 0.51), record('Layla', 0.6)] } };
  vi.stubGlobal('fetch', async (url: string) => new Response(JSON.stringify(url.includes('/heroes/rank') ? meta : stats(url))));
  const ranked = await (await post({ picks: { lane: 'roam', enemy: [], team: [], pool: [] } })).json();
  expect(ranked.map((r: { hero: string }) => r.hero)).toEqual(['Diggie', 'Akai', 'Franco']);
  expect(pickReason(ranked[0])).toBe('55.0% win');
});

test('an empty board with a list of mine ranks only that list', async () => {
  const record = (name: string, win: number) => ({
    data: { main_hero: { data: { name } }, main_hero_win_rate: win, main_hero_ban_rate: 0 },
  });
  const meta = { data: { records: [record('Franco', 0.48), record('Diggie', 0.55), record('Akai', 0.51)] } };
  vi.stubGlobal('fetch', async (url: string) => new Response(JSON.stringify(url.includes('/heroes/rank') ? meta : stats(url))));
  const ranked = await (await post({ picks: { lane: 'roam', enemy: [], team: [], pool: ['Franco', 'Akai'] } })).json();
  expect(ranked.map((r: { hero: string }) => r.hero)).toEqual(['Akai', 'Franco']);
});

// An empty list would look like "no good hero", so the page says busy instead
// and keeps trying.
test('an empty board with no win rates says the data is busy', async () => {
  vi.stubGlobal('fetch', async () => new Response('down', { status: 503 }));
  const res = await post({ picks: { lane: 'roam', enemy: [], team: [], pool: [] } });
  expect(res.status).toBe(503);
  expect(await res.json()).toEqual({ error: 'busy' });
});

test('a malformed board is refused', async () => {
  const res = await post({ picks: { lane: 'nowhere' } });
  expect(res.status).toBe(400);
});

test('the data source being down says busy, not an empty list', async () => {
  vi.stubGlobal('fetch', async () => new Response('down', { status: 503 }));
  const res = await post({ picks: { lane: 'roam', enemy: ['Sun'], team: [], pool: [] } });
  expect(res.status).toBe(503);
  expect(res.headers.get('cache-control')).toBe('no-store');
  expect(await res.json()).toEqual({ error: 'busy' });
});

const ranked = { hero: 'Diggie', against: 0.03, alongside: 0.01, best: { enemy: 'Sun', gain: 0.031 } };

test('the reason names the biggest win into an enemy', () => {
  expect(pickReason({ ...ranked, opponent: { enemy: 'Layla', gain: 0.003 } })).toBe('+3.1% win vs Sun');
  expect(pickReason({ ...ranked, opponent: { enemy: 'Layla', gain: 0.04 } })).toBe('+4.0% win vs Layla');
});

test('on a tie the lane opponent is named', () => {
  expect(pickReason({ ...ranked, opponent: { enemy: 'Sun', gain: 0.031 } })).toBe('+3.1% win vs Sun');
});

test('a losing lane matchup gives way to the best counter', () => {
  expect(pickReason({ ...ranked, opponent: { enemy: 'Layla', gain: -0.01 } })).toBe('+3.1% win vs Sun');
});

test('a pick there for a combo names the teammate too', () => {
  expect(pickReason({ ...ranked, partner: { ally: 'Kaja', gain: 0.036 } }))
    .toBe('+3.1% win vs Sun, +3.6% with Kaja');
});

test('with no counter, the reason is the teammate alone', () => {
  expect(pickReason({ ...ranked, best: null, partner: { ally: 'Kaja', gain: 0.036 } }))
    .toBe('+3.6% win with Kaja');
  expect(pickReason({ ...ranked, best: null, partner: null })).toBeNull();
});
