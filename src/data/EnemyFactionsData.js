import { deepFreeze } from './DataUtils.js';

/**
 * 6 Distinct Opposing / Sparring Factions in Đại Việt Kỳ Hiệp Truyện (v9.10.3).
 * Each faction carries lore origin, uniform description, canvas color/filter palette,
 * geometric emblem type, and faction-specific troop titles for all 8 human archetypes.
 */
export const ENEMY_FACTIONS = deepFreeze({
  van_loi: {
    id: 'van_loi',
    portrait: 'assets/images/enemies/faction_van_loi.webp',
    spriteKey: 'faction_van_loi',
    name: 'Thương Hội Vạn Lợi (Vạn Lợi Hội)',
    shortTag: 'VẠN LỢI',
    emblem: 'coin',
    primary: '#c88a2e',
    accent: '#fde08d',
    dark: '#351f08',
    spriteFilter: 'sepia(0.36) saturate(1.48) hue-rotate(-10deg) brightness(1.03)',
    origin: 'Khởi nguồn là thương bang buôn muối và lúa gạo dọc bến sông Hồng, mười năm gần đây phất lên nhờ thầu kho lương triều đình dưới sự chống lưng ngầm của quan giám sát Trịnh Nghiêm. Bề ngoài hào phóng tài trợ hội võ, thực chất cho vay cắt cổ, thâu tóm bến đò và làm hậu cần tài chính cho Hắc Ảnh Minh.',
    uniform: 'Áo gấm nâu đồng viền chỉ vàng, đai lưng thêu ấn đồng tiền cổ vuông lỗ; hộ vệ mang giáp da nạm đồng sáng.',
    leaders: 'Trịnh Nghiêm (chống lưng), Đỗ Mậu (quản sự), Hà Lập (đội trưởng tuần đinh)',
    doctrine: 'Lấy tiền mua đao khách và tuần đinh tinh nhuệ, đánh đội hình bảo vệ hàng hóa và áp đảo quân số.',
    troopNames: {
      troop_spear: 'Tuần Đinh Vạn Lợi',
      troop_saber: 'Đao Khách Vạn Lợi',
      troop_archer: 'Cung Thủ Vạn Lợi',
      troop_medic: 'Dược Sư Vạn Lợi',
      troop_raider: 'Kỵ Sứ Vạn Lợi',
      troop_duelist: 'Kiếm Vệ Vạn Lợi',
      troop_heavy: 'Trọng Vệ Vạn Lợi',
      troop_shadow: 'Mật Thám Vạn Lợi'
    }
  },
  hac_anh: {
    id: 'hac_anh',
    portrait: 'assets/images/enemies/faction_hac_anh.webp',
    spriteKey: 'faction_hac_anh',
    name: 'Hắc Ảnh Minh',
    shortTag: 'HẮC ẢNH',
    emblem: 'crescent',
    primary: '#a61b34',
    accent: '#ff6b81',
    dark: '#140814',
    spriteFilter: 'saturate(1.25) contrast(1.15) brightness(0.82) hue-rotate(-16deg)',
    origin: 'Tổ chức sát thủ và tình báo ngầm tách ra từ tàn dư tà giáo Bắc vực hai mươi năm trước, nay quy phục làm cánh tay bóng tối cho Huyết Sát Tôn Giả. Chúng rải tai mắt khắp trà quán, bến đò và miếu hoang Đại Việt để ám sát nhân chứng, phá đường tiếp tế và săn lùng Mật Ấn Lôi Quang.',
    uniform: 'Hắc y bó sát viền đỏ huyết nguyệt, khăn đen che nửa mặt, vai áo và lệnh bài sắt khắc dấu Trăng Khuyết Đỏ.',
    leaders: 'Thiết Diện Quỷ (đại hộ pháp), Độc Lệ (độc sư), các Ảnh Sứ giấu mặt',
    doctrine: 'Tập kích đêm, ám tiễn tẩm độc, cắt đứt hậu tuyến và rút nhanh không để lại nhân chứng.',
    troopNames: {
      troop_spear: 'Hắc Ảnh Thương Sĩ',
      troop_saber: 'Hắc Ảnh Đao Khách',
      troop_archer: 'Hắc Ảnh Ám Tiễn',
      troop_medic: 'Hắc Ảnh Độc Y',
      troop_raider: 'Hắc Ảnh Đột Kích',
      troop_duelist: 'Hắc Ảnh Kiếm Ảnh',
      troop_heavy: 'Hắc Ảnh Thiết Vệ',
      troop_shadow: 'Hắc Ảnh Sát Thủ'
    }
  },
  huyet_sat: {
    id: 'huyet_sat',
    portrait: 'assets/images/enemies/faction_huyet_sat.webp',
    spriteKey: 'faction_huyet_sat',
    name: 'Huyết Sát Giáo',
    shortTag: 'HUYẾT SÁT',
    emblem: 'flame',
    primary: '#dc2626',
    accent: '#fca5a5',
    dark: '#280707',
    spriteFilter: 'sepia(0.28) saturate(2.05) hue-rotate(-32deg) contrast(1.12)',
    origin: 'Tà phái cực đoan do Huyết Sát Tôn Giả sáng lập ở vùng biên ải phương Bắc, tu luyện Huyết Sát Tâm Pháp — lấy tinh huyết đổi sức mạnh tức thời. Giáo phái đứng sau thao túng cả Hắc Ảnh Minh lẫn đường dây Vạn Lợi để đoạt Mật Ấn Lôi Quang và áp đặt luật kẻ mạnh lên võ lâm Đại Việt.',
    uniform: 'Huyết bào đỏ sẫm thêu văn hỏa huyết, giáp vai sắt đen nạm phù ấn đỏ rực.',
    leaders: 'Huyết Sát Tôn Giả (giáo chủ), Thiết Diện Quỷ, Độc Lệ',
    doctrine: 'Cuồng sát áp đảo, gây chảy máu và sát thương diện rộng bất chấp sinh mạng giáo đồ.',
    troopNames: {
      troop_spear: 'Huyết Sát Giáo Đồ',
      troop_saber: 'Huyết Đao Cuồng Sĩ',
      troop_archer: 'Huyết Tiễn Thủ',
      troop_medic: 'Huyết Dược Sư',
      troop_raider: 'Huyết Kỵ Sát Thủ',
      troop_duelist: 'Huyết Kiếm Sứ',
      troop_heavy: 'Huyết Giáp Hộ Pháp',
      troop_shadow: 'Huyết Ảnh Thích Khách'
    }
  },
  bac_trieu: {
    id: 'bac_trieu',
    portrait: 'assets/images/enemies/faction_bac_trieu.webp',
    spriteKey: 'faction_bac_trieu',
    name: 'Thiết Kỵ Bắc Triều (Quân Cao Lệ)',
    shortTag: 'BẮC TRIỀU',
    emblem: 'shield',
    primary: '#3b82f6',
    accent: '#cbd5e1',
    dark: '#0f1d36',
    spriteFilter: 'saturate(0.84) hue-rotate(178deg) contrast(1.12) brightness(0.95)',
    origin: 'Đạo quân tinh nhuệ phương Bắc do đại tướng Cao Lệ thống lĩnh. Lợi dụng lúc nội triều bất ổn và đường lương sông Hồng bị Vạn Lợi Hội rút ruột, đại quân Bắc triều tiến sát ải Chi Lăng với thiết giáp, chiến xa và nỏ liên châu hòng đánh sập phòng tuyến Đại Việt.',
    uniform: 'Giáp sắt xanh thép đồng bộ, mũ trụ có chóp sắt, áo choàng xanh thẫm viền bạc và cờ hiệu đầu lang.',
    leaders: 'Cao Lệ (Tổng soái Thiết Kỵ), các Hiệu úy tiền tuyến',
    doctrine: 'Kỷ luật thiết quân chặt chẽ, khiên binh dàn hàng trước bảo vệ nỏ liên châu và chiến xa công thành.',
    troopNames: {
      troop_spear: 'Thiết Kỵ Trường Thương',
      troop_saber: 'Bắc Triều Đao Phủ',
      troop_archer: 'Bắc Triều Nỏ Binh',
      troop_medic: 'Quân Y Bắc Triều',
      troop_raider: 'Thiết Kỵ Tiên Phong',
      troop_duelist: 'Bắc Triều Hiệu Úy',
      troop_heavy: 'Trọng Giáp Thiết Kỵ',
      troop_shadow: 'Trinh Sát Bắc Triều'
    }
  },
  son_tac: {
    id: 'son_tac',
    portrait: 'assets/images/enemies/faction_son_tac.webp',
    spriteKey: 'faction_son_tac',
    name: 'Lục Lâm & Sơn Tặc Bến Sông',
    shortTag: 'LỤC LÂM',
    emblem: 'bandana',
    primary: '#9a5b32',
    accent: '#f0c28b',
    dark: '#26150b',
    spriteFilter: 'sepia(0.26) saturate(1.12) brightness(0.94)',
    origin: 'Các toán thảo khấu đường đèo, cướp bến đò và hải tặc vùng vịnh hoạt động rải rác thời loạn. Nhiều toán bị Vạn Lợi Hội trả bạc ngầm để chặn cướp xe thuốc, quấy rối bến Chương Dương và gây hỗn loạn ven biển Vân Đồn.',
    uniform: 'Áo vải thô nâu đất, giáp da vá, khăn rằn đỏ nâu buộc trán hoặc cổ tay.',
    leaders: 'Các đầu lĩnh bến đò và trại cướp địa phương',
    doctrine: 'Phục kích bất ngờ ở đường hẹp, đánh nhanh cướp hàng rồi rút vào rừng núi.',
    troopNames: {
      troop_spear: 'Sơn Tặc Trường Thương',
      troop_saber: 'Thảo Khấu Đao Phủ',
      troop_archer: 'Sơn Tặc Cung Thủ',
      troop_medic: 'Lang Y Thảo Khấu',
      troop_raider: 'Kỵ Tặc Bến Đò',
      troop_duelist: 'Thảo Khấu Kiếm Sĩ',
      troop_heavy: 'Khiên Binh Lục Lâm',
      troop_shadow: 'Thám Tử Lục Lâm'
    }
  },
  ngu_vien: {
    id: 'ngu_vien',
    portrait: 'assets/images/enemies/faction_ngu_vien.webp',
    spriteKey: 'faction_ngu_vien',
    name: 'Đệ Tử Đối Luyện Ngũ Viện',
    shortTag: 'NGŨ VIỆN',
    emblem: 'lotus',
    primary: '#10b981',
    accent: '#a7f3d0',
    dark: '#072a20',
    spriteFilter: 'saturate(1.15) hue-rotate(96deg) brightness(1.04)',
    origin: 'Đệ tử năm đại võ viện Đại Việt (Hoa Lư, Tản Viên, Trúc Lâm, Vân Đồn, Thất Sơn) tham gia khảo hạch nhập môn, tỷ thí giao hữu và diễn tập đội hình.',
    uniform: 'Võ phục xanh ngọc viền trắng, đai lưng khắc ấn Ngũ Hành của võ viện.',
    leaders: 'Ngũ Vị Chưởng Môn và các Giám khảo võ viện',
    doctrine: 'Tỷ thí theo quy củ môn phái, rèn phối hợp ngũ hành và giữ chừng mực điểm đến là dừng.',
    troopNames: {
      troop_spear: 'Đệ Tử Thương Pháp',
      troop_saber: 'Đệ Tử Đao Pháp',
      troop_archer: 'Đệ Tử Tiễn Pháp',
      troop_medic: 'Đệ Tử Y Quán',
      troop_raider: 'Đệ Tử Khinh Công',
      troop_duelist: 'Đệ Tử Kiếm Pháp',
      troop_heavy: 'Đệ Tử Thiết Bích',
      troop_shadow: 'Đệ Tử Ám Khí'
    }
  }
});

