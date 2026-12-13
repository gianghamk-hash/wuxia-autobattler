/**
 * Tactical difficulty curve across main campaign & all side modes.
 * Moderately challenging (+5% to +9% over legacy) so formations, synergies,
 * buffs/debuffs, and crowd control meaningfully decide close battles.
 */
const CHAPTER_CURVE = Object.freeze([
  { end: 2, power: 0.82 },
  { end: 6, power: 0.98 },
  { end: 10, power: 1.10 },
  { end: 14, power: 1.20 },
  { end: 17, power: 1.28 },
  { end: 20, power: 1.36 }
]);
export function campaignEnemyMultiplier(chapter) {
  if (!Number.isInteger(chapter) || chapter < 1) return 1;
  return CHAPTER_CURVE.find((t) => chapter <= t.end)?.power ?? 1.36;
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
    case 'practice': return Math.min(0.88, Number((base * 0.95).toFixed(4)));
    case 'arena': return Math.min(0.90, Number((base * 0.96).toFixed(4)));
    case 'escort': return Math.min(0.86, Number((base * 0.94).toFixed(4)));
    case 'dungeon': return Number((base * 0.86).toFixed(4));
    case 'chapterBoss': return Number((base * 0.96).toFixed(4));
    case 'main': return base;
    default: return base;
  }
}
