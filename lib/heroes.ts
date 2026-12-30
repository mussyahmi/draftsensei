import type { Lane } from './draft';

// Mobile Legends: Bang Bang hero roster — 134 heroes (verified Dec 2026, with Dori from patch 2.2.38).
export const HEROES: string[] = [
  'Aamon', 'Akai', 'Aldous', 'Alice', 'Alpha', 'Alucard', 'Angela', 'Argus',
  'Arlott', 'Atlas', 'Aulus', 'Aurora', 'Badang', 'Balmond', 'Bane', 'Barats',
  'Baxia', 'Beatrix', 'Belerick', 'Benedetta', 'Brody', 'Bruno', 'Carmilla',
  'Cecilion', "Chang'e", 'Chip', 'Chou', 'Cici', 'Claude', 'Clint', 'Cyclops',
  'Diggie', 'Dori', 'Dyrroth', 'Edith', 'Esmeralda', 'Estes', 'Eudora', 'Fanny',
  'Faramis', 'Floryn', 'Franco', 'Fredrinn', 'Freya', 'Gatotkaca', 'Gloo',
  'Gord', 'Granger', 'Grock', 'Guinevere', 'Gusion', 'Hanabi', 'Hanzo',
  'Harith', 'Harley', 'Hayabusa', 'Helcurt', 'Hilda', 'Hirara', 'Hylos',
  'Irithel', 'Ixia', 'Jawhead', 'Johnson', 'Joy', 'Julian', 'Kadita', 'Kagura',
  'Kaja', 'Kalea', 'Karina', 'Karrie', 'Khaleed', 'Khufra', 'Kimmy',
  'Lancelot', 'Lapu-Lapu', 'Layla', 'Leomord', 'Lesley', 'Ling', 'Lolita',
  'Lukas', 'Lunox', 'Luo Yi', 'Lylia', 'Marcel', 'Martis', 'Masha', 'Mathilda',
  'Melissa', 'Minotaur', 'Minsitthar', 'Miya', 'Moskov', 'Nana', 'Natalia',
  'Natan', 'Nolan', 'Novaria', 'Obsidia', 'Odette', 'Paquito', 'Pharsa',
  'Phoveus', 'Popol and Kupa', 'Rafaela', 'Roger', 'Ruby', 'Saber', 'Selena',
  'Silvanna', 'Sora', 'Sun', 'Suyou', 'Terizla', 'Thamuz', 'Tigreal', 'Uranus',
  'Vale', 'Valentina', 'Valir', 'Vexana', 'Wanwan', 'X.Borg', 'Xavier',
  'Yi Sun-shin', 'Yin', 'Yu Zhong', 'Yve', 'Zetian', 'Zhask', 'Zhuxin',
  'Zilong',
];

