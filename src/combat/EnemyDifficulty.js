/**
 * Tactical grind-oriented difficulty curve (V8.1, ceiling 2.20).
 * Starts forgiving for 3-slot Chapter 1 (0.78), scales smoothly with
 * progressive slot unlocks (3->4->5->6) and rewards gear refine,
 * 65 Signature Weapons (1★–5★), formations, and camp buffs in endgame.
 */
const CHAPTER_CURVE = Object.freeze([
  { end: 1, power: 0.78 },
  { end: 2, power: 0.92 },
  { end: 4, power: 1.08 },
  { end: 6, power: 1.28 },
  { end: 10, power: 1.54 },
  { end: 14, power: 1.78 },
  { end: 17, power: 1.94 },
  { end: 20, power: 2.08 },
  { end: 22, power: 2.14 },
  { end: 24, power: 2.20 }
]);
export function campaignEnemyMultiplier(chapter) {
  if (!Number.isInteger(chapter) || chapter < 1) return 1;
  return CHAPTER_CURVE.find((t) => chapter <= t.end)?.power ?? 2.20;
}

const SCALABLE_STATS = Object.freeze([
  'maxHp', 'hp', 'physicalAtk', 'magicalAtk', 'physicalDef', 'magicalDef'
]);
export function scaleEnemyStats(unit, multiplier = 1) {
  if (!unit || unit.team !== 'enemy' || unit.missionAsset) return unit;
  if (!Number.isFinite(multiplier) || multiplier <= 0)
    throw new RangeError('Hệ số sức mạnh địch không hợp lệ');
  const previous = unit.enemyStatMultiplier ?? 1;
  if (previous === multiplier) return unit;
  const ratio = multiplier / previous;
  for (const key of SCALABLE_STATS) {
    if (Number.isFinite(unit.stats?.[key])) unit.stats[key] *= ratio;
  }
  unit.enemyStatMultiplier = multiplier;
  return unit;
}

export function modeEnemyMultiplier(mode, chapter) {
  const base = campaignEnemyMultiplier(chapter);
  switch (mode) {
    case 'practice': return Number((base * 0.92).toFixed(4));
    case 'arena': return Number((base * 0.98).toFixed(4));
    case 'escort': return Number((base * 0.94).toFixed(4));
    case 'dungeon': return Number((base * 0.88).toFixed(4));
    case 'chapterBoss': return Number((base * 1.12).toFixed(4));
    case 'main': return base;
    default: return base;
  }
}
