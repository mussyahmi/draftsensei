import { NextResponse } from 'next/server';
import {
  DEFAULT_MODEL,
  endpoint,
  extractText,
  requestBody,
  MODEL_TIMEOUT_MS,
  SEARCH_TIMEOUT_MS,
  type GeminiPayload,
} from '@/lib/gemini';
import { loadBuilds, loadCatalog } from '@/lib/arena';
import { loadTopBuild } from '@/lib/top-build';
import { buildLines } from '@/lib/builds';
import { laneBoots, oneBoots, twoFoes } from '@/lib/icons';
import { LANES, RANKS } from '@/lib/draft';
import { matchupData, picksFrom } from '@/lib/matchups';
import { countAsk } from '@/lib/quota-store';

export async function POST(request: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: 'No GEMINI_API_KEY set. Put it in .env.local and restart the server.' },
      { status: 500 },
    );
  }

  let prompt: unknown;
  let build: unknown;
  let picks: unknown;
  let hero: unknown;
  let lane: unknown;
  let rank: unknown;
  try {
    ({ prompt, build, picks, hero, lane, rank } = await request.json());
  } catch {
    return NextResponse.json({ error: 'Bad request body.' }, { status: 400 });
  }
  if (typeof prompt !== 'string' || !prompt.trim()) {
    return NextResponse.json({ error: 'Nothing to ask.' }, { status: 400 });
  }

  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;

  const timeout = Number(process.env.GEMINI_TIMEOUT_MS) || MODEL_TIMEOUT_MS;

  // Gemini remembers items from whenever it was trained, including ones the
  // game has since removed. Hand it this patch's shop so it picks from that.
  // Without the list the build is still worth asking for.
  let asking = prompt;
  if (build === true) {
    const catalog = await loadCatalog().catch(() => null);
    if (catalog?.items.length) {
      asking = [
        prompt,
        '',
        'only use items from this list, written exactly as listed:',
        catalog.items.join('\n'),
      ].join('\n');
    }
  }

  // The Academy knows which builds actually win for this hero in this lane.
  // Hand Gemini the best few so it keeps their core and adapts the rest.
  const myLane = LANES.find((l) => l.key === lane)?.key;
  let shownItems: string[] = [];
  let spareItems: string[] = [];
  // Boots the lane can buy, then one pair of them, whatever Gemini says.
  const tidyBuild = (said: string) =>
    twoFoes(oneBoots(myLane ? laneBoots(said, myLane) : said, shownItems, spareItems));
  if (build === true && typeof hero === 'string' && hero && myLane) {
    const myRank = RANKS.find((r) => r.key === rank)?.key ?? 'all';
    // When the page already shows a build, the answer adjusts that one, so
    // what changed is a choice for this enemy team, not a different build.
    const shown = await loadTopBuild(hero, myLane, myRank).catch(() => null);
    const lines = shown ? [] : buildLines(await loadBuilds(hero, myLane, myRank).catch(() => []));
    if (shown) {
      shownItems = shown.items;
      // Already fetched for the top build, so this costs nothing more.
      spareItems = (await loadBuilds(hero, myLane, myRank).catch(() => [])).flatMap((b) => b.items);
      asking = [
        asking,
        '',
        `the build the player already sees, from ranked games (${(shown.winRate * 100).toFixed(1)}% win):`,
        `${shown.spell}, ${shown.emblem} emblem (${shown.talents.join(', ')})`.toLowerCase(),
        `items: ${shown.items.join(', ')}`.toLowerCase(),
        'adjust it for this enemy team: keep its battle spell, emblem and talents, keep every item that still fits, and swap only the items this enemy team calls for',
        'it has one pair of boots: if this enemy team calls for other boots, they replace those boots, never another item',
        // Gemini listed four or five enemies per item, so it is told how many.
        'once all 6 items are listed, for each item you swapped in, add one line with no number or bullet, as item name: the one or two enemies it is for most, 6 words max; no such line for an item you kept',
      ].join('\n');
    } else if (lines.length) {
      asking = [
        asking,
        '',
        'top builds for this hero and lane from ranked games:',
        ...lines,
        'start from the best of these: keep its battle spell, emblem, talents and core items, and choose the other items for this enemy team',
      ].join('\n');
    }
  }

  // Gemini guesses at counters; the Academy has them from real ranked games.
  // Give it the best of those for my lane and let it pick and explain.
  const board = build === true ? null : picksFrom(picks);
  if (board) {
    const lines = await matchupData(board).catch(() => []);
    if (lines.length) {
      asking = [
        prompt,
        '',
        'match data from ranked games for heroes who play my lane: their win rate at my rank, then how much it changes against the enemy and with my team:',
        ...lines,
        'choose the best 3 from this match data, counting both their win rate and the changes; the player already sees these numbers, so no numbers or win rates in a reason: say what the hero does in this match, the ability or playstyle that stops a named enemy or helps a named teammate, and make each reason different from the others',
      ].join('\n');
    }
  }

  const ask = (withSearch: boolean) =>
    fetch(endpoint(model), {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(requestBody(asking, withSearch)),
      signal: AbortSignal.timeout(withSearch ? Math.min(timeout, SEARCH_TIMEOUT_MS) : timeout),
    });

  // A build tries search first. Free keys have no search quota on Gemini 3
  // models, so a refusal, a stall or an empty answer here just means asking
  // again without it rather than failing the build.
  if (build === true) {
    try {
      const response = await ask(true);
      if (response.ok) {
        const text = tidyBuild(extractText((await response.json()) as GeminiPayload).trim());
        if (text) return NextResponse.json({ text, model, searched: true, used: await countAsk() });
      }
    } catch {
      // Fall through to the plain ask.
    }
  }

  let response: Response;
  try {
    response = await ask(false);
  } catch {
    // Either the model stalled past our deadline or the network is gone.
    return NextResponse.json({ error: `${model} took too long to answer.` }, { status: 504 });
  }

  if (!response.ok) {
    // Google puts a usable sentence in here; pass it through rather than
    // inventing our own, so a used-up quota, a wrong model id or a dead key
    // says so.
    const detail = await response.text();
    return NextResponse.json(
      { error: `${model}: ${detail.slice(0, 300)}` },
      { status: response.status === 429 ? 429 : 502 },
    );
  }

  const said = extractText((await response.json()) as GeminiPayload).trim();
  // Two pairs of boots is never a build, whatever Gemini says.
  const text = build === true ? tidyBuild(said) : said;
  if (!text) {
    return NextResponse.json({ error: 'Gemini answered with nothing.' }, { status: 502 });
  }
  // Every answer comes out of the one daily allowance all visitors share;
  // count it where everyone can see. A refused ask cost nothing, so it is not.
  return NextResponse.json({ text, model, searched: false, used: await countAsk() });
}
