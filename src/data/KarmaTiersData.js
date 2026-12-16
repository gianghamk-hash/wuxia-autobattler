import { deepFreeze } from './DataUtils.js';

/**
 * 4-tier Nhân Nghĩa (Karma) reputation system.
 * Rewards players meaningfully for story choices across combat, economy, and companion affinity.
 */
export const KARMA_TIERS = deepFreeze([
  {
    tier: 1,
    minKarma: 0,
    name: 'Hiệp Khách Tập Sự',
    shortDesc: 'Chưa mở phúc lợi danh vọng (đạt 20 Nhân nghĩa để thăng bậc).',
    combatStatRatio: 0,
    heroStartEnergy: 0,
    rewardBonusRatio: 0,
    shopDiscountRatio: 0,
    giftAffinityBonus: 0
  },
  {
    tier: 2,
    minKarma: 20,
    name: 'Hành Hiệp Trượng Nghĩa',
    shortDesc: 'Toàn đội +3% Công & HP · +8% Bạc/XP cốt truyện · Giảm 10% giá tiệm.',
    combatStatRatio: 0.03,
    heroStartEnergy: 0,
    rewardBonusRatio: 0.08,
    shopDiscountRatio: 0.1,
    giftAffinityBonus: 0
  },
  {
    tier: 3,
    minKarma: 50,
    name: 'Nghĩa Khí Lừng Danh',
    shortDesc: 'Toàn đội +6% Công & HP · NV chính +15 Nộ đầu trận · +15% Bạc/XP · Giảm 20% giá tiệm · +1 Duyên tặng trà.',
    combatStatRatio: 0.06,
    heroStartEnergy: 15,
    rewardBonusRatio: 0.15,
    shopDiscountRatio: 0.2,
    giftAffinityBonus: 1
  },
  {
    tier: 4,
    minKarma: 100,
    name: 'Nhất Đại Hiệp Thánh',
    shortDesc: 'Toàn đội +10% Công & HP · NV chính +25 Nộ đầu trận · +25% Bạc/XP · Giảm 30% giá tiệm · +2 Duyên tặng trà.',
    combatStatRatio: 0.1,
    heroStartEnergy: 25,
    rewardBonusRatio: 0.25,
    shopDiscountRatio: 0.3,
    giftAffinityBonus: 2
  }
]);

export function getKarmaTier(karmaScore = 0) {
  const score = Number.isFinite(karmaScore) ? karmaScore : 0;
  let current = KARMA_TIERS[0];
  for (const tier of KARMA_TIERS) {
    if (score >= tier.minKarma) current = tier;
  }
  return current;
}

export function getNextKarmaTier(karmaScore = 0) {
  const score = Number.isFinite(karmaScore) ? karmaScore : 0;
  return KARMA_TIERS.find((t) => t.minKarma > score) ?? null;
}

export function choiceEffectBadge(choiceId, hasEncounter = false) {
  if (choiceId === 'tactic_flank') return 'Bọc Hậu: +12% Nộ đầu trận, +6% Né';
  if (choiceId === 'tactic_guard') return 'Thủ Vững: +10% Khiên đầu trận, +8% Phòng thủ';
  if (choiceId === 'continue' && hasEncounter) return 'Xung Phong: +8% Công toàn đội';
  if (choiceId === 'heart_wit') return 'Linh Hoạt: +8 Bạc giao hảo';
  if (choiceId === 'heart_cautious') return 'Thận Trọng: +2 Duyên đội xuất chiến';
  return '';
}

export function applyKarmaBonusToBattle(battle, karmaScore = 0) {
  const tier = getKarmaTier(karmaScore);
  if (!battle || (tier.combatStatRatio <= 0 && tier.heroStartEnergy <= 0)) return tier;
  const mult = 1 + tier.combatStatRatio;
  for (const u of battle.units) {
    if (u.team !== 'home') continue;
    if (tier.combatStatRatio > 0) {
      u.stats.maxHp = Math.round(u.stats.maxHp * mult);
      u.stats.hp = Math.round(u.stats.hp * mult);
      u.stats.physicalAtk *= mult;
      u.stats.magicalAtk *= mult;
    }
    if (u.id === 'hero' && tier.heroStartEnergy > 0) {
      u.energy = Math.min(u.maxEnergy ?? 100, (u.energy ?? 0) + tier.heroStartEnergy);
    }
  }
  return tier;
}
