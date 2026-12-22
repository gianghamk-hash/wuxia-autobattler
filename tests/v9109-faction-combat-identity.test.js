import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ENEMY_FACTIONS, ENEMY_FACTION_LIST } from '../src/data/EnemyFactionsData.js';
import { ENEMY_ARCHETYPES, pickEnemyArchetypeId, applyEnemyArchetype, applyFactionCombatIdentity } from '../src/data/EnemyArchetypes.js';
import { strengthenEnemy } from '../src/combat/BattleRules6.js';
import { CombatEngine } from '../src/combat/CombatEngine.js';
import { GridSystem } from '../src/combat/GridSystem.js';
import { Hero } from '../src/entities/Hero.js';
import { Unit } from '../src/entities/Unit.js';

function makeEnemyUnit(id = 'e1') {
  const u = new Unit({
    id,
    name: 'Lính Địch',
    sect: 'TuDo',
    role: 'Đấu sĩ',
    baseStats: {
      maxHp: 1000,
      hp: 1000,
      physicalAtk: 100,
      magicalAtk: 100,
      physicalDef: 50,
      magicalDef: 50,
      attackSpeed: 1.0,
      moveSpeed: 1.2,
      critChance: 0.1,
      attackRange: 1,
      energy: 0,
      maxEnergy: 100
    }
  }, { id, team: 'enemy', level: 10 });
  u.characterId = 'tay_sai';
  return u;
}

test('v9.10.9: all 6 factions define full 5-role rosterPool, mechPool, and combatTrait', () => {
  const requiredRoles = ['Đỡ đòn', 'Xạ thủ', 'Hỗ trợ', 'Sát thủ'];
  for (const f of ENEMY_FACTION_LIST) {
    assert.ok(Array.isArray(f.rosterPool) && f.rosterPool.length >= 6, `${f.id} rosterPool`);
    assert.ok(Array.isArray(f.mechPool) && f.mechPool.length >= 1, `${f.id} mechPool`);
    assert.ok(f.combatTrait?.id && f.combatTrait?.name && f.combatTrait?.desc, `${f.id} combatTrait`);

    const roles = new Set(f.rosterPool.map((archId) => ENEMY_ARCHETYPES[archId]?.role));
    for (const r of requiredRoles) {
      assert.ok(roles.has(r), `Faction ${f.id} rosterPool must include role ${r}`);
    }
    assert.ok(
      roles.has('Đấu sĩ') || roles.has('Sát thương'),
      `Faction ${f.id} rosterPool must include melee fighter/bruiser role`
    );
  }
});

test('v9.10.9: pickEnemyArchetypeId reflects each faction signature troop and mech composition', () => {
  assert.equal(pickEnemyArchetypeId({ chapter: 3, index: 0, factionId: 'hac_anh' }), 'troop_shadow');
  assert.equal(pickEnemyArchetypeId({ chapter: 3, index: 1, factionId: 'hac_anh' }), 'troop_archer');
  assert.equal(pickEnemyArchetypeId({ chapter: 5, index: 0, factionId: 'van_loi' }), 'troop_heavy');
  assert.equal(pickEnemyArchetypeId({ chapter: 15, index: 0, factionId: 'huyet_sat' }), 'troop_saber');
  assert.equal(pickEnemyArchetypeId({ chapter: 18, index: 0, factionId: 'bac_trieu' }), 'troop_heavy');
  assert.equal(pickEnemyArchetypeId({ chapter: 18, index: 1, factionId: 'bac_trieu' }), 'mech_ballista');
  assert.equal(pickEnemyArchetypeId({ chapter: 3, index: 0, factionId: 'son_tac' }), 'troop_saber');
});

