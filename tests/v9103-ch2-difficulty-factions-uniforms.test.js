import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { storyGuestMasterIds } from '../src/data/SectMastersData.js';
import { ENEMY_FACTIONS, resolveEnemyFactionId } from '../src/data/EnemyFactionsData.js';
import { strengthenEnemy } from '../src/combat/BattleRules6.js';
import { Companion } from '../src/entities/Companion.js';
import { DAI_VIET_QUESTS } from '../src/data/DaiVietStoryData.js';

const read = rel => fs.readFileSync(path.join(process.cwd(), rel), 'utf8');

test('v9.10.3: Chưởng môn Đạo Tĩnh (and other Sect Masters) do NOT auto-spawn in Chapter 2 or Chapter 4 battles, while Chapter 15 climax remains intact', () => {
  assert.deepEqual(storyGuestMasterIds({ canon: 'dai-viet', chapter: 2, episode: 4, boss: false }, null), []);
  assert.deepEqual(storyGuestMasterIds({ canon: 'dai-viet', chapter: 2, episode: 20, boss: true }, 'ThieuLam'), []);
  assert.deepEqual(storyGuestMasterIds({ canon: 'dai-viet', chapter: 4, episode: 10, boss: false }, 'VoDang'), []);
  const ch15Regular = storyGuestMasterIds({ canon: 'dai-viet', chapter: 15, episode: 3, boss: false }, 'ThieuLam');
  const ch15Boss = storyGuestMasterIds({ canon: 'dai-viet', chapter: 15, episode: 20, boss: true }, 'ThieuLam');
  assert.equal(ch15Regular.length, 1);
  assert.equal(ch15Boss.length, 2);
});

test('v9.10.3: Vạn Lợi Hội & Hắc Ảnh Minh have clear origin and uniform introductions in Ch 1-3 and Codex', () => {
  const byTitle = Object.fromEntries(DAI_VIET_QUESTS.map(q => [q.title, q]));
  const textOf = q => JSON.stringify(q);
  const d01h05 = textOf(byTitle['Bát cơm ghi nợ']);
  const d01h16 = textOf(byTitle['Bí ẩn vết sáng trong lòng bàn tay']) + textOf(byTitle['Bóng đen rình rập sau miếu']);
  const d02h17 = textOf(byTitle['Kẻ lạ mặt thăm dò sân tập']);
  const d03h10 = textOf(byTitle['Chứng cứ ở trạm trung chuyển']);

  assert.match(d01h05, /áo gấm nâu đồng/i, 'D01H05 should describe Vạn Lợi bronze-gold uniform');
  assert.match(d01h05, /thương bang buôn muối gạo dọc sông Hồng/i, 'D01H05 should explain Vạn Lợi origin');
  assert.match(d01h16, /tàn dư tà giáo Bắc vực/i, 'D01H16 should explain Hắc Ảnh Minh origin');
  assert.match(d01h16, /hắc y viền đỏ/i, 'D01H16 should describe Hắc Ảnh Minh uniform');
  assert.match(d02h17, /gấm nâu đồng/i, 'D02H17 should reinforce Vạn Lợi uniform on Đỗ Mậu');
  assert.match(d03h10, /Vạn Lợi Hội.*Hắc Ảnh Minh/i, 'D03H10 should link Vạn Lợi & Hắc Ảnh Minh alliance');

  const codex = read('src/ui/CodexUI.js');
  const html = read('index.html');
  assert.ok(html.includes('value="factions"'), 'index.html Codex should expose Thế lực đối lập');
  assert.ok(codex.includes("view.value === 'factions'"), 'CodexUI should render enemy factions lore');
});

test('v9.10.3: Opposing factions have distinct uniforms, palettes, emblems, and faction-specific troop titles', () => {
  assert.equal(Object.keys(ENEMY_FACTIONS).length, 6);
  for (const fac of Object.values(ENEMY_FACTIONS)) {
    assert.ok(fac.origin.length > 40);
    assert.ok(fac.uniform.length > 20);
    assert.ok(fac.spriteFilter.length > 10);
    assert.equal(Object.keys(fac.troopNames).length, 8);
  }

  assert.equal(resolveEnemyFactionId({ chapter: 1, quest: { episode: 3, title: 'Tia lửa bén dầu canh' } }), 'van_loi');
  assert.equal(resolveEnemyFactionId({ chapter: 1, quest: { episode: 16, title: 'Bóng đen rình rập sau miếu' } }), 'hac_anh');
  assert.equal(resolveEnemyFactionId({ chapter: 2, drill: true }), 'ngu_vien');
  assert.equal(resolveEnemyFactionId({ chapter: 13, quest: { title: 'Chốt biên ải Bắc triều' } }), 'bac_trieu');
  assert.equal(resolveEnemyFactionId({ chapter: 19, bossId: 'huyet_sat' }), 'huyet_sat');

  const vlTroop = new Companion('companion_01', { id: 'e1', team: 'enemy', level: 5 });
  vlTroop.characterId = 'tay_sai';
  strengthenEnemy(vlTroop, { chapter: 8, index: 0, quest: { title: 'Kho hàng Vạn Lợi' } });
  assert.equal(vlTroop.factionId, 'van_loi');
  assert.match(vlTroop.name, /Vạn Lợi/);

  const haTroop = new Companion('companion_01', { id: 'e2', team: 'enemy', level: 5 });
  haTroop.characterId = 'tay_sai';
  strengthenEnemy(haTroop, { chapter: 3, index: 1, quest: { title: 'Phục kích Hắc Ảnh Minh' } });
  assert.equal(haTroop.factionId, 'hac_anh');
  assert.match(haTroop.name, /Hắc Ảnh/);

  const renderer = read('src/ui/BattleRenderer.js');
  assert.ok(renderer.includes('fac.spriteFilter'), 'BattleRenderer should apply faction uniform filter');
  assert.ok(renderer.includes('fac.shortTag'), 'BattleRenderer should draw faction emblem badge');
});

test('v9.10.3: Cache version synced to 9.10.3 across index.html and sw.js', () => {
  assert.ok(/9\.10\.(?:[2-9]|\d{2,})/.test(read('index.html')));
  assert.ok(/9\.10\.(?:[2-9]|\d{2,})/.test(read('sw.js')));
});
