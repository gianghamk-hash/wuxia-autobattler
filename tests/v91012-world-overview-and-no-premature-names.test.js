import test from 'node:test';
import assert from 'node:assert/strict';
import { DAI_VIET_BY_ID, DAI_VIET_QUESTS } from '../src/data/DaiVietStoryData.js';

test('v9.10.12: D01H16 provides complete 4-pillar world overview without spoiling later factions or villains', () => {
  const q = DAI_VIET_BY_ID.D01H16;
  const text = q.lines.map(([, t]) => t).join('\n');

  // 4 pillars covered
  assert.ok(text.includes('Đại Việt') && text.includes('thái bình') && text.includes('biên ải'), 'Must cover era & border tension');
  assert.ok(text.includes('giang hồ') && text.includes('Ngũ Đại Võ Viện'), 'Must cover current martial world & Five Academies');
  assert.ok(text.includes('chính phái') && text.includes('mặt tối'), 'Must cover orthodox vs shadow factions');
  assert.ok(text.includes('định kiến môn hộ') && text.includes('Mật Ấn Lôi Quang'), 'Must cover current core conflicts');

  // Strict anti-spoiler check: no unintroduced factions or hidden masterminds in Ch 1
  for (const forbidden of ['Huyết Sát', 'Bắc Triều', 'Cao Lệ', 'Trịnh Nghiêm', 'Thiết Diện Quỷ']) {
    assert.equal(text.includes(forbidden), false, `D01H16 must not prematurely spoil "${forbidden}"`);
  }
});

test('v9.10.12: Mai Tuoc, Thanh Lan, Ngo Sach, Bach Bo are introduced in dialogue before Tran Phong uses their names', () => {
  // Mai Tuoc not called by name by Tran Phong before D05H09
  const d05h05Phong = DAI_VIET_BY_ID.D05H05.lines.filter(([s]) => s === 'Trần Phong').map(([, t]) => t).join('\n');
  assert.equal(d05h05Phong.includes('Mai Tước'), false, 'Tran Phong must not call Mai Tuoc by name in D05H05 before D05H09 intro');

  // Thanh Lan introduced in D02H06 dialogue
  const d02h06Npc = DAI_VIET_BY_ID.D02H06.lines.filter(([s]) => s !== 'Người kể').map(([, t]) => t).join('\n');
  assert.ok(d02h06Npc.includes('Thanh Lan'), 'Lien Su must introduce Thanh Lan in D02H06 dialogue');

  // Ngo Sach & Bach Bo introduced in D12H03 dialogue
  const d12h03Npc = DAI_VIET_BY_ID.D12H03.lines.filter(([s]) => s !== 'Người kể').map(([, t]) => t).join('\n');
  assert.ok(d12h03Npc.includes('Ngô Sách') && d12h03Npc.includes('Bách Bộ'), 'Huyen Co Tu must introduce Ngo Sach and Bach Bo in D12H03');

  // D05H19 connects black fan -> Trinh Nghiem explicitly
  const d05h19Text = DAI_VIET_BY_ID.D05H19.lines.map(([, t]) => t).join('\n');
  assert.ok(d05h19Text.includes('quạt đen') && d05h19Text.includes('Trịnh Nghiêm'), 'D05H19 must explicitly link the black fan to Trinh Nghiem');
});

test('v9.10.12: global guard ensures Tran Phong never names key characters or factions before NPC dialogue mentions them', () => {
  const guarded = [
    'Huyền Cơ Tử', 'Mộc An', 'Kha Vân', 'Thanh Lan', 'Mai Tước',
    'Trịnh Nghiêm', 'Cao Lệ', 'Thiết Diện Quỷ', 'Huyết Sát',
    'Hắc Ảnh Minh', 'Vạn Lợi', 'Hà Lập', 'Nguyệt Linh', 'Ngô Sách', 'Bách Bộ'
  ];
  for (const name of guarded) {
    let firstNpcIdx = Infinity;
    let firstPhongIdx = Infinity;
    DAI_VIET_QUESTS.forEach((q, qi) => {
      for (const [spk, line] of q.lines || []) {
        if (!line.includes(name)) continue;
        if (spk === 'Trần Phong') {
          if (qi < firstPhongIdx) firstPhongIdx = qi;
        } else if (spk !== 'Người kể') {
          if (qi < firstNpcIdx) firstNpcIdx = qi;
        }
      }
    });
    if (firstPhongIdx !== Infinity) {
      assert.ok(
        firstNpcIdx <= firstPhongIdx,
        `Tran Phong mentioned "${name}" at quest index ${firstPhongIdx} (${DAI_VIET_QUESTS[firstPhongIdx].id}) before any NPC dialogue introduced it (first NPC at ${firstNpcIdx === Infinity ? 'never' : DAI_VIET_QUESTS[firstNpcIdx].id})`
      );
    }
  }
});