// Where each hero usually goes. A starting guess only — change it on the chip
// when a draft puts someone somewhere else.
export const HERO_LANES: Record<string, Lane> = {
  'Aamon': 'jungle', 'Akai': 'roam', 'Aldous': 'exp', 'Alice': 'exp',
  'Alpha': 'jungle', 'Alucard': 'jungle', 'Angela': 'roam', 'Argus': 'exp',
  'Arlott': 'exp', 'Atlas': 'roam', 'Aulus': 'jungle', 'Aurora': 'mid',
  'Badang': 'roam', 'Balmond': 'jungle', 'Bane': 'jungle', 'Barats': 'exp',
  'Baxia': 'jungle', 'Beatrix': 'gold', 'Belerick': 'roam', 'Benedetta': 'exp',
  'Brody': 'gold', 'Bruno': 'gold', 'Carmilla': 'roam', 'Cecilion': 'mid',
  "Chang'e": 'mid', 'Chip': 'roam', 'Chou': 'exp', 'Cici': 'exp',
  'Claude': 'gold', 'Clint': 'gold', 'Cyclops': 'mid', 'Diggie': 'roam', 'Dori': 'mid',
  'Dyrroth': 'exp', 'Edith': 'exp', 'Esmeralda': 'exp', 'Estes': 'roam',
  'Eudora': 'mid', 'Fanny': 'jungle', 'Faramis': 'mid', 'Floryn': 'roam',
  'Franco': 'roam', 'Fredrinn': 'jungle', 'Freya': 'exp',
  'Gatotkaca': 'roam', 'Gloo': 'roam', 'Gord': 'mid', 'Granger': 'gold',
  'Grock': 'roam', 'Guinevere': 'exp', 'Gusion': 'jungle', 'Hanabi': 'gold',
  'Hanzo': 'jungle', 'Harith': 'gold', 'Harley': 'jungle', 'Hayabusa': 'jungle',
  'Helcurt': 'jungle', 'Hilda': 'roam', 'Hirara': 'jungle', 'Hylos': 'roam',
  'Irithel': 'gold', 'Ixia': 'gold', 'Jawhead': 'exp', 'Johnson': 'roam',
  'Joy': 'jungle', 'Julian': 'jungle', 'Kadita': 'mid', 'Kagura': 'mid',
  'Kaja': 'roam', 'Kalea': 'roam', 'Karina': 'jungle', 'Karrie': 'gold',
  'Khaleed': 'roam', 'Khufra': 'roam', 'Kimmy': 'mid', 'Lancelot': 'jungle',
  'Lapu-Lapu': 'exp', 'Layla': 'gold', 'Leomord': 'jungle', 'Lesley': 'gold',
  'Ling': 'jungle', 'Lolita': 'roam', 'Lukas': 'exp', 'Lunox': 'mid',
  'Luo Yi': 'mid', 'Lylia': 'mid', 'Marcel': 'roam', 'Martis': 'jungle',
  'Masha': 'exp', 'Mathilda': 'roam', 'Melissa': 'gold', 'Minotaur': 'roam',
  'Minsitthar': 'exp', 'Miya': 'gold', 'Moskov': 'gold', 'Nana': 'mid',
  'Natalia': 'jungle', 'Natan': 'gold', 'Nolan': 'jungle', 'Novaria': 'mid',
  'Obsidia': 'gold', 'Odette': 'mid', 'Paquito': 'exp', 'Pharsa': 'mid',
  'Phoveus': 'exp', 'Popol and Kupa': 'jungle', 'Rafaela': 'roam',
  'Roger': 'jungle', 'Ruby': 'exp', 'Saber': 'jungle', 'Selena': 'mid',
  'Silvanna': 'exp', 'Sora': 'exp', 'Sun': 'exp', 'Suyou': 'jungle',
  'Terizla': 'exp', 'Thamuz': 'exp', 'Tigreal': 'roam', 'Uranus': 'exp',
  'Vale': 'mid', 'Valentina': 'mid', 'Valir': 'mid', 'Vexana': 'mid',
  'Wanwan': 'gold', 'X.Borg': 'exp', 'Xavier': 'mid', 'Yi Sun-shin': 'jungle',
  'Yin': 'jungle', 'Yu Zhong': 'exp', 'Yve': 'mid', 'Zetian': 'mid',
  'Zhask': 'mid', 'Zhuxin': 'mid', 'Zilong': 'exp',
};

// The other lanes a hero is played in (Nov 2026). HERO_LANES, the first lane
// the game lists, is where a typed-in hero starts; suggestions draw on both.
export const HERO_OTHER_LANES: Partial<Record<string, Lane[]>> = {
  'Alice': ['jungle'],
  'Alpha': ['exp'],
  'Arlott': ['jungle'],
  'Aulus': ['exp'],
  'Badang': ['exp'],
  'Balmond': ['exp'],
  'Bane': ['exp'],
  'Barats': ['jungle'],
  'Baxia': ['roam'],
  'Benedetta': ['jungle'],
  'Chou': ['roam'],
  'Dyrroth': ['jungle'],
  'Edith': ['roam'],
  'Faramis': ['roam'],
  'Freya': ['jungle'],
  'Gatotkaca': ['exp'],
  'Gloo': ['exp'],
  'Grock': ['exp'],
  'Gusion': ['mid'],
  'Harith': ['mid'],
  'Harley': ['mid'],
  'Helcurt': ['roam'],
  'Hilda': ['exp'],
  'Jawhead': ['roam'],
  'Julian': ['exp'],
  'Khaleed': ['exp'],
  'Kimmy': ['gold'],
  'Lukas': ['jungle'],
  'Martis': ['exp'],
  'Minsitthar': ['roam'],
  'Natalia': ['roam'],
  'Popol and Kupa': ['gold'],
  'Roger': ['gold'],
  'Saber': ['roam'],
  'Selena': ['roam'],
  'Sora': ['jungle'],
  'Sun': ['jungle'],
  'Yin': ['exp'],
};

/** Every lane a hero is played in, its usual lane first. */
export const lanesOf = (hero: string): Lane[] =>
  HERO_LANES[hero] ? [HERO_LANES[hero], ...(HERO_OTHER_LANES[hero] ?? [])] : [];

/**
 * Whether two heroes can be on one team, each in a lane of their own. A hero
 * with no lanes known is given the benefit of the doubt.
 */
export const canShareTeam = (a: string, b: string) => {
  const one = lanesOf(a);
  const two = lanesOf(b);
  return !one.length || !two.length || one.some((x) => two.some((y) => x !== y));
};

/** Whether a hero is played in a lane, as its usual lane or another listed. */
export const playsLane = (hero: string, lane: Lane) =>
  HERO_LANES[hero] === lane || Boolean(HERO_OTHER_LANES[hero]?.includes(lane));