test('v9.10.9: applyFactionCombatIdentity applies distinct stats/effects, is idempotent, and protects medic heal ults', () => {
  const hacAnh = makeEnemyUnit('ha');
  applyEnemyArchetype(hacAnh, 'troop_duelist', { keepName: true, faction: ENEMY_FACTIONS.hac_anh });
  const speedAfterOnce = hacAnh.stats.attackSpeed;
  assert.ok(speedAfterOnce > 1.0, 'Hắc Ảnh Minh should boost attackSpeed');
  assert.ok(hacAnh.skills.ultimate.effects.some((e) => e.type === 'poison'), 'Hắc Ảnh Minh ult adds poison');
  // Idempotency guard
  applyFactionCombatIdentity(hacAnh, ENEMY_FACTIONS.hac_anh);
  assert.equal(hacAnh.stats.attackSpeed, speedAfterOnce, 'Trait must not double-apply');

  const huyetSat = makeEnemyUnit('hs');
  applyEnemyArchetype(huyetSat, 'troop_spear', { keepName: true, faction: ENEMY_FACTIONS.huyet_sat });
  assert.ok(huyetSat.skills.ultimate.effects.some((e) => e.type === 'bleed'), 'Huyết Sát ult adds bleed');
  assert.ok(huyetSat.skills.ultimate.effects.some((e) => e.type === 'crit_up' && e.recipient === 'caster'));

  const bacTrieu = makeEnemyUnit('bt');
  applyEnemyArchetype(bacTrieu, 'troop_heavy', { keepName: true, faction: ENEMY_FACTIONS.bac_trieu });
  assert.ok(bacTrieu.stats.physicalDef > 50, 'Bắc Triều boosts physicalDef');
  assert.ok(bacTrieu.skills.ultimate.effects.some((e) => e.type === 'physical_defense_down'));

  // Medic ally-heal ult must NOT receive offensive debuffs
  const medic = makeEnemyUnit('med');
  applyEnemyArchetype(medic, 'troop_medic', { keepName: true, faction: ENEMY_FACTIONS.hac_anh });
  assert.equal(medic.skills.ultimate.effects.some((e) => e.type === 'poison'), false, 'Medic heal ult must not poison allies');
});

test('v9.10.9: CombatEngine applies Van Loi frontline shield and Son Tac +20 start energy at battle start', () => {
  const ally = new Hero('ThieuLam');

  const vanLoiFront = makeEnemyUnit('vl_front');
  strengthenEnemy(vanLoiFront, { chapter: 5, index: 0, quest: { chapter: 5, episode: 4, title: 'Đụng độ toán hộ vệ Vạn Lợi' } });
  assert.equal(vanLoiFront.factionId, 'van_loi');
  assert.equal(vanLoiFront.characterId, 'troop_heavy');

  const vanLoiBack = makeEnemyUnit('vl_back');
  vanLoiBack.characterId = 'troop_archer';
  strengthenEnemy(vanLoiBack, { chapter: 5, index: 4, quest: { chapter: 5, episode: 4, title: 'Đụng độ toán hộ vệ Vạn Lợi' } });
  assert.equal(vanLoiBack.factionId, 'van_loi');
  assert.equal(vanLoiBack.factionStartShieldRatio, undefined, 'Backline archer should not receive frontline shield');

  const sonTac = makeEnemyUnit('st1');
  strengthenEnemy(sonTac, { chapter: 27, index: 0, quest: { chapter: 27, episode: 4, title: 'Đánh chặn toán hải tặc trinh sát' } });
  assert.equal(sonTac.factionId, 'son_tac');
  assert.equal(sonTac.factionStartEnergy, 20);

  const grid = new GridSystem();
  grid.place(ally, { x: 1, y: 1 }, { formation: false });
  grid.place(vanLoiFront, { x: 3, y: 1 }, { formation: false });
  grid.place(vanLoiBack, { x: 5, y: 1 }, { formation: false });
  grid.place(sonTac, { x: 4, y: 2 }, { formation: false });

  const engine = new CombatEngine({ units: [ally, vanLoiFront, vanLoiBack, sonTac], grid, seed: 9109 });
  engine.start();

  const frontShield = (vanLoiFront.statusEffects ?? []).filter((s) => s.type === 'shield').reduce((sum, s) => sum + (s.amount ?? 0), 0);
  const backShield = (vanLoiBack.statusEffects ?? []).filter((s) => s.type === 'shield').reduce((sum, s) => sum + (s.amount ?? 0), 0);
  assert.ok(frontShield > 0, 'Vạn Lợi frontline unit must start battle with shield');
  assert.equal(backShield, 0, 'Vạn Lợi backline unit should not start with frontline shield');
  assert.equal(sonTac.stats.energy, 20, 'Sơn Tặc unit must start battle with +20 energy');

  const codex = fs.readFileSync('src/ui/CodexUI.js', 'utf8');
  assert.ok(codex.includes('f.combatTrait'), 'CodexUI must display faction combatTrait');
});
