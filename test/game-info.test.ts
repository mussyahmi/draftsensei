import { test, expect } from 'vitest';
import { gameText, guideFrom, infoFor, infoFrom, isBasicAttack, runsOf, type HeroPage } from '../lib/game-info';

test('game text loses its colour tags and empty passive slots', () => {
  expect(gameText('dealing 250<font color="fba51f"> (+55% Total Physical Attack)</font> damage')).toBe(
    'dealing 250 (+55% Total Physical Attack) damage',
  );
  expect(gameText('+160 Extra Physical Attack<br>+5% Movement Speed<br>')).toBe(
    '+160 Extra Physical Attack\n+5% Movement Speed',
  );
  expect(gameText('\nDespair: more damage.\n: \n')).toBe('Despair: more damage.');
  expect(gameText(undefined)).toBe('');
});

const info = infoFrom(
  {
    data: {
      records: [
        {
          data: {
            equipname: 'Blade of Despair',
            equiptips: '+160 Extra Physical Attack<br>+5% Movement Speed<br>',
            equipskilldesc: '\nDespair: Physical Attack up by 25%.',
          },
        },
        {
          data: {
            equipname: 'Tough Boots',
            equiptips: '+40 Movement Speed<br>',
            equipskilldesc: '',
          },
        },
        { data: { equipname: 'Old Sword (Discarded)', equiptips: '+1<br>' } },
      ],
    },
  },
  {
    data: {
      records: [
        {
          data: {
            __data: {
              skillname: 'Flicker',
              skilldesc: 'Teleport a short distance.',
            },
          },
        },
      ],
    },
  },
  {
    data: {
      records: [
        {
          data: {
            emblemskill: {
              skillname: 'Weapons Master',
              skilldesc: 'Attack up by 5%.',
            },
          },
        },
      ],
    },
  },
);

test('items have stats and passive, spells and talents their text', () => {
  expect(infoFor(info, 'Blade of Despair')).toEqual({
    name: 'Blade of Despair',
    stats: ['+160 Extra Physical Attack', '+5% Movement Speed'],
    text: 'Despair: Physical Attack up by 25%.',
  });
  expect(infoFor(info, 'flicker')?.text).toBe('Teleport a short distance.');
  expect(infoFor(info, 'Weapons Master')?.text).toBe('Attack up by 5%.');
});

test('loose names still find their item, removed items do not', () => {
  expect(infoFor(info, 'Tough Boots - Favor')?.name).toBe('Tough Boots');
  expect(infoFor(info, 'blade of despair')?.name).toBe('Blade of Despair');
  expect(infoFor(info, 'Old Sword (Discarded)')).toBeNull();
  expect(infoFor(info, 'Nothing')).toBeNull();
});

const skill = (id: number, name: string) => ({
  skillid: id,
  skillname: name,
  skillicon: `i${id}`,
  skilldesc: `${name} does a thing`,
});
const hero = (order: string[]): HeroPage => ({
  data: {
    records: [
      {
        data: {
          hero: {
            data: {
              recommendlevel: order,
              heroskilllist: [
                {
                  skilllist: [
                    skill(8840, 'Primal Pact'),
                    skill(8810, 'Feral Swipe'),
                    skill(8820, 'Claw Strike'),
                    { ...skill(8830, 'Savage Maul'), 'skillcd&cost': 'CD: 30' },
                  ],
                },
              ],
            },
          },
        },
      },
    ],
  },
});

test('skill order counts from the passive, so 3-2-1 is Ultimate, Skill 2, Skill 1', () => {
  const guide = guideFrom(hero(['3', '2', '1']), {});
  expect(guide.order.map((s) => s.name)).toEqual(['Savage Maul', 'Claw Strike', 'Feral Swipe']);
  expect(guide.order[0].cooldown).toBe('CD: 30');
  expect(guide.passive?.name).toBe('Primal Pact');
});

test('entries that are not active skills are left out of the order', () => {
  expect(guideFrom(hero(['3', '2', '1', '0', '1/1', '9']), {}).order.map((s) => s.id)).toEqual([8830, 8820, 8810]);
  // One skill is not an order.
  expect(guideFrom(hero(['3']), {}).order).toEqual([]);
});

test('combos name their skills and mark the basic attack', () => {
  const guide = guideFrom(hero(['3', '2', '1']), {
    data: {
      records: [
        {
          data: {
            title: 'LANING COMBOS',
            desc: 'Use <font color="x">Skill 2</font> to close in.',
            skill_id: [
              { data: { skillid: 8820, skillicon: 'c8820' } },
              { data: { skillid: 8800, skillicon: 'c8800' } },
            ],
          },
        },
        {
          data: {
            title: 'TEAMFIGHT COMBOS',
            desc: 'Dive.',
            skill_id: [{ data: { skillid: 8830 } }],
          },
        },
        { data: { title: 'Empty', desc: 'Nothing', skill_id: [] } },
      ],
    },
  });
  expect(guide.combos).toHaveLength(2);
  const [laning, teamfight] = guide.combos;
  expect(laning.kind).toBe('laning');
  expect(laning.text).toBe('Use Skill 2 to close in.');
  expect(laning.steps.map((s) => s.name)).toEqual(['Claw Strike', null]);
  expect(isBasicAttack(laning.steps[1])).toBe(true);
  expect(isBasicAttack(laning.steps[0])).toBe(false);
  // A step without its own icon borrows the skill's.
  expect(teamfight.steps[0].icon).toBe('i8830');
  expect(teamfight.kind).toBe('teamfight');
});

test('an empty hero page gives an empty guide', () => {
  expect(guideFrom({}, {})).toEqual({ order: [], passive: null, combos: [] });
});

test('a step repeated in a row is one step done several times', () => {
  const step = (id: number) => ({ id, icon: null, name: null, cooldown: '', text: '' });
  expect(runsOf([8830, 8800, 8820, 8800, 8800, 8800, 8800].map(step)).map((r) => [r.step.id, r.times])).toEqual([
    [8830, 1],
    [8800, 1],
    [8820, 1],
    [8800, 4],
  ]);
  expect(runsOf([])).toEqual([]);
});
