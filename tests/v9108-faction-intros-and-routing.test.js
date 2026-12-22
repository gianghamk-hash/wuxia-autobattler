import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DAI_VIET_QUESTS } from '../src/data/DaiVietStoryData.js';
import { ENEMY_FACTIONS, resolveEnemyFactionId } from '../src/data/EnemyFactionsData.js';

const questById = (id) => DAI_VIET_QUESTS.find((q) => q.id === id);
const questText = (q) => [
  q?.title ?? '',
  q?.objectiveText ?? '',
  ...(q?.lines ?? []).map((l) => (Array.isArray(l) ? `${l[0]}: ${l[1]}` : String(l))),
  ...(q?.fullLines ?? []).map((l) => (Array.isArray(l) ? `${l[0]}: ${l[1]}` : String(l)))
].join('\n');

test('v9.10.8: every opposing faction is mentioned in story before or at its first battle', () => {
  const patterns = {
    van_loi: /vạn lợi|đỗ mậu|hà lập|trịnh nghiêm/i,
    hac_anh: /hắc ảnh|trăng khuyết|thiết diện|ảnh sứ/i,
    huyet_sat: /huyết sát|độc lệ/i,
    bac_trieu: /bắc triều|thiết kỵ|cao lệ|quân bắc/i,
    son_tac: /sơn tặc|lục lâm|thảo khấu|hải tặc/i,
    ngu_vien: /ngũ viện|ngũ đại võ viện/i
  };

  for (const [fid, regex] of Object.entries(patterns)) {
    let firstMention = null;
    let firstBattle = null;
    for (const q of DAI_VIET_QUESTS) {
      if (!firstMention && regex.test(questText(q))) {
        firstMention = { ch: q.chapter, ep: q.episode, id: q.id };
      }
      if ((q.kind === 'battle' || q.boss) && !firstBattle) {
        const resolved = resolveEnemyFactionId({
          chapter: q.chapter,
          quest: q,
          bossId: typeof q.boss === 'string' ? q.boss : null
        });
        if (resolved === fid) {
          firstBattle = { ch: q.chapter, ep: q.episode, id: q.id };
        }
      }
    }
    assert.ok(firstMention, `Faction ${fid} must be mentioned in story`);
    if (firstBattle) {
      const beforeOrAt =
        firstMention.ch < firstBattle.ch ||
        (firstMention.ch === firstBattle.ch && firstMention.ep <= firstBattle.ep);
      assert.equal(
        beforeOrAt,
        true,
        `Faction ${fid} battled at ${firstBattle.id} before first mention at ${firstMention.id}`
      );
    }
  }
});

test('v9.10.8: canonical uniform and origin introductions are present and consistent across debut chapters', () => {
  // Vạn Lợi: uniform in Ch1 H4 & Ch5 H4, origin in Ch1 H7
  const d01h04 = questText(questById('D01H04'));
  assert.match(d01h04, /áo gấm nâu đồng viền chỉ vàng/i);
  assert.match(d01h04, /đồng tiền cổ/i);

  const d05h04 = questText(questById('D05H04'));
  assert.match(d05h04, /áo gấm nâu đồng viền chỉ vàng/i);
  assert.doesNotMatch(d05h04, /hộ vệ áo đen của Vạn Lợi/i);

  // Hắc Ảnh Minh: origin + uniform at first mention Ch1 H8, recognition (not re-asking) at Ch1 H13
  const d01h08 = questText(questById('D01H08'));
  assert.match(d01h08, /tàn dư tà giáo Bắc vực hai mươi năm trước/i);
  assert.match(d01h08, /Trăng Khuyết Đỏ/i);

  const d01h13 = questText(questById('D01H13'));
  assert.doesNotMatch(d01h13, /Hắc Ảnh Minh là phe nào\?/i);

  // Lục Lâm / Sơn Tặc: origin + uniform at Ch3 H7
  const d03h07 = questText(questById('D03H07'));
  assert.match(d03h07, /áo vải thô nâu đất/i);
  assert.match(d03h07, /khăn rằn đỏ nâu/i);

  // Huyết Sát Giáo: unified name, origin + uniform + đồng môn link at Ch3 H13
  const d03h13 = questText(questById('D03H13'));
  assert.match(d03h13, /Huyết Sát Giáo/i);
  assert.match(d03h13, /huyết bào đỏ sẫm/i);
  assert.match(d03h13, /đồng môn đoạn tuyệt/i);
  assert.doesNotMatch(d03h13, /Huyết Sát Đường/i);

  // Thiết Kỵ Bắc Triều: origin + uniform at Ch7 H8 & Ch15 H2
  const d07h08 = questText(questById('D07H08'));
  assert.match(d07h08, /Thiết Kỵ Bắc Triều/i);
  assert.match(d07h08, /giáp sắt xanh thép/i);
  assert.match(d07h08, /cờ hiệu đầu lang/i);

  const d15h02 = questText(questById('D15H02'));
  assert.match(d15h02, /giáp sắt xanh thép/i);
  assert.doesNotMatch(d15h02, /lính mặc giáp sắt đen/i);

  // Zero leftover inconsistent "Huyết Sát Đường" in StoryWorldBible / SideActivitiesData
  assert.doesNotMatch(fs.readFileSync('src/data/StoryWorldBible.js', 'utf8'), /Huyết Sát Đường/);
  assert.doesNotMatch(fs.readFileSync('src/data/SideActivitiesData.js', 'utf8'), /Huyết Sát Đường/);
});

test('v9.10.8: resolveEnemyFactionId aligns battle factions with story episodes', () => {
  const expected = [
    ['D01H04', 'van_loi'],
    ['D01H06', 'van_loi'],
    ['D01H08', 'hac_anh'],
    ['D01H14', 'hac_anh'],
    ['D01H19', 'hac_anh'],
    ['D03H03', 'ngu_vien'],
    ['D03H05', 'ngu_vien'],
    ['D03H07', 'son_tac'],
    ['D03H13', 'huyet_sat'],
    ['D06H16', 'huyet_sat'],
    ['D10H02', 'van_loi'],
    ['D10H19', 'bac_trieu'],
    ['D14H04', 'ngu_vien'],
    ['D15H02', 'bac_trieu'],
    ['D21H11', 'huyet_sat'],
    ['D27H04', 'son_tac']
  ];

  for (const [id, want] of expected) {
    const q = questById(id);
    assert.ok(q, `Quest ${id} exists`);
    const got = resolveEnemyFactionId({ chapter: q.chapter, quest: q });
    assert.equal(got, want, `${id} ("${q.title}") expected ${want}, got ${got}`);
  }

  // Boss doc_le vs Độc Lệ Tôn Sứ disambiguation
  assert.equal(resolveEnemyFactionId({ chapter: 18, bossId: 'doc_le', unitName: 'Cao Lệ' }), 'bac_trieu');
  assert.equal(resolveEnemyFactionId({ chapter: 5, bossId: 'doc_le', unitName: 'Độc Lệ Tôn Sứ' }), 'huyet_sat');
  assert.ok(ENEMY_FACTIONS.huyet_sat && ENEMY_FACTIONS.bac_trieu);
});
