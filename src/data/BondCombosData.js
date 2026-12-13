import { deepFreeze } from './DataUtils.js';

/**
 * Tactical Bond Combos (Hợp Kích Liên Chiêu) between lore-bonded companions.
 * Triggered automatically in combat when either partner casts an Ultimate while
 * the other partner is alive, not stunned, has >= 60% energy, and the combo is off cooldown.
 */
export const BOND_COMBOS = deepFreeze([
  {
    id: 'hanh_duong_dong_tam',
    name: 'Hành Đường Đồng Tâm',
    pair: ['companion_01', 'companion_08'],
    primary: '#d97724',
    secondary: '#e04f5f',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'front_enemy',
    areaRadius: 1,
    dmgType: 'physical',
    dmgMultiplier: 1.35,
    allyEffects: [{ type: 'haste', ratio: 0.2, duration: 4 }],
    enemyEffects: [{ type: 'knockback', destination: 'enemy_back_row' }],
    description:
      'Bổng ảnh hợp kích hàng trước (135% sát thương), đẩy lùi địch và tăng 20% tốc độ toàn đội trong 4 giây.'
  },
  {
    id: 'thai_cuc_y_tam',
    name: 'Thái Cực Y Tâm',
    pair: ['companion_02', 'companion_03'],
    primary: '#1d7a5c',
    secondary: '#7ce8c8',
    cooldown: 11,
    partnerEnergyCost: 30,
    targetType: 'all_allies',
    dmgType: 'magical',
    dmgMultiplier: 0,
    allyEffects: [
      { type: 'heal', scalingStat: 'magicalAtk', multiplier: 1.3 },
      { type: 'shield', maxHpRatio: 0.14, duration: 4.5 },
      { type: 'cleanse' }
    ],
    enemyEffects: [],
    description:
      'Dựng kết giới âm dương hồi máu (130% nội công), ban khiên 14% sinh lực và giải hiệu ứng xấu cho toàn đội.'
  },
  {
    id: 'thien_la_dia_vong',
    name: 'Thiên La Địa Võng',
    pair: ['companion_04', 'companion_14'],
    primary: '#5aa63c',
    secondary: '#9b5de5',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'lowest_hp_enemy',
    areaRadius: 1,
    dmgType: 'physical',
    dmgMultiplier: 1.25,
    allyEffects: [],
    enemyEffects: [
      { type: 'poison', stacks: 2, duration: 5 },
      { type: 'attack_down', ratio: 0.22, duration: 4 }
    ],
    description:
      'Bão ám khí kịch độc nổ diện rộng (125% sát thương), cộng 2 tầng Độc và giảm 22% công địch trong 4 giây.'
  },
  {
    id: 'kim_cang_ho_phap',
    name: 'Kim Cang Hộ Pháp',
    pair: ['companion_05', 'companion_13'],
    primary: '#d49a2a',
    secondary: '#f6d365',
    cooldown: 11,
    partnerEnergyCost: 30,
    targetType: 'front_enemy',
    areaRadius: 1,
    dmgType: 'physical',
    dmgMultiplier: 1.2,
    allyEffects: [{ type: 'shield', maxHpRatio: 0.18, duration: 5, selfPairOnly: true }],
    enemyEffects: [{ type: 'stun', duration: 1.6 }],
    description:
      'Kim Chung chấn địa gây 120% sát thương, làm Choáng hàng trước địch 1,6 giây và ban khiên 18% máu cho song tướng.'
  },
  {
    id: 'cam_kiem_giao_hoa',
    name: 'Cầm Kiếm Giao Hòa',
    pair: ['companion_07', 'companion_12'],
    primary: '#3c8ce7',
    secondary: '#8ec5fc',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'backline_enemy',
    areaRadius: 1,
    dmgType: 'magical',
    dmgMultiplier: 1.45,
    allyEffects: [],
    enemyEffects: [
      { type: 'magical_defense_down', ratio: 0.28, duration: 4 },
      { type: 'silence', duration: 2.0 }
    ],
    description:
      'Sóng âm kiếm khí xuyên hậu tuyến (145% nội công), giảm 28% kháng phép và Câm Lặng địch 2 giây.'
  },
  {
    id: 'tinh_tam_tra_dao',
    name: 'Tịnh Tâm Trà Đạo',
    pair: ['companion_09', 'companion_11'],
    primary: '#2e9e6f',
    secondary: '#f4c261',
    cooldown: 11,
    partnerEnergyCost: 30,
    targetType: 'all_allies',
    dmgType: 'magical',
    dmgMultiplier: 0,
    allyEffects: [
      { type: 'energy_restore', amount: 25 },
      { type: 'crit_up', ratio: 0.2, duration: 5 }
    ],
    enemyEffects: [],
    description:
      'Hương trà thanh tâm hồi 25 nộ khí và tăng 20% tỷ lệ bạo kích cho toàn đội trong 5 giây.'
  },
  {
    id: 'bach_bo_truy_phong',
    name: 'Bách Bộ Truy Phong',
    pair: ['companion_10', 'companion_15'],
    primary: '#c44536',
    secondary: '#f2a65a',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'lowest_hp_enemy',
    areaRadius: 0,
    dmgType: 'physical',
    dmgMultiplier: 1.65,
    allyEffects: [],
    enemyEffects: [
      { type: 'bleed', duration: 4 },
      { type: 'slow', ratio: 0.25, duration: 3.5 }
    ],
    description:
      'Loạt tiễn ảnh truy sát mục tiêu yếu nhất (165% sát thương), gây Chảy Máu 4 giây và Làm Chậm 25%.'
  },
  {
    id: 'vo_cuc_tuy_kiem',
    name: 'Vô Cực Túy Kiếm',
    pair: ['companion_19', 'companion_20'],
    primary: '#d43f3a',
    secondary: '#f4c542',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'lowest_hp_enemy',
    areaRadius: 1,
    dmgType: 'physical',
    dmgMultiplier: 1.85,
    allyEffects: [{ type: 'lifesteal_up', ratio: 0.35, duration: 5, selfPairOnly: true }],
    enemyEffects: [{ type: 'physical_defense_down', ratio: 0.25, duration: 4 }],
    description:
      'Song tuyệt SSR chém liên hoàn 185% sát thương diện rộng, phá 25% giáp địch và tăng 35% hút máu cho song tướng.'
  },
  {
    id: 'lac_hong_thien_huong',
    name: 'Lạc Hồng Thiên Hương',
    pair: ['companion_48', 'companion_49'],
    primary: '#c92a2a',
    secondary: '#ffd166',
    cooldown: 12,
    partnerEnergyCost: 30,
    targetType: 'all_enemies',
    dmgType: 'magical',
    dmgMultiplier: 1.35,
    allyEffects: [
      { type: 'heal', scalingStat: 'magicalAtk', multiplier: 1.1 },
      { type: 'shield', maxHpRatio: 0.15, duration: 4.5 }
    ],
    enemyEffects: [{ type: 'stun', duration: 1.4 }],
    description:
      'Long Phụng hòa minh giáng 135% sát thương và Choáng 1,4 giây toàn địch, đồng thời hồi máu và ban khiên 15% cho toàn đội.'
  },
  {
    id: 'truong_son_nguyet_anh',
    name: 'Trường Sơn Nguyệt Ảnh',
    pair: ['companion_50', 'companion_57'],
    primary: '#38bdf8',
    secondary: '#e0f2fe',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'lowest_hp_enemy',
    areaRadius: 1,
    dmgType: 'magical',
    dmgMultiplier: 1.65,
    allyEffects: [],
    enemyEffects: [{ type: 'freeze', duration: 1.8 }],
    description:
      'Hàn Nguyệt Trảm Sơn quét kiếm khí băng giá (165% sát thương diện rộng) và Đóng Băng mục tiêu 1,8 giây.'
  },
  {
    id: 'kim_cang_thien_am',
    name: 'Kim Cang Thiên Âm',
    pair: ['companion_59', 'companion_60'],
    primary: '#e6a817',
    secondary: '#52c4a0',
    cooldown: 12,
    partnerEnergyCost: 30,
    targetType: 'all_allies',
    dmgType: 'magical',
    dmgMultiplier: 0,
    allyEffects: [
      { type: 'shield', maxHpRatio: 0.2, duration: 5 },
      { type: 'energy_restore', amount: 30 }
    ],
    enemyEffects: [{ type: 'silence', duration: 2.2, targetBackline: true }],
    description:
      'Phạm Âm Kim Chung dựng khiên 20% máu và hồi 30 nộ khí toàn đội, đồng thời Câm Lặng hàng sau địch 2,2 giây.'
  },
  {
    id: 'yen_vu_phong_tran',
    name: 'Yên Vũ Phong Trần',
    pair: ['companion_45', 'companion_46'],
    primary: '#6c5ce7',
    secondary: '#00cec9',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'lowest_hp_enemy',
    areaRadius: 0,
    dmgType: 'physical',
    dmgMultiplier: 1.55,
    allyEffects: [{ type: 'haste', ratio: 0.18, duration: 4, selfPairOnly: true }],
    enemyEffects: [
      { type: 'physical_defense_down', ratio: 0.3, duration: 4 },
      { type: 'bleed', duration: 4 }
    ],
    description:
      'Mưa Khói Đoạt Mệnh tập kích mục tiêu yếu nhất (155% sát thương), phá 30% giáp, gây Chảy Máu và tăng tốc song tướng.'
  }
]);

export function getActiveBondCombos(templateIds = []) {
  const set = new Set(templateIds);
  return BOND_COMBOS.filter((c) => set.has(c.pair[0]) && set.has(c.pair[1]));
}

export function getPotentialBondCombos(activeIds = [], unlockedIds = []) {
  const active = new Set(activeIds);
  const unlocked = new Set(unlockedIds);
  return BOND_COMBOS.filter((c) => {
    const hasA = active.has(c.pair[0]);
    const hasB = active.has(c.pair[1]);
    if (hasA === hasB) return false;
    const missing = hasA ? c.pair[1] : c.pair[0];
    return unlocked.size === 0 || unlocked.has(missing);
  }).map((c) => {
    const presentId = active.has(c.pair[0]) ? c.pair[0] : c.pair[1];
    const missingId = presentId === c.pair[0] ? c.pair[1] : c.pair[0];
    return { combo: c, presentId, missingId };
  });
}
