import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { enemyRoleShortTag } from '../src/ui/BattleRenderer.js';

test('v9.10.10: no broken hero_traveler.webp references remain and traveler.webp exists', () => {
  const prebattle = fs.readFileSync('src/ui/PrebattleUI.js', 'utf8');
  assert.equal(prebattle.includes('hero_traveler.webp'), false, 'PrebattleUI must not reference missing hero_traveler.webp');
  assert.ok(prebattle.includes('assets/images/hero/traveler.webp'), 'PrebattleUI must fallback to traveler.webp');
  assert.ok(fs.existsSync('assets/images/hero/traveler.webp'), 'assets/images/hero/traveler.webp must exist on disk');
});

test('v9.10.10: PrebattleUI displays enemy faction combatTrait strip and scout details', () => {
  const prebattle = fs.readFileSync('src/ui/PrebattleUI.js', 'utf8');
  assert.ok(prebattle.includes("from '../data/EnemyFactionsData.js'"), 'PrebattleUI must import getEnemyFaction');
  assert.ok(prebattle.includes('afk-enemy-faction-strip'), 'PrebattleUI must render enemy faction strip');
  assert.ok(prebattle.includes('fac.combatTrait.name') && prebattle.includes('fac.combatTrait.desc'), 'PrebattleUI must display faction combatTrait name and desc');
  assert.ok(prebattle.includes('afk-scout-faction'), 'Enemy scout overlay must show faction combatTrait');
});

test('v9.10.10: BattleRenderer maps all 5 troop roles and mechs to compact battlefield badges', () => {
  assert.equal(enemyRoleShortTag({ characterId: 'troop_heavy', role: 'Đỡ đòn' }), 'Thủ');
  assert.equal(enemyRoleShortTag({ characterId: 'troop_medic', role: 'Hỗ trợ' }), 'Y');
  assert.equal(enemyRoleShortTag({ characterId: 'troop_shadow', role: 'Sát thủ' }), 'Sát');
  assert.equal(enemyRoleShortTag({ characterId: 'troop_archer', role: 'Xạ thủ' }), 'Cung');
  assert.equal(enemyRoleShortTag({ characterId: 'troop_saber', role: 'Đấu sĩ' }), 'Đấu');
  assert.equal(enemyRoleShortTag({ characterId: 'troop_duelist', role: 'Sát thương' }), 'Đấu');
  assert.equal(enemyRoleShortTag({ characterId: 'mech_ballista', role: 'Cơ quan' }), 'Cơ');
  assert.equal(enemyRoleShortTag({ characterId: 'cao_le', role: 'Đấu sĩ', isBoss: true }), null);

  const renderer = fs.readFileSync('src/ui/BattleRenderer.js', 'utf8');
  assert.ok(renderer.includes('const roleTag = enemyRoleShortTag(unit);'), 'BattleRenderer must append roleTag to enemy faction badge');
});
