import type { Lane } from './draft';
import { HERO_PROFILES } from './hero-profiles';

// Picks out which item or battle spell a line of a build answer is about, so
// the answer bar can put its icon beside it.

// Gemini tags each item with core or situational after a bracket or a colon;
// the name is whatever comes before. A dash stays, because the shop writes a
// blessed boots as "Tough Boots - Encourage".
const nameOf = (text: string) => {
  const name = text
    .replace(/\*\*/g, '')
    .split(/\s*[(:]/)[0]
    .trim();
  return name || null;
};

// Gemini sometimes puts a markdown bullet in front of the number too.
const itemLine = (line: string) => line.match(/^\s*(?:[*-]\s+)?\d+[.)]\s+(.+)$/);

export function itemOf(line: string): string | null {
  const spell = line.match(/battle spell\W*?:\**\s*(.+)$/i);
  if (spell) return nameOf(spell[1]);
  const emblem = line.match(/emblem\W*?:\**\s*(.+)$/i);
  // Gemini sometimes writes "Tank Emblem", while the icons go by "Tank".
  if (emblem) return nameOf(emblem[1])?.replace(/\s+emblem$/i, '') ?? null;
  const item = itemLine(line);
  if (item) return nameOf(item[1]);
  // Gemini sometimes writes the spell as a bare bullet, "- Flicker". Any
  // bulleted line is worth a lookup; one that names no item or spell, like an
  // advice line, simply finds no icon.
  const bullet = line.match(/^\s*[*-]\s+(.+)$/);
  return bullet ? nameOf(bullet[1]) : null;
}

// Which hero a line of a pick answer is about: one whose name the line opens
// with, once any number, bullet or bold markers are out of the way. A reason
// that mentions a hero further in is not about that hero.
export function heroOf(line: string, heroes: string[]): string | null {
  const text = line
    .replace(/\*\*/g, '')
    .replace(/^\s*(?:[*-]\s+)?(?:\d+[.)]\s+)?/, '')
    .toLowerCase();
  let found: string | null = null;
  for (const hero of heroes) {
    const name = hero.toLowerCase();
    // The name must end where a word does, so Sun does not match Sunny, and
    // the longest match wins, so Yi Sun-shin is not read as Yi.
    if (text.startsWith(name) && !/[a-z0-9]/.test(text.charAt(name.length))) {
      if (!found || hero.length > found.length) found = hero;
    }
  }
  return found;
}

// The build reads best as one row of items in buying order, with the spell
// and the advice lines around it left as text.
export type Block = { line: number } | { items: string[] };

export function buildBlocks(text: string): Block[] {
  const lines = text.split('\n');
  const itemAt = lines.map((line) => (itemLine(line) ? itemOf(line) : null));
  const names = itemAt.flatMap((n) => n ?? []).map((n) => n.toLowerCase());
  // Gemini may write an item's reason right under it, between items. The items
  // read best as one row, so reasons wait until the row is finished.
  const isReason = (line: string) =>
    names.some((n) => line.toLowerCase().replace(/\*\*/g, '').trim().startsWith(`${n}:`));

  const blocks: Block[] = [];
  const reasons: Block[] = [];
  let lastItem = -1;
  itemAt.forEach((item, i) => {
    if (item) lastItem = i;
  });
  lines.forEach((line, i) => {
    const item = itemAt[i];
    if (item) {
      const last = blocks.at(-1);
      if (last && 'items' in last) last.items.push(item);
      else blocks.push({ items: [item] });
    } else if (isReason(line) && i < lastItem) {
      reasons.push({ line: i });
    } else if (i < lastItem && !line.trim() && blocks.at(-1) && 'items' in blocks.at(-1)!) {
      // A blank line between items does not end the row.
    } else {
      blocks.push({ line: i });
    }
    if (i === lastItem) blocks.push(...reasons.splice(0));
  });
  return blocks;
}

