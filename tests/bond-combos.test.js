import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOND_COMBOS,
  getActiveBondCombos,
  getPotentialBondCombos
} from '../src/data/BondCombosData.js';
import { COMPANIONS_BY_ID } from '../src/data/CompanionsData.js';
import { Companion } from '../src/entities/Companion.js';
import { GridSystem } from '../src/combat/GridSystem.js';
import { CombatEngine } from '../src/combat/CombatEngine.js';

test('all 12 bond combos reference valid unique companion pairs and valid effects', () => {
  assert.equal(BOND_COMBOS.length, 12);
  const ids = new Set();
  for (const combo of BOND_COMBOS) {
    assert.ok(!ids.has(combo.id), combo.id);
    ids.add(combo.id);
    assert.equal(combo.pair.length, 2, combo.id);
    assert.notEqual(combo.pair[0], combo.pair[1], combo.id);
    assert.ok(COMPANIONS_BY_ID[combo.pair[0]], combo.pair[0]);
    assert.ok(COMPANIONS_BY_ID[combo.pair[1]], combo.pair[1]);
    assert.ok(combo.name.length > 3 && combo.description.length > 20, combo.id);
  }
});

test('getActiveBondCombos and getPotentialBondCombos identify active pairs and unlocked hints', () => {
  const active = getActiveBondCombos(['companion_01', 'companion_08', 'companion_02']);
  assert.deepEqual(
    active.map((c) => c.id),
    ['hanh_duong_dong_tam']
  );
  const hints = getPotentialBondCombos(
    ['companion_01', 'companion_08', 'companion_02'],
    ['companion_01', 'companion_02', 'companion_03', 'companion_08']
  );
  assert.equal(hints.length, 1);
  assert.equal(hints[0].combo.id, 'thai_cuc_y_tam');
  assert.equal(hints[0].missingId, 'companion_03');
});

test('bonded partners trigger Hợp Kích Liên Chiêu on ultimate, spend partner energy, and respect cooldown', () => {
  const a = new Companion('companion_01', { id: 'p_a', team: 'home', level: 12 });
  const b = new Companion('companion_08', { id: 'p_b', team: 'home', level: 12 });
  const e1 = new Companion('companion_05', { id: 'e_1', team: 'enemy', level: 12 });
  const e2 = new Companion('companion_13', { id: 'e_2', team: 'enemy', level: 12 });
  e1.stats.maxHp = e1.stats.hp = 80000;
  e2.stats.maxHp = e2.stats.hp = 80000;
  e1.stats.dodgeRate = e2.stats.dodgeRate = 0;

  const grid = new GridSystem();
  grid.place(a, { x: 2, y: 1 }, { formation: false });
  grid.place(b, { x: 1, y: 2 }, { formation: false });
  grid.place(e1, { x: 3, y: 1 }, { formation: false });
  grid.place(e2, { x: 4, y: 1 }, { formation: false });

  const comboEvents = [];
  const battle = new CombatEngine({
    units: [a, b, e1, e2],
    grid,
    seed: 77,
    onEvent: (ev) => {
      if (ev.type === 'bond:combo') comboEvents.push(ev);
    }
  });
  battle.start();
  assert.deepEqual(battle.teamBondCombos.home, ['hanh_duong_dong_tam']);

  // Partner below 60% energy -> should NOT trigger
  a.stats.energy = a.stats.maxEnergy;
  b.stats.energy = 20;
  battle.resolveSkill(a, e1, a.skills.ultimate, true);
  assert.equal(comboEvents.length, 0);

  // Partner >= 60% energy -> SHOULD trigger Hợp Kích and deduct 30 energy
  b.stats.energy = 80;
  const ehpBefore = e1.stats.hp + e1.shield;
  battle.resolveSkill(a, e1, a.skills.ultimate, true);
  assert.equal(comboEvents.length, 1);
  assert.equal(comboEvents[0].comboId, 'hanh_duong_dong_tam');
  assert.equal(b.stats.energy, 50);
  assert.ok(e1.stats.hp + e1.shield < ehpBefore);

  // Immediate second ult -> blocked by 10s cooldown
  b.stats.energy = 90;
  battle.resolveSkill(a, e1, a.skills.ultimate, true);
  assert.equal(comboEvents.length, 1);
});

test('all 12 bond combos execute cleanly in CombatEngine without throwing or NaN stats', () => {
  for (const combo of BOND_COMBOS) {
    const a = new Companion(combo.pair[0], { id: 'p_a', team: 'home', level: 15 });
    const b = new Companion(combo.pair[1], { id: 'p_b', team: 'home', level: 15 });
    const e1 = new Companion('companion_05', { id: 'e_1', team: 'enemy', level: 15 });
    const e2 = new Companion('companion_04', { id: 'e_2', team: 'enemy', level: 15 });
    e1.stats.maxHp = e1.stats.hp = 100000;
    e2.stats.maxHp = e2.stats.hp = 100000;
    a.stats.hp = Math.floor(a.stats.maxHp * 0.6);

    const grid = new GridSystem();
    grid.place(a, { x: 2, y: 1 }, { formation: false });
    grid.place(b, { x: 1, y: 2 }, { formation: false });
    grid.place(e1, { x: 3, y: 1 }, { formation: false });
    grid.place(e2, { x: 5, y: 2 }, { formation: false });

    const seen = [];
    const battle = new CombatEngine({
      units: [a, b, e1, e2],
      grid,
      seed: 99,
      onEvent: (ev) => {
        if (ev.type === 'bond:combo') seen.push(ev.comboId);
      }
    });
    battle.start();
    b.stats.energy = b.stats.maxEnergy;
    const triggered = battle.tryBondCombo(a);
    assert.equal(triggered, true, combo.id);
    assert.deepEqual(seen, [combo.id], combo.id);
    for (const u of battle.units) {
      assert.ok(Object.values(u.stats).every(Number.isFinite), combo.id + ':' + u.id);
    }
  }
});
