import { test, expect } from 'vitest';
import { buildBlocks, itemOf, picksOf, oneBoots, laneBoots, twoFoes } from '../lib/icons';

test('a numbered build line gives the item name without its tag', () => {
  expect(itemOf('1. Tough Boots (Core)')).toBe('Tough Boots');
  expect(itemOf('3. **Antique Cuirass** (Situational)')).toBe('Antique Cuirass');
  expect(itemOf("4. Athena's Shield: blocks magic burst")).toBe("Athena's Shield");
});

test('a numbered line Gemini also put a bullet on still gives the item', () => {
  expect(itemOf('- 1. Tough Boots - Favor (Core)')).toBe('Tough Boots - Favor');
  expect(itemOf('* 2. **Dominance Ice** (Core)')).toBe('Dominance Ice');
});

test('a boots line keeps its blessing, since the shop names them together', () => {
  expect(itemOf('1. Tough Boots - Encourage (Core)')).toBe('Tough Boots - Encourage');
});

test('the battle spell line gives the spell name', () => {
  expect(itemOf('Battle spell: Flicker')).toBe('Flicker');
  expect(itemOf('- **Battle Spell:** Vengeance')).toBe('Vengeance');
  expect(itemOf('**Battle spell**: Flicker (to engage)')).toBe('Flicker');
});

test('the emblem line gives the emblem name', () => {
  expect(itemOf('Emblem: Support (Inspire, Bargain Hunter, Focusing Mark)')).toBe('Support');
  expect(itemOf('- **Emblem:** Tank')).toBe('Tank');
});

test('a spell written as a bare bullet still gives the spell name', () => {
  // Gemini sometimes drops the "Battle spell:" label and writes "- Flicker".
  expect(itemOf('- Flicker')).toBe('Flicker');
  expect(itemOf('* **Vengeance**')).toBe('Vengeance');
});

test('lines that are not an item or a spell give nothing', () => {
  expect(itemOf('Help mid first, then roam to gold.')).toBeNull();
  expect(itemOf('')).toBeNull();
  expect(itemOf('1.')).toBeNull();
});

test('consecutive item lines gather into one row; everything else stays a line', () => {
  const text = [
    'Battle Spell: Flicker',
    '1. Tough Boots - Favor (Core)',
    '- 2. Dominance Ice (Core)',
    "3. Athena's Shield (Situational)",
    '* Which lane to help first: Mid lane',
  ].join('\n');
  expect(buildBlocks(text)).toEqual([
    { line: 0 },
    { items: ['Tough Boots - Favor', 'Dominance Ice', "Athena's Shield"] },
    { line: 4 },
  ]);
});

test('an answer with no item lines is all lines', () => {
  expect(buildBlocks('Kagura\nHigh burst.')).toEqual([{ line: 0 }, { line: 1 }]);
});

test('a pick answer becomes chips: each hero line with its reason', () => {
  const text =
    'Here are my picks:\n1. **Aurora**: Synergizes wonderfully with Kaja.\n- Gord - Effectively punishes Ling.\nVexana: Outmatches Xavier directly.\nAurora: again';
  expect(picksOf(text, ['Aurora', 'Gord', 'Vexana', 'Kaja'])).toEqual([
    { hero: 'Aurora', reason: 'Synergizes wonderfully with Kaja.' },
    { hero: 'Gord', reason: 'Effectively punishes Ling.' },
    { hero: 'Vexana', reason: 'Outmatches Xavier directly.' },
  ]);
});

test('a reason on the line under the name still belongs to that hero', () => {
  const heroes = ['Khufra', 'Chip', 'Nolan', 'Minotaur'];
  expect(picksOf('Khufra\nStops dashes.\n\nChip\nFast help.\n\nMinotaur\nHeals the team.', heroes)).toEqual([
    { hero: 'Khufra', reason: 'Stops dashes.' },
    { hero: 'Chip', reason: 'Fast help.' },
    { hero: 'Minotaur', reason: 'Heals the team.' },
  ]);
});

test('a reason under the name may open with an enemy, and is not taken for a pick', () => {
  const heroes = ['Khufra', 'Nolan'];
  expect(picksOf('Khufra\nNolan cannot dash past him.', heroes)).toEqual([
    { hero: 'Khufra', reason: 'Nolan cannot dash past him.' },
  ]);
});

test('a bare list of names stays a list, and a same line reason stays put', () => {
  const heroes = ['Khufra', 'Chip'];
  expect(picksOf('Khufra\nChip', heroes)).toEqual([
    { hero: 'Khufra', reason: '' },
    { hero: 'Chip', reason: '' },
  ]);
  expect(picksOf('Khufra: stops dashes\nChip: fast help', heroes)).toEqual([
    { hero: 'Khufra', reason: 'stops dashes' },
    { hero: 'Chip', reason: 'fast help' },
  ]);
});

test('a heading before the first hero is ignored', () => {
  expect(picksOf('Here are my picks:\nKhufra: stops dashes', ['Khufra'])).toEqual([
    { hero: 'Khufra', reason: 'stops dashes' },
  ]);
});

test('an emblem written with the word emblem still gives its name', () => {
  expect(itemOf('Emblem: Tank Emblem (Agility, Wilderness Blessing, Concussive Blast)')).toBe('Tank');
  expect(itemOf('- **Emblem:** Support Emblem')).toBe('Support');
});

