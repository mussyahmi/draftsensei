// What an item, battle spell, talent or skill does, and how a hero is played,
// in the game's own words from the Academy. Nothing here is written by us.

// The Academy's text carries the game's colour tags and line breaks.
export function gameText(raw: string | undefined): string {
  return (
    (raw ?? '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .split('\n')
      .map((line) => line.replace(/\s+/g, ' ').trim())
      // Unused passive slots come through as a lone colon.
      .filter((line) => line && line !== ':')
      .join('\n')
  );
}

export type Info = {
  name: string;
  // Item stats, one per line, e.g. "+160 Extra Physical Attack".
  stats: string[];
  // The passive, or what a spell or talent does.
  text: string;
};

export const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

type Page<T> = { data?: { records?: T[] } };
type Equip = {
  data: { equipname?: string; equiptips?: string; equipskilldesc?: string };
};
type Spell = { data: { __data?: { skillname?: string; skilldesc?: string } } };
type Talent = {
  data: { emblemskill?: { skillname?: string; skilldesc?: string } };
};

export function infoFrom(equipment: Page<Equip>, spells: Page<Spell>, talents: Page<Talent>) {
  const info = new Map<string, Info>();
  const add = (name: string | undefined, stats: string[], text: string) => {
    const clean = name?.trim();
    if (!clean || /\(discarded\)/i.test(clean) || info.has(squash(clean))) return;
    info.set(squash(clean), { name: clean, stats, text });
  };
  for (const { data } of equipment.data?.records ?? []) {
    add(data.equipname, gameText(data.equiptips).split('\n').filter(Boolean), gameText(data.equipskilldesc));
  }
  for (const { data } of spells.data?.records ?? []) add(data.__data?.skillname, [], gameText(data.__data?.skilldesc));
  for (const { data } of talents.data?.records ?? []) {
    add(data.emblemskill?.skillname, [], gameText(data.emblemskill?.skilldesc));
  }
  return info;
}

// Names come from builds and from Gemini, written loosely; a blessed boots
// falls back to the boots when its blessing is not known.
export function infoFor(info: Map<string, Info>, name: string): Info | null {
  for (const candidate of [name, name.split(/\s*[-–—]\s/)[0]]) {
    const hit = info.get(squash(candidate));
    if (hit) return hit;
  }
  return null;
}

export type Skill = {
  id: number;
  name: string;
  icon: string | null;
  cooldown: string;
  text: string;
};
// A step is a skill, from any form of the hero, or the basic attack (no name).
export type ComboStep = {
  id: number;
  icon: string | null;
  name: string | null;
  cooldown: string;
  text: string;
};
export type Combo = {
  kind: 'laning' | 'teamfight' | null;
  text: string;
  steps: ComboStep[];
};
export type Guide = {
  // The active skills in the order to level them, Ultimate usually first.
  order: Skill[];
  passive: Skill | null;
  combos: Combo[];
};

type RawSkill = {
  skillid?: number;
  skillname?: string;
  skillicon?: string;
  skilldesc?: string;
  'skillcd&cost'?: string;
};
export type HeroPage = Page<{
  data?: {
    hero?: {
      data?: {
        heroskilllist?: { skilllist?: RawSkill[] }[];
        recommendlevel?: string[];
      };
    };
  };
}>;
export type ComboPage = Page<{
  data?: {
    title?: string;
    desc?: string;
    skill_id?: { data?: { skillid?: number; skillicon?: string } }[];
  };
}>;

const skillOf = (s: RawSkill): Skill | null =>
  typeof s.skillid === 'number' && s.skillname
    ? {
        id: s.skillid,
        name: s.skillname.trim(),
        icon: s.skillicon || null,
        cooldown: gameText(s['skillcd&cost']),
        text: gameText(s.skilldesc),
      }
    : null;

export function guideFrom(hero: HeroPage, combos: ComboPage): Guide {
  const data = hero.data?.records?.[0]?.data?.hero?.data;
  const forms = (data?.heroskilllist ?? []).map((f) => (f.skilllist ?? []).map(skillOf));
  const main = forms[0] ?? [];
  // A skill a combo names may belong to another form of the hero.
  const byId = new Map(forms.flat().flatMap((s) => (s ? [[s.id, s] as const] : [])));

  // The order counts skills from the passive at 0 to the Ultimate last. Some
  // heroes carry extra entries after it ("0", "1/1"), which are not skills.
  const seen = new Set<number>();
  const order = (data?.recommendlevel ?? []).flatMap((n) => {
    if (!/^\d+$/.test(n)) return [];
    const at = Number(n);
    const skill = at >= 1 && at < main.length ? main[at] : null;
    if (!skill || seen.has(at)) return [];
    seen.add(at);
    return [skill];
  });

  return {
    order: order.length >= 2 ? order : [],
    passive: main[0] ?? null,
    combos: (combos.data?.records ?? []).flatMap(({ data: c }) => {
      const steps = (c?.skill_id ?? []).flatMap(({ data: s }) =>
        typeof s?.skillid === 'number'
          ? [
              {
                id: s.skillid,
                icon: s.skillicon || byId.get(s.skillid)?.icon || null,
                name: byId.get(s.skillid)?.name ?? null,
                cooldown: byId.get(s.skillid)?.cooldown ?? '',
                text: byId.get(s.skillid)?.text ?? '',
              },
            ]
          : [],
      );
      const title = c?.title ?? '';
      const kind = /lan/i.test(title) ? 'laning' : /team/i.test(title) ? 'teamfight' : null;
      return steps.length ? [{ kind, text: gameText(c?.desc), steps } as Combo] : [];
    }),
  };
}

// Skill ids end in 00 for the basic attack, which no skill list names.
export const isBasicAttack = (step: ComboStep) => step.name === null && step.id % 100 === 0;

// "Basic Attack, Basic Attack, Basic Attack" reads as one step done three
// times, and keeps a long combo on one line on a phone.
export function runsOf(steps: ComboStep[]): { step: ComboStep; times: number }[] {
  const runs: { step: ComboStep; times: number }[] = [];
  for (const step of steps) {
    const last = runs.at(-1);
    if (last && last.step.id === step.id) last.times += 1;
    else runs.push({ step, times: 1 });
  }
  return runs;
}
