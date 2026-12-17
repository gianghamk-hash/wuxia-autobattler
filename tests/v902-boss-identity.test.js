import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Companion } from '../src/entities/Companion.js';
import { NPCS_BY_ID, applyStoryIdentity, storyEnemy } from '../src/data/NPCData.js';
import { DAI_VIET_BY_ID } from '../src/data/DaiVietStoryData.js';
import { BOSS_TITLES, bossSkin, bossSequence } from '../src/combat/BattleRules6.js';
import { bossGuide, PHASE2_DIALOGUES } from '../src/combat/BossDirector.js';
import { fighterKey, fighterURL } from '../src/data/PresentationData.js';

const NAMED_BOSS_CHAPTERS = [
  { questId: 'D10H19', chapter: 10, expectedId: 'cao_le', expectedTitle: 'Cao Lệ · Khóa Sông Hồng' },
  { questId: 'D11H19', chapter: 11, expectedId: 'thiet_dien_quy', expectedTitle: 'Thiết Diện Quỷ · Phục Kích Hải Vân' },
  { questId: 'D12H19', chapter: 12, expectedId: 'huyet_sat', expectedTitle: 'Huyết Sát Tôn Giả · Đèo Hải Vân' },
  { questId: 'D13H19', chapter: 13, expectedId: 'trinh_nghiem', expectedTitle: 'Trịnh Nghiêm · Cổng Đại Hội' },
  { questId: 'D17H19', chapter: 17, expectedId: 'thiet_dien_quy', expectedTitle: 'Thiết Diện Quỷ · Tập Kích Đêm' },
  { questId: 'D18H19', chapter: 18, expectedId: 'cao_le', expectedTitle: 'Cao Lệ · Tổng Soái Thiết Kỵ' },
  { questId: 'D20H19', chapter: 20, expectedId: 'thiet_dien_quy', expectedTitle: 'Thiết Diện Quỷ · Tiền Đồn Chi Lăng' },
  { questId: 'D21H19', chapter: 21, expectedId: 'thiet_dien_quy', expectedTitle: 'Thiết Diện Quỷ · Tái Xuất' },
  { questId: 'D22H19', chapter: 22, expectedId: 'cao_le', expectedTitle: 'Cao Lệ · Tổng Công Thành' },
];

test('v9.0.2: Major named bosses spawn in Wave 3 with real identity, portrait, 12-pose sprite, and Phase 2 dialogue from Ch 10-22', () => {
  for (const row of NAMED_BOSS_CHAPTERS) {
    const quest = DAI_VIET_BY_ID[row.questId];
    assert.ok(quest, `Missing quest ${row.questId}`);
    assert.equal(bossSkin(row.chapter), row.expectedId, `bossSkin(${row.chapter})`);
    assert.equal(BOSS_TITLES[row.chapter - 1], row.expectedTitle, `BOSS_TITLES ch ${row.chapter}`);

    const enemies = [0, 1, 2, 3].map((i) => new Companion('companion_05', { id: `enemy_${i}`, team: 'enemy', level: quest.level }));
    enemies.forEach((u, i) => applyStoryIdentity(u, storyEnemy(quest, i, enemies.length)));

    const nextWave = bossSequence(enemies, row.chapter);
    // Wave 1 must not expose the named major boss yet
    assert.notEqual(enemies[0].characterId, row.expectedId, `Ch ${row.chapter} Wave 1 should be mini-boss`);
    assert.equal(enemies[0].characterId, 'boss_captain');

    // Wave 3 must spawn the exact named Major Boss
    const wave3 = nextWave(3);
    const boss = wave3[0];
    assert.equal(boss.characterId, row.expectedId, `Ch ${row.chapter} Wave 3 characterId`);
    assert.equal(boss.storyActorId, row.expectedId, `Ch ${row.chapter} Wave 3 storyActorId`);
    assert.equal(boss.isBoss, true, `Ch ${row.chapter} Wave 3 isBoss`);
    assert.ok(boss.name.includes(row.expectedTitle), `Ch ${row.chapter} Wave 3 name=${boss.name}`);
    assert.ok(fs.existsSync(boss.portrait), `Portrait missing on disk for Ch ${row.chapter}: ${boss.portrait}`);

    // Fighter sprite & BossDirector Phase 2 trigger
    const fk = fighterKey(boss);
    assert.equal(fk, row.expectedId, `Ch ${row.chapter} fighterKey`);
    assert.ok(fs.existsSync(new URL(fighterURL(fk))), `Fighter sprite missing on disk: ${fighterURL(fk)}`);
    assert.ok(bossGuide(boss.characterId, 'dai-viet'), `bossGuide missing for ${boss.characterId}`);
    assert.ok(PHASE2_DIALOGUES[boss.characterId], `PHASE2_DIALOGUES missing for ${boss.characterId}`);
  }
});

test('v9.0.2: Chapters 23-24 bosses align 100% with story (no hostile Huyen Co Tu or dead Huyet Sat)', () => {
  assert.equal(bossSkin(23), 'boss_marshal');
  assert.equal(BOSS_TITLES[22], 'Tàn Quân Hắc Ảnh · Cản Cổng Huyết Nguyệt');
  assert.notEqual(bossSkin(23), 'huyen_co_tu');

  assert.equal(bossSkin(24), 'boss_examiner');
  assert.equal(BOSS_TITLES[23], 'Tỷ Thí Giao Hữu · Quần Hùng Hội Tụ');
  assert.notEqual(bossSkin(24), 'huyet_sat');

  const e23 = [0, 1, 2, 3].map((i) => new Companion('companion_05', { id: `e23_${i}`, team: 'enemy', level: 50 }));
  const w23 = bossSequence(e23, 23)(3);
  assert.equal(w23[0].characterId, 'boss_marshal');
  assert.ok(w23[1].name.startsWith('Hộ vệ'), `Ch 23 minions should be Hộ vệ, got ${w23[1].name}`);
  assert.ok(fs.existsSync(w23[0].portrait));

  const e24 = [0, 1, 2, 3].map((i) => new Companion('companion_05', { id: `e24_${i}`, team: 'enemy', level: 55 }));
  const w24 = bossSequence(e24, 24)(3);
  assert.equal(w24[0].characterId, 'boss_examiner');
  assert.ok(w24[1].name.startsWith('Bạn tập'), `Ch 24 minions should be Bạn tập, got ${w24[1].name}`);
  assert.ok(fs.existsSync(w24[0].portrait));
});

test('v9.0.2: cao_le exists in NPCS_BY_ID with valid portrait and index.html/sw.js synced to 9.0.2', () => {
  assert.ok(NPCS_BY_ID.cao_le, 'cao_le missing from NPCS_BY_ID');
  assert.ok(fs.existsSync(NPCS_BY_ID.cao_le.portrait), `cao_le portrait missing: ${NPCS_BY_ID.cao_le.portrait}`);

  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.ok(html.includes('v=9.0.2'), 'index.html must reference v=9.0.2');
  assert.ok(sw.includes('dvkh-cache-v9.0.2'), 'sw.js must use dvkh-cache-v9.0.2');
});