test('reasons written between items wait until the row of items is finished', () => {
  const text = [
    'Battle spell: Flicker',
    '1. Thunder Belt',
    '2. Antique Cuirass',
    "Antique Cuirass: for Lancelot's burst",
    "3. Athena's Shield",
    "Athena's Shield: for Luo Yi",
    '4. Immortality',
    'Help first: Aulus',
  ].join('\n');
  expect(buildBlocks(text)).toEqual([
    { line: 0 },
    { items: ['Thunder Belt', 'Antique Cuirass', "Athena's Shield", 'Immortality'] },
    { line: 3 },
    { line: 5 },
    { line: 7 },
  ]);
});

test('reasons after the items stay after them, ahead of the tips', () => {
  const text = ['1. Thunder Belt', '2. Antique Cuirass', 'Antique Cuirass: for Lancelot', 'Help first: Aulus'].join(
    '\n',
  );
  expect(buildBlocks(text)).toEqual([{ items: ['Thunder Belt', 'Antique Cuirass'] }, { line: 2 }, { line: 3 }]);
});

test('a line that merely mentions an item is not taken for its reason', () => {
  const text = ['1. Thunder Belt', 'Win condition: rush Thunder Belt early', '2. Immortality'].join('\n');
  expect(buildBlocks(text)).toEqual([{ items: ['Thunder Belt'] }, { line: 1 }, { items: ['Immortality'] }]);
});

const answer = (items: string[]) =>
  [
    'Battle spell: Revitalize',
    'Emblem: Support (Agility)',
    ...items.map((it, i) => `${i + 1}. ${it}`),
    'Tough Boots - Encourage: Kimmy crowd control.',
  ].join('\n');
const shown = ['Rapid Boots - Encourage', 'Thunder Belt', 'Radiant Armor', 'Dominance Ice', 'Oracle', 'Immortality'];

test('a second pair of boots takes the place of the first, and the item it pushed out comes back', () => {
  const text = answer([
    'Rapid Boots - Encourage',
    'Thunder Belt',
    'Tough Boots - Encourage',
    'Dominance Ice',
    "Athena's Shield",
    'Immortality',
  ]);
  expect(oneBoots(text, shown)).toBe(
    answer([
      'Tough Boots - Encourage',
      'Thunder Belt',
      'Radiant Armor',
      'Dominance Ice',
      "Athena's Shield",
      'Immortality',
    ]),
  );
});

test('with nothing to bring back, the extra boots line goes', () => {
  const text = answer(['Rapid Boots', 'Thunder Belt', 'Tough Boots', 'Oracle']);
  expect(
    oneBoots(text)
      .split('\n')
      .filter((l) => /^\d/.test(l)),
  ).toEqual(['1. Rapid Boots', '2. Thunder Belt', '4. Oracle']);
});

// A new hero's top build can be three items long, with no item at the extra
// boots' slot to bring back, so the hero's other ranked builds fill it.
test('with the shown build too short, an item from other builds takes the extra boots line', () => {
  const text = answer(['Enchanted Talisman', 'Magic Boots', 'Lightning Truncheon', 'Glowing Wand', 'Dominance Ice', 'Tough Boots']);
  const shown = ['Enchanted Talisman', 'Lightning Truncheon', 'Glowing Wand'];
  const spares = ['Glowing Wand', 'Arcane Boots', 'Holy Crystal', 'Blood Wings'];
  expect(
    oneBoots(text, shown, spares)
      .split('\n')
      .filter((l) => /^\d/.test(l)),
  ).toEqual([
    '1. Enchanted Talisman',
    '2. Tough Boots',
    '3. Lightning Truncheon',
    '4. Glowing Wand',
    '5. Dominance Ice',
    '6. Holy Crystal',
  ]);
});

test('one pair of boots is left alone', () => {
  const text = answer(shown);
  expect(oneBoots(text, shown)).toBe(text);
});

// Gemini gave a mid-lane Dori Flame Hunter's Arcane Boots, which only a
// jungler can buy.
test('a hero outside the jungle gets its boots without the jungle blessing, notes included', () => {
  const text = "1. Enchanted Talisman\n2. Flame Hunter's Arcane Boots\nFlame Hunter's Arcane Boots: For Xavier";
  expect(laneBoots(text, 'mid')).toBe('1. Enchanted Talisman\n2. Arcane Boots\nArcane Boots: For Xavier');
});

test('a hero outside roam gets its boots without the roam blessing', () => {
  expect(laneBoots('1. Tough Boots - Encourage\n2. Rapid Boots- Conceal', 'gold')).toBe('1. Tough Boots\n2. Rapid Boots');
});

test('junglers and roamers keep their own blessing', () => {
  const jungle = "1. Ice Hunter's Tough Boots";
  const roam = '1. Tough Boots - Favor';
  expect(laneBoots(jungle, 'jungle')).toBe(jungle);
  expect(laneBoots(roam, 'roam')).toBe(roam);
});

// Asked for one or two, Gemini listed every physical enemy for Antique Cuirass.
test('a swapped item names two enemies at most', () => {
  const said = [
    '6. Winter Crown',
    'Winter Crown: Lancelot, Hayabusa, Balmond, Franco',
    'Tough Boots: Franco and Valir',
    'Emblem: Mage (Inspire, Wilderness Blessing, Impure Rage)',
    'Win condition: Keep distance, poke, and burst Hayabusa',
  ].join('\n');
  expect(twoFoes(said).split('\n')).toEqual([
    '6. Winter Crown',
    'Winter Crown: Lancelot and Hayabusa',
    'Tough Boots: Franco and Valir',
    'Emblem: Mage (Inspire, Wilderness Blessing, Impure Rage)',
    'Win condition: Keep distance, poke, and burst Hayabusa',
  ]);
});