// A pick answer as chips: each line that opens with a hero, and the reason
// written after it. Lines about no hero, like a preamble, are dropped.
export function picksOf(text: string, heroes: string[]): { hero: string; reason: string }[] {
  const seen = new Set<string>();
  const picks: { hero: string; reason: string }[] = [];
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    const clean = line
      .replace(/\*\*/g, '')
      .replace(/^\s*(?:[*-]\s+)?(?:\d+[.)]\s+)?/, '')
      .trim();
    const hero = heroOf(line, heroes);
    const rest = hero ? clean.slice(hero.length) : '';
    const last = picks[picks.length - 1];
    // Gemini sometimes puts a reason on the line under the name. That line may
    // open with an enemy's name, which only a separator would make a new pick.
    if (last && !last.reason && (!hero || (rest.trim() && !/^\s*[:\-\u2013\u2014]/.test(rest)))) {
      last.reason = clean;
      continue;
    }
    if (!hero || seen.has(hero)) continue;
    seen.add(hero);
    picks.push({ hero, reason: rest.replace(/^\s*[:\-\u2013\u2014]\s*/, '').trim() });
  }
  return picks;
}

const isBoots = (name: string) => /boots|shoes/i.test(name);
const same = (a: string, b: string) =>
  a.toLowerCase().replace(/[^a-z0-9]/g, '') === b.toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * A build has one pair of boots. When Gemini wants different boots for this
 * enemy team, it sometimes slots them in for another item and keeps the old
 * pair. The new boots then take the old pair's place, and the item they
 * pushed out of the shown build comes back to its slot. A new hero's shown
 * build can be too short to have that slot, so `spares`, items from the
 * hero's other ranked builds, fill it instead; with neither, the extra line
 * just goes.
 */
export function oneBoots(text: string, shown: string[] = [], spares: string[] = []): string {
  const lines = text.split('\n');
  const items = lines.flatMap((line, i) => (itemLine(line) ? [{ i, name: itemOf(line) ?? '' }] : []));
  const boots = items.flatMap((it, slot) => (isBoots(it.name) ? [{ ...it, slot }] : []));
  if (boots.length < 2) return text;
  // Without a shown build there is no telling the new pair from the old.
  const fresh = shown.length ? boots.filter((b) => !shown.some((s) => same(s, b.name))) : [];
  const keep = fresh.at(-1) ?? boots[0];
  const prefix = (line: string) => line.match(/^\s*(?:[*-]\s+)?\d+[.)]\s+/)?.[0] ?? '';
  const named = new Set(items.map((it) => it.name.toLowerCase()));
  const drop = new Set<number>();
  const [first, ...rest] = boots;
  if (keep !== first) lines[first.i] = prefix(lines[first.i]) + lines[keep.i].slice(prefix(lines[keep.i]).length);
  for (const b of rest) {
    const back = [shown[b.slot], ...spares].find((x) => x && !isBoots(x) && !named.has(x.toLowerCase()));
    if (back) {
      lines[b.i] = prefix(lines[b.i]) + back;
      named.add(back.toLowerCase());
    } else drop.add(b.i);
  }
  return lines.filter((_, i) => !drop.has(i)).join('\n');
}

// Jungle boots ("Flame Hunter's Arcane Boots") only a jungler can buy, and
// roam boots ("Tough Boots - Encourage") only a roamer.
const JUNGLE_BLESSING = /\b(?:Flame|Ice|Behemoth) Hunter's ((?:\w+ )?Boots)\b/gi;
const ROAM_BLESSING = /\b((?:\w+ )?Boots)\s*-\s*(?:Favor|Dire Hit|Conceal|Encourage)\b/gi;

/**
 * Takes off a blessing the player's lane cannot buy, wherever the answer names
 * the boots, so a mid laner gets plain Arcane Boots rather than jungle ones.
 */
export function laneBoots(text: string, lane: Lane): string {
  let out = text;
  if (lane !== 'jungle') out = out.replace(JUNGLE_BLESSING, '$1');
  if (lane !== 'roam') out = out.replace(ROAM_BLESSING, '$1');
  return out;
}

const isHero = (name: string) =>
  Object.keys(HERO_PROFILES).some((h) => same(h, name));

/**
 * A swapped item's line says which enemies it is for. Asked for one or two,
 * Gemini still lists four or five (all the physical enemies, say), which says
 * nothing, so a line that is only hero names keeps the first two.
 */
export function twoFoes(text: string): string {
  return text
    .split('\n')
    .map((line) => {
      const m = line.match(/^([^:\d][^:]*):\s*(.+)$/);
      if (!m) return line;
      const names = m[2].split(/\s*,\s*|\s+and\s+|\s+dan\s+/i).map((n) => n.trim().replace(/\.$/, '')).filter(Boolean);
      if (names.length < 3 || !names.every(isHero)) return line;
      return `${m[1]}: ${names[0]} and ${names[1]}`;
    })
    .join('\n');
}
