import test from 'node:test';
import assert from 'node:assert/strict';
import { DAI_VIET_BY_ID, DAI_VIET_QUESTS } from '../src/data/DaiVietStoryData.js';
import { resolveEnemyFactionId } from '../src/data/EnemyFactionsData.js';

test('v9.10.13: Chapter 1 has exactly 5 organic battles with distinct, logical motives and factions', () => {
  const ch1Battles = DAI_VIET_QUESTS.filter((q) => q.chapter === 1 && q.kind === 'battle');
  assert.deepEqual(
    ch1Battles.map((q) => q.id),
    ['D01H06', 'D01H10', 'D01H14', 'D01H17', 'D01H19'],
    'Ch 1 should only have the 5 organic battles (D01H06 first MMA fight, D01H10 mountain thugs, D01H14 Hac Anh scouts, D01H17 Ngu Vien breathing drill, D01H19 mountain ambush boss)'
  );
  assert.equal(DAI_VIET_BY_ID.D01H04.kind, 'story');
  assert.equal(DAI_VIET_BY_ID.D01H08.kind, 'story');
  assert.equal(DAI_VIET_BY_ID.D01H12.kind, 'story');

  assert.equal(resolveEnemyFactionId({ chapter: 1, quest: DAI_VIET_BY_ID.D01H06 }), 'van_loi');
  assert.equal(resolveEnemyFactionId({ chapter: 1, quest: DAI_VIET_BY_ID.D01H10 }), 'son_tac');
  assert.equal(resolveEnemyFactionId({ chapter: 1, quest: DAI_VIET_BY_ID.D01H14 }), 'hac_anh');
  assert.equal(resolveEnemyFactionId({ chapter: 1, quest: DAI_VIET_BY_ID.D01H17 }), 'ngu_vien');
  assert.equal(resolveEnemyFactionId({ chapter: 1, quest: DAI_VIET_BY_ID.D01H19 }), 'hac_anh');
});

test('v9.10.13: key emotional, peaceful, and epilogue scenes across Ch 2-24 are restored to story (not forced battles)', () => {
  const restoredToStory = [
    'D02H07', 'D02H14', 'D02H16',
    'D03H03', 'D03H16',
    'D05H02', 'D05H09',
    'D06H02', 'D06H07',
    'D07H06',
    'D08H02', 'D08H07', 'D08H14', 'D08H16',
    'D09H16',
    'D12H02',
    'D14H06',
    'D15H16', 'D16H02', 'D16H14',
    'D17H02', 'D19H02', 'D20H16',
    'D23H02', 'D23H13', 'D23H17',
    'D24H06', 'D24H08', 'D24H11', 'D24H17',
  ];
  for (const id of restoredToStory) {
    assert.equal(DAI_VIET_BY_ID[id].kind, 'story', `${id} ("${DAI_VIET_BY_ID[id].title}") must be a story scene, not a forced battle`);
  }
  assert.equal(DAI_VIET_QUESTS.filter((q) => q.chapter === 23 && q.kind === 'battle').length, 1, 'Ch 23 should have only 1 battle (D23H14)');
  assert.equal(DAI_VIET_QUESTS.filter((q) => q.chapter === 24 && q.kind === 'battle').length, 1, 'Ch 24 should have only 1 battle (D24H14)');
});

test('v9.10.15: zero generic boilerplate Người kể filler lines remain across all story episodes', () => {
  const banned = [
    'Không khí lắng xuống một nhịp khi mọi người khép lại bước này:',
    'Sau cuộc trao đổi thẳng thắn, cả nhóm kịp xâu chuỗi lại đầu mối để chuẩn bị cho chặng tiếp theo.',
    'Khoảng nghỉ ngắn giữa hành trình giúp ai nấy nhìn rõ hơn điều mình cần giữ vững phía trước.',
    'Dứt lời, mọi người thu dọn hành trang trong im lặng, giữ chắc mục tiêu vừa chốt.'
  ];
  for (const q of DAI_VIET_QUESTS) {
    for (const [spk, txt] of (q.lines || [])) {
      if (spk !== 'Người kể') continue;
      for (const b of banned) {
        assert.ok(!String(txt).includes(b), `Unexpected boilerplate filler in ${q.id}: ${txt}`);
      }
    }
  }
});

test('v9.10.16: D01H14 Hắc Ảnh Minh battle/aftermath has no Hà Lập or Vạn Lợi bleed and D01H17 matches sparring', () => {
  const q14 = DAI_VIET_QUESTS.find((q) => q.id === 'D01H14');
  const txt14 = [...(q14.lines || []), ...(q14.aftermath || [])].map((l) => `${l[0]}: ${l[1]}`).join('\n');
  assert.doesNotMatch(txt14, /Hà Lập|Vạn Lợi/);
  assert.match(txt14, /Hắc Ảnh/);

  const q17 = DAI_VIET_QUESTS.find((q) => q.id === 'D01H17');
  const af17 = (q17.aftermath || []).map((l) => l[1]).join(' ');
  assert.doesNotMatch(af17, /thám tử áo đen/);
  assert.match(af17, /đối luyện|kiếm gỗ/);
});
