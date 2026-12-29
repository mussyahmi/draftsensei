// The heroes the current game patch changed, kept by hand from the official
// patch notes. Win rates cover the past week, so for a few days after a patch
// they still describe the old one; these marks say which heroes that matters
// for. Update at each patch, with only what the official notes say.

export type PatchChange = 'buff' | 'nerf' | 'adjust';

export type Patch = {
  // As the game names it, e.g. "2.2.23".
  version: string;
  // The day it reached the original server, YYYY-MM-DD.
  date: string;
  // By hero name, spelled as in HEROES. The note is one short line in English,
  // as the game's own notes are.
  heroes: Record<string, { change: PatchChange; note?: string }>;
};

// Patch 2.2.38 (16 Dec, the Season 43 patch) and its 2.2.38a hotfix
// (24 Dec), from mlbbhub.com/patch-notes/original/<version> (a fan site that
// reprints the game's notes; the official ones were not to hand). Both are on
// the live game, so the marks cover both. Each note keeps the notes' own
// wording, trimmed to what changed, without the reasons; "the benefits of
// raising skill levels" is the patch's EXP Lane change. Left out, because they
// change nothing about how the hero plays: Angela's minimap marker, Fredrinn's
// role label and a Lukas bug fix. The new hero Dori has no mark: there is
// nothing she changed from.
export const PATCH: Patch = {
  version: '2.2.38a',
  date: '2026-12-24',
  heroes: {
    Ruby: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Argus: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Uranus: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Lukas: { change: 'buff', note: 'Increased his early-game damage.' },
    Aldous: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    'X.Borg': { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Silvanna: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    'Yu Zhong': { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Phoveus: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Edith: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Arlott: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Sora: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Alice: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Zilong: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Chou: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    'Lapu-Lapu': { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Jawhead: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Thamuz: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Minsitthar: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Guinevere: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Esmeralda: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Terizla: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Benedetta: { change: 'buff', note: 'Increased the benefits of raising skill levels.' },
    Lancelot: { change: 'buff', note: 'Reduced his mobility skill cooldowns and increased mid-game damage output.' },
    Melissa: {
      change: 'buff',
      note: 'Extended her previously Mythical Honor-only bonus to all ranks and slightly boosted her laning ability.',
    },
    Wanwan: { change: 'buff', note: 'Increased her damage in the mid-to-late game.' },
    Natan: { change: 'buff', note: 'Slightly improved his combat performance in situations without minion waves.' },
    Kaja: { change: 'buff', note: 'Slightly increased how often his crowd control skills can be cast.' },
    Karrie: { change: 'buff', note: 'Slightly improved her mid-to-late-game flexibility.' },
    Baxia: { change: 'buff', note: 'Slightly improved his early-to-mid-game jungle clear speed and damage.' },
    Masha: {
      change: 'nerf',
      note: 'Reduced her mobility and crowd control while improving her laning strength and wave clear.',
    },
    Barats: { change: 'nerf', note: 'Increased the benefits of raising skill levels, but reduced his Physical Bonus.' },
    Paquito: {
      change: 'nerf',
      note: 'Increased the benefits of raising skill levels, but reduced his early-game physical bonus.',
    },
    Cici: { change: 'nerf', note: 'Reduced her early-game strength and increased her late-game strength.' },
    Nolan: { change: 'nerf', note: 'Slightly reduced his early-to-mid-game damage output.' },
    Obsidia: {
      change: 'nerf',
      note: 'Reduced her base physical attack and Skill 1\'s damage to tone down her laning pressure.',
    },
    Kalea: { change: 'nerf', note: 'Reduced her early-game combat power, mobility and crowd control frequency.' },
    Xavier: { change: 'nerf', note: 'Slightly reduced his early-to-mid-game damage output.' },
    Marcel: { change: 'nerf', note: 'Reduced the Passive\'s crowd control effectiveness.' },
    Freya: {
      change: 'adjust',
      note: 'Reduced her early-game pressure and Physical Bonus, and increased her mid-to-late-game damage output.',
    },
    Dyrroth: { change: 'adjust', note: 'Reduced his early-game strength and increased his late-game strength.' },
    Sun: {
      change: 'adjust',
      note: 'Increased the benefits of raising skill levels, and balanced Tank Roam against standard EXP Lane playstyles.',
    },
    Khufra: {
      change: 'adjust',
      note: 'Changed the enhanced Basic Attack to be consumed immediately upon use instead of after dealing damage.',
    },
  },
};

// The match data covers a week, so a week after the patch it is all new games.
export const SETTLING_DAYS = 7;

export const patchChange = (hero: string, patch: Patch = PATCH) => patch.heroes[hero];

// True from the patch day until the week of data is all from the new patch.
export function isSettling(now: Date, patch: Patch = PATCH) {
  if (!patch.version || !patch.date) return false;
  const start = new Date(`${patch.date}T00:00:00Z`).getTime();
  if (Number.isNaN(start)) return false;
  const days = (now.getTime() - start) / 86_400_000;
  return days >= 0 && days < SETTLING_DAYS;
}
