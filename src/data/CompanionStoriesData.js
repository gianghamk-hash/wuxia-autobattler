import { COMPANIONS, COMPANIONS_BY_ID } from './CompanionsData.js';
import { DAI_VIET_CAST_BY_ID } from './DaiVietCast.js';
import { CHARACTER_ARCS } from './CompanionMemories.js';
import { BOND_COMBOS } from './BondCombosData.js';
import { SIGNATURE_WEAPONS_BY_OWNER, signaturePassiveDescription } from './SignatureWeaponsData.js';

const SECT_LABELS = {
  ThieuLam: 'Thiếu Lâm Cổ Tự',
  VoDang: 'Võ Đang Đạo Quán',
  CaiBang: 'Cái Bang Giang Hồ',
  NgaMi: 'Nga Mi Dược Cốc',
  DuongMon: 'Đường Môn Cơ Quan',
  TuDo: 'Giang Hồ Tự Do'
};

const SECT_ORIGINS = {
  ThieuLam: 'dưới mái chuông cổ trầm mặc giữa núi rừng Đại Việt, nơi từng nhịp kinh kệ hòa cùng tiếng luyện quyền sớm mai',
  VoDang: 'trên đỉnh mây phủ sương sớm, nơi kiếm ý và đạo tâm được rèn giũa qua từng đường Thái Cực trầm tĩnh',
  CaiBang: 'giữa bến nước, quán rượu và những ngả đường bụi gió, nơi nghĩa khí được đo bằng bát cơm sẻ nửa lúc hoạn nạn',
  NgaMi: 'bên thung lũng hương thảo và suối trong, nơi y thuật cứu người luôn song hành cùng kiếm pháp hộ tâm',
  DuongMon: 'trong xưởng cơ quan ẩn sâu sau rặng trúc, nơi từng mũi ngân châm và bánh răng đồng đều đòi hỏi sự chuẩn xác tuyệt đối',
  TuDo: 'trên vạn dặm sông núi không thuộc môn phái nào, lấy chữ tín và bản lĩnh tự thân làm chốn nương tựa'
};

export const STORY_CHAPTER_REWARDS = Object.freeze([
  { affinity: 0, silver: 20, ore: 0, label: 'Mở khi chiêu mộ' },
  { affinity: 30, silver: 35, ore: 1, label: 'Mở ở 30 Duyên phận' },
  { affinity: 60, silver: 50, ore: 2, label: 'Mở ở 60 Duyên phận' }
]);

const ARC_BY_ID = Object.fromEntries(CHARACTER_ARCS.map((a) => [a.id, a]));
const PARTNER_BY_ID = {};
for (const combo of BOND_COMBOS) {
  const [a, b] = combo.pair;
  PARTNER_BY_ID[a] = { partnerId: b, comboName: combo.name };
  PARTNER_BY_ID[b] = { partnerId: a, comboName: combo.name };
}

function resolveName(id) {
  return DAI_VIET_CAST_BY_ID[id]?.name ?? COMPANIONS_BY_ID[id]?.name ?? id;
}

function buildStoryFor(c) {
  const dv = DAI_VIET_CAST_BY_ID[c.id];
  const arc = ARC_BY_ID[c.id];
  const weapon = SIGNATURE_WEAPONS_BY_OWNER[c.id];
  const bond = PARTNER_BY_ID[c.id];
  const name = dv?.name ?? c.name;
  const roleDesc = dv?.role ?? c.title ?? 'Hiệp khách giang hồ';
  const sectName = SECT_LABELS[c.sect] ?? 'Giang Hồ';
  const origin = SECT_ORIGINS[c.sect] ?? SECT_ORIGINS.TuDo;
  const partnerName = bond ? resolveName(bond.partnerId) : 'các huynh đệ trong đội';
  const comboName = bond?.comboName ?? 'Đồng Tâm Hiệp Lực';
  const weaponName = weapon?.name ?? 'Binh khí tùy thân';
  const weaponType = weapon?.weaponType ?? 'binh khí';
  const passiveName = weapon?.passive?.name ?? 'Hộ Tâm Quyết';
  const passiveText = weapon ? signaturePassiveDescription(weapon, 1) : '';
  const arcTitle = arc?.title ?? 'Dấu chân giang hồ';
  const arcTurn = arc?.turn ?? `${name} từng giữ một lời hứa cũ chưa thể trọn vẹn giữa thời buổi loạn lạc.`;
  const bioLine = c.backstory ? `${c.backstory} ` : '';

  return Object.freeze({
    companionId: c.id,
    name,
    chapters: Object.freeze([
      Object.freeze({
        index: 0,
        title: `Hồi I · Cơ Duyên Gặp Gỡ`,
        subtitle: `Xuất thân ${sectName}`,
        affinityRequired: 0,
        reward: STORY_CHAPTER_REWARDS[0],
        text: `${name} vốn trưởng thành ${origin}. ${bioLine}Trong mắt người ngoài, ${name} được biết đến với danh xưng "${roleDesc}" — ít nói về quá khứ, chỉ lấy hành động thực tế trước hiểm nguy làm thước đo. Ngày đầu đặt chân vào doanh trại cùng bạn, ${name} không hẹn thề hoa mỹ, chỉ lặng lẽ đặt ${weaponType} xuống bàn trà và nói một câu gọn lỏn: "Đường còn dài, cứ để ta đi cùng một đoạn xem lòng người ra sao."`
      }),
      Object.freeze({
        index: 1,
        title: `Hồi II · ${arcTitle}`,
        subtitle: 'Khúc mắc chưa kể',
        affinityRequired: 30,
        reward: STORY_CHAPTER_REWARDS[1],
        text: `Đêm cắm trại sau trận giao tranh ác liệt, khi ánh lửa chỉ còn le lói, ${name} mới mở lòng về nỗi niềm giấu kín bao năm: ${arcTurn} Chính những lần kề vai sát cánh bên ${partnerName} khi cùng thi triển tuyệt chiêu hợp kích «${comboName}» đã giúp ${name} nhận ra rằng: gánh nặng giang hồ không thể một mình ôm trọn, mà cần có người tin cậy đứng sau lưng giữ nhịp.`
      }),
      Object.freeze({
        index: 2,
        title: `Hồi III · Bí Truyền «${weaponName}»`,
        subtitle: 'Lời thề & Bản Mệnh Thần Binh',
        affinityRequired: 60,
        reward: STORY_CHAPTER_REWARDS[2],
        text: `Khi tình nghĩa đã đạt mức tri kỷ, ${name} trao cho bạn xem trọn vẹn bí quyết vận khí của Bản Mệnh Thần Binh «${weaponName}» (${weaponType}). Thanh binh khí này vốn lưu giữ tâm pháp «${passiveName}» (${passiveText}), chỉ thực sự thức tỉnh khi chủ nhân không còn vướng bận sợ hãi hay oán thù cũ. Trước lúc lên đường bước vào những trận quyết chiến cuối cùng của Đại Việt, ${name} nâng chén rượu nhạt mỉm cười: "Từ nay về sau, sinh tử có nhau — chỉ cần ngươi còn giữ vững sơ tâm, ${weaponName} trong tay ta tuyệt không lùi nửa bước."`
      })
    ])
  });
}

export const COMPANION_STORIES_BY_ID = Object.freeze(
  Object.fromEntries(COMPANIONS.map((c) => [c.id, buildStoryFor(c)]))
);

export function getCompanionStory(companionId) {
  return COMPANION_STORIES_BY_ID[companionId] ?? null;
}