export const ENEMY_FACTION_LIST = Object.freeze(Object.values(ENEMY_FACTIONS));

/**
 * Resolves the canonical enemy faction ID for a battle unit based on chapter, quest context,
 * drill mode, dungeon, or named boss identity.
 */
export function resolveEnemyFactionId({
  chapter = 1,
  drill = false,
  quest = null,
  dungeonId = null,
  bossId = null,
  unitName = ''
} = {}) {
  const id = String(bossId ?? '').toLowerCase();
  const title = `${quest?.title ?? ''} ${quest?.summary ?? ''} ${unitName ?? ''}`.toLowerCase();
  const ch = Math.max(1, Math.floor(Number(chapter) || 1));

  if (id === 'cao_le' || id === 'doc_le') return 'bac_trieu';
  if (id === 'huyet_sat') return 'huyet_sat';
  if (id === 'thiet_dien_quy') return ch >= 17 ? 'huyet_sat' : 'hac_anh';
  if (id === 'trinh_nghiem' || id === 'do_mau' || id === 'ha_lap') return 'van_loi';

  if (drill || ['duel', 'drill', 'breach'].includes(quest?.combatType)) return 'ngu_vien';

  if (title.includes('huyết sát')) return 'huyet_sat';
  if (title.includes('hắc ảnh') || title.includes('ám sát') || title.includes('trăng máu') || title.includes('bóng đen')) return 'hac_anh';
  if (title.includes('vạn lợi') || title.includes('hà lập') || title.includes('đỗ mậu') || title.includes('tuần đinh')) return 'van_loi';
  if (title.includes('cao lệ') || title.includes('thiết kỵ') || title.includes('bắc triều') || title.includes('chi lăng')) return 'bac_trieu';
  if (title.includes('sơn tặc') || title.includes('thảo khấu') || title.includes('hải tặc') || title.includes('cướp')) return 'son_tac';
  if (title.includes('đối luyện') || title.includes('khảo hạch') || title.includes('tỷ thí')) return 'ngu_vien';

  if (dungeonId) {
    return {
      phong_nha: 'hac_anh',
      u_minh: 'huyet_sat',
      yen_tu: 'ngu_vien',
      hoa_lu: 'bac_trieu',
      son_doong: 'huyet_sat'
    }[dungeonId] ?? 'hac_anh';
  }

  if (ch === 1) return (quest?.episode ?? 1) >= 15 ? 'hac_anh' : (quest?.episode ?? 1) <= 5 ? 'van_loi' : 'son_tac';
  if (ch === 2 || ch === 4) return 'ngu_vien';
  if (ch === 3) return 'hac_anh';
  if (ch >= 5 && ch <= 9) return ch === 6 ? 'hac_anh' : 'van_loi';
  if (ch === 10) return 'bac_trieu';
  if (ch === 11 || ch === 12) return 'hac_anh';
  if (ch === 13 || ch === 14 || ch === 18 || ch === 22) return 'bac_trieu';
  if (ch >= 15 && ch <= 23) return 'huyet_sat';
  if (ch === 24) return 'ngu_vien';
  if (ch === 27) return 'son_tac';
  return 'huyet_sat';
}

export function getEnemyFaction(factionId) {
  return ENEMY_FACTIONS[factionId] ?? ENEMY_FACTIONS.son_tac;
}
