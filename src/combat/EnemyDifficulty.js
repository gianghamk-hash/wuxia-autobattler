/**
 * Hardcore tactical difficulty curve (V8.2 — 2x Enemy Power, ceiling 4.40).
 * Every chapter demands active formation, gear upgrades, Signature Weapons,
 * and healing/tanking — enemies deal real damage from Chapter 1 onward.
 */
const CHAPTER_CURVE = Object.freeze([
  { end: 1, power: 1.56 },
  { end: 2, power: 1.84 },
  { end: 4, power: 2.16 },
  { end: 6, power: 2.56 },
  { end: 10, power: 3.08 },
  { end: 14, power: 3.56 },
  { end: 17, power: 3.88 },
  { end: 20, power: 4.16 },
  { end: 22, power: 4.28 },
  { end: 24, power: 4.40 }
]);
export function campaignEnemyMultiplier(chapter) {
  if (!Number.isInteger(chapter) || chapter < 1) return 1;
  return CHAPTER_CURVE.find((t) => chapter <= t.end)?.power ?? 4.40;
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
