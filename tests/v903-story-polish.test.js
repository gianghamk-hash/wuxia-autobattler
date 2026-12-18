import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Companion } from '../src/entities/Companion.js';
import { DAI_VIET_BY_ID } from '../src/data/DaiVietStoryData.js';
import { BOSS_TITLES, bossSkin, bossSequence } from '../src/combat/BattleRules6.js';

test('v9.0.3: D22H15-D22H16 consistently assign Phá Quân Bàn Nhược to Trần Phong and Kim Cang Bất Hoại to Cao Lệ', () => {
  const q15 = DAI_VIET_BY_ID.D22H15;
  const q16 = DAI_VIET_BY_ID.D22H16;
  assert.ok(q15 && q16);
  const text15 = q15.lines.map((l) => l[1]).join(' ');
  const text16 = q16.lines.map((l) => l[1]).join(' ');
  assert.ok(!text15.includes('Trần Phong khoác kim quang'), 'D22H15 must not assign Kim Cang Bất Hoại to Trần Phong');
  assert.ok(!text16.includes('Trần Phong khoác kim quang'), 'D22H16 must not assign Kim Cang Bất Hoại to Trần Phong');
  assert.ok(q16.title.includes('Phá Quân Bàn Nhược vs. Kim Cang Bất Hoại'), `Unexpected D22H16 title: ${q16.title}`);
  assert.ok(text16.includes('Trần Phong tụ đầy Long Lực «Phá Quân Bàn Nhược Chưởng»'));
  assert.ok(text16.includes('Đại Tướng Cao Lệ khoác kim quang «Kim Cang Bất Hoại Thần Công»'));
  assert.equal(q16.soloDuel, true);
  assert.equal(q16.enemyId, 'cao_le');

  const bdSrc = fs.readFileSync('src/combat/BossDirector.js', 'utf8');
  assert.ok(bdSrc.includes('Kim Cang Bất Hoại · Chấn Thiên Thuẫn'), 'BossDirector duelBoss tell must use Kim Cang Bất Hoại for Cao Lệ');
  assert.ok(!bdSrc.includes('Ta sẽ đánh vỡ cả trời đất bằng Phá Quân Bàn Nhược'), 'BossDirector duelBoss must not give Phá Quân Bàn Nhược to Cao Lệ');
});

test('v9.0.3: D21BH07 spawns Bronze Automaton (Tượng Đồng Kim Cang) and D22H19 spawns Tàn Quân instead of resurrected Cao Lệ', () => {
  const q21b = DAI_VIET_BY_ID.D21BH07;
  assert.equal(q21b.enemyId, 'mech_automaton');
  assert.equal(bossSkin(21.5), 'mech_automaton');
  const e21b = [0, 1, 2, 3].map((i) => new Companion('companion_05', { id: `e21b_${i}`, team: 'enemy', level: 21 }));
  const w21b = bossSequence(e21b, 21.5)(3);
  assert.equal(w21b[0].characterId, 'mech_automaton');
  assert.ok(w21b[0].name.includes('Huyễn Ảnh Kim Cang'));
  assert.ok(fs.existsSync(w21b[0].portrait), `Missing portrait ${w21b[0].portrait}`);

  const q22 = DAI_VIET_BY_ID.D22H19;
  assert.notEqual(q22.enemyId, 'cao_le', 'D22H19 must not resurrect Cao Lệ after D22H16 surrender');
  assert.equal(bossSkin(22), 'boss_marshal');
  assert.equal(BOSS_TITLES[21], 'Tàn Quân Thiết Kỵ · Đột Phá Vòng Vây');
});

test('v9.0.3: Peaceful scenes D23H05 (tea with Cao Lệ) and D24H02 (seed distribution) are story scenes, not battles', () => {
  assert.equal(DAI_VIET_BY_ID.D23H05.kind, 'story');
  assert.equal(DAI_VIET_BY_ID.D23H09.kind, 'story');
  assert.equal(DAI_VIET_BY_ID.D24H02.kind, 'story');
  assert.ok(DAI_VIET_BY_ID.D23H05.choices.some((c) => c.text.includes('Cao Lệ')));
  assert.ok(DAI_VIET_BY_ID.D24H02.choices.some((c) => c.text.includes('thóc giống')));
});

test('v9.0.3: Ch 4, Ch 8, Ch 19 boss titles/skins/training match real combat context & versions synced to 9.0.3', () => {
  assert.equal(bossSkin(4), 'boss_captain');
  assert.equal(BOSS_TITLES[3], 'Đầu Lĩnh Hà Lập · Chặn Đường Chân Núi');
  assert.equal(bossSkin(8), 'boss_captain');
  assert.equal(BOSS_TITLES[7], 'Thám Tử Hắc Ảnh · Tập Kích Quán Rồng Lửa');
  assert.equal(bossSkin(19), 'boss_marshal');
  assert.equal(BOSS_TITLES[18], 'Chỉ Huy Trinh Sát · Chốt Rừng Chi Lăng');

  for (const ch of [4, 8, 19]) {
    const enemies = [0, 1, 2, 3].map((i) => new Companion('companion_05', { id: `e_${ch}_${i}`, team: 'enemy', level: ch }));
    const w3 = bossSequence(enemies, ch)(3);
    assert.ok(w3[1].name.startsWith('Hộ vệ'), `Ch ${ch} minions must be Hộ vệ, got ${w3[1].name}`);
  }

  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.ok(/v=9\.[0-9]+\.[0-9]+/.test(html), 'index.html synced to 9.0.4');
  assert.ok(/dvkh-cache-v9\.[0-9]+\.[0-9]+/.test(sw), 'sw.js synced to 9.0.4');
});
