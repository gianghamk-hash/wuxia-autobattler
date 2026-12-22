import test from 'node:test';
import assert from 'node:assert/strict';
import { CombatEngine } from '../src/combat/CombatEngine.js';
import { GridSystem } from '../src/combat/GridSystem.js';
import { Hero } from '../src/entities/Hero.js';
import { Companion } from '../src/entities/Companion.js';
import { PHASE2_DIALOGUES } from '../src/combat/BossDirector.js';
import { applyFormationAndMealBuffs, ensureSideState } from '../src/core/SideActivities.js';
import { Campaign, createCampaign } from '../src/core/Campaign.js';
import { applyStoryStatusToBattle } from '../src/data/StoryWorldBible.js';

const ALL_14_BOSS_IDS = Object.keys(PHASE2_DIALOGUES);

test('v9.10.6: All 14 Bosses resolve Phase 1 & Phase 2 without crashing, and DoTs/healing work properly', () => {
  assert.equal(ALL_14_BOSS_IDS.length, 14, 'Expected all 14 story/master bosses');

  for (const bossId of ALL_14_BOSS_IDS) {
    const grid = new GridSystem();
    const home1 = new Hero('ThieuLam', { id: 'home_1', level: 20 });
    const home2 = new Companion('companion_02', { id: 'home_2', team: 'home', level: 20 });
    const boss = new Companion('companion_05', { id: 'boss_unit', team: 'enemy', level: 20 });
    const allyAdd = new Companion('companion_01', { id: 'enemy_add', team: 'enemy', level: 20 });

    boss.characterId = bossId;
    boss.name = `Boss ${bossId}`;
    // Give huge HP pools so nobody dies before Phase 1 + Phase 2 resolve and DoTs tick
    for (const u of [home1, home2, boss, allyAdd]) {
      u.stats.maxHp = 50000;
      u.stats.hp = 50000;
      u.stats.dodgeRate = 0;
      u.stats.blockRate = 0;
    }
    // Keep home units from stunning the boss during telegraph
    home1.skills.ultimate.effects = [];
    if (home1.skills.mmaSkill) home1.skills.mmaSkill.effects = [];
    home2.skills.ultimate.effects = [];

    grid.place(home1, { x: 2, y: 1 }, { formation: false });
    grid.place(home2, { x: 0, y: 2 }, { formation: false });
    grid.place(boss, { x: 5, y: 1 }, { formation: false });
    grid.place(allyAdd, { x: 6, y: 2 }, { formation: false });

    const events = [];
    const combat = new CombatEngine({
      units: [home1, home2, boss, allyAdd],
      grid,
      seed: 9106,
      maxDuration: 120,
      onEvent: (e) => events.push(e)
    });
    combat.autoUltimate = false;
    combat.start();

    // Trigger Phase 1 (drop boss to 60% HP, injure enemy ally so healers actually heal)
    boss.stats.hp = boss.stats.maxHp * 0.6;
    allyAdd.stats.hp = allyAdd.stats.maxHp * 0.5;
    combat.update(0.1);
    const bossEntry = combat.director.bosses[0];
    assert.ok(bossEntry?.tell, `${bossId} should start Phase 1 telegraph at 60% HP`);

    // Advance 4.5s so Phase 1 resolves AND DoT effects (bleed/burn/poison) tick at least once
    assert.doesNotThrow(() => {
      combat.update(4.5);
    }, `${bossId} Phase 1 threw an error`);
    assert.ok(
      events.some((e) => e.type === 'boss:phase' && e.phase === 1),
      `${bossId} should emit boss:phase 1`
    );

    // Check Boss healing uses combat.heal() (records healing stat)
    if (bossId === 'nguyet_linh' || bossId === 'lien_su') {
      assert.ok(
        combat.records.get(boss.id).healing > 0,
        `${bossId} healing must route through combat.heal() and update records.healing`
      );
    }

    // Trigger Phase 2 (fast-forward past b.next cooldown and drop boss to 30% HP)
    bossEntry.next = combat.elapsed;
    boss.stats.hp = boss.stats.maxHp * 0.3;
    allyAdd.stats.hp = allyAdd.stats.maxHp * 0.5;
    combat.update(0.1);
    assert.ok(bossEntry?.tell, `${bossId} should start Phase 2 telegraph at 30% HP`);

    assert.doesNotThrow(() => {
      combat.update(4.5);
    }, `${bossId} Phase 2 threw an error`);
    assert.ok(
      events.some((e) => e.type === 'boss:phase' && e.phase === 2),
      `${bossId} should emit boss:phase 2`
    );
  }
});

test('v9.10.6: Boss healing respects Overtime (-60% healing) via combat.heal()', () => {
  const grid = new GridSystem();
  const home = new Hero('ThieuLam', { id: 'h1', level: 10 });
  const lienSu = new Companion('companion_03', { id: 'boss_ls', team: 'enemy', level: 10 });
  lienSu.characterId = 'lien_su';
  for (const u of [home, lienSu]) {
    u.stats.maxHp = 20000;
    u.stats.hp = 20000;
  }
  grid.place(home, { x: 2, y: 1 }, { formation: false });
  grid.place(lienSu, { x: 5, y: 1 }, { formation: false });

  const combat = new CombatEngine({ units: [home, lienSu], grid, seed: 42, maxDuration: 150 });
  combat.autoUltimate = false;
  combat.start();
  // Simulate deep Overtime (elapsed = 120s -> pressure().healing = 0.4)
  combat.elapsed = 120;
  lienSu.stats.hp = 10000;
  const before = lienSu.stats.hp;
  const b = combat.director.bosses[0];
  b.phase = 1;
  b.tell = { name: 'Liên Hoa Tế Thế', targets: [home.id] };
  combat.director.resolve(b);
  const healed = lienSu.stats.hp - before;
  // Expected: 20000 * 0.16 = 3200 raw * 0.4 overtime = 1280 (much less than 3200)
  assert.ok(healed > 0 && healed <= 1400, `Expected overtime-reduced heal <= 1400, got ${healed}`);
});

test('v9.10.6: Formation frontline/backline detection, idempotency, and Camp Meal startEnergy/shield work in Main & World battles', () => {
  const s = createCampaign({ story: 'dai-viet', sect: 'VoDang' });
  ensureSideState(s, 1720000000000);
  // Activate bat_quai level 5: frontHp +20%, frontDef +20%, backAtk +20%
  s.adventure.formations.bat_quai = 5;
  s.adventure.activeFormation = 'bat_quai';
  // Activate Ginseng Soup meal: +20% startEnergy, +15% healMult + shieldPct test
  s.adventure.campMealBuff = {
    id: 'dish_ginseng_soup',
    startEnergy: 0.2,
    healMult: 1.15,
    shieldPct: 0.1
  };

  const grid = new GridSystem();
  const frontUnit = new Hero('ThieuLam', { id: 'front_hero', level: 10 });
  const backUnit = new Companion('companion_04', { id: 'back_dps', team: 'home', level: 10 });
  const enemy = new Companion('companion_01', { id: 'e1', team: 'enemy', level: 10 });

  grid.place(frontUnit, { x: 2, y: 1 }, { formation: false }); // Frontline (col 2)
  grid.place(backUnit, { x: 0, y: 1 }, { formation: false });  // Backline (col 0)
  grid.place(enemy, { x: 5, y: 1 }, { formation: false });

  const baseFrontHp = frontUnit.stats.maxHp;
  const baseFrontDef = frontUnit.stats.physicalDef;
  const baseFrontAtk = frontUnit.stats.physicalAtk;
  const baseBackHp = backUnit.stats.maxHp;
  const baseBackAtk = backUnit.stats.physicalAtk;

  // 1st call (pre-start, battle = null)
  applyFormationAndMealBuffs([frontUnit, backUnit, enemy], s, { kind: 'main' }, null, 0);
  assert.equal(frontUnit.stats.maxHp, Math.round(baseFrontHp * 1.2), 'Frontline gets +20% HP');
  assert.equal(frontUnit.stats.physicalDef, Math.round(baseFrontDef * 1.2), 'Frontline gets +20% Def');
  assert.equal(frontUnit.stats.physicalAtk, baseFrontAtk, 'Frontline does NOT get backAtk');
  assert.equal(backUnit.stats.maxHp, baseBackHp, 'Backline does NOT get frontHp');
  assert.ok(Math.abs(backUnit.stats.physicalAtk - baseBackAtk * 1.2) < 1e-6, 'Backline gets +20% Atk');

  const combat = new CombatEngine({ units: [frontUnit, backUnit, enemy], grid, seed: 7 });
  combat.start();

  // 2nd call (post-start, battle provided) — must NOT double-apply stats, MUST apply shield & startEnergy
  applyFormationAndMealBuffs(combat.units, s, { kind: 'main' }, combat, 0);
  assert.equal(frontUnit.stats.maxHp, Math.round(baseFrontHp * 1.2), 'Stats must not double-apply on post-start call');
  assert.ok(frontUnit.shield >= Math.round(frontUnit.stats.maxHp * 0.1), 'Meal shield applied post-start');
  assert.ok(frontUnit.stats.energy >= 20, `Meal startEnergy (+20%) applied to stats.energy, got ${frontUnit.stats.energy}`);
  assert.ok(backUnit.stats.energy >= 20, `Backline meal startEnergy applied, got ${backUnit.stats.energy}`);
});

test('v9.10.6: StoryWorldBible teamStartEnergy and ult_ally_energy use stats.energy', () => {
  const grid = new GridSystem();
  const hero = new Hero('VoDang', { id: 'hero', level: 10 });
  const allyLow = new Companion('companion_01', { id: 'a_low', team: 'home', level: 10 });
  const allyHigh = new Companion('companion_02', { id: 'b_high', team: 'home', level: 10 });
  const enemy = new Companion('companion_05', { id: 'e1', team: 'enemy', level: 10 });

  hero.signatureWeapon = { passive: { id: 'ult_ally_energy', baseValue: 25 }, passiveValue: 25 };
  grid.place(hero, { x: 2, y: 1 }, { formation: false });
  grid.place(allyLow, { x: 1, y: 0 }, { formation: false });
  grid.place(allyHigh, { x: 1, y: 2 }, { formation: false });
  grid.place(enemy, { x: 3, y: 1 }, { formation: false });

  const combat = new CombatEngine({ units: [hero, allyLow, allyHigh, enemy], grid, seed: 9 });
  combat.start();

  // Test StoryWorldBible teamStartEnergy (D01H18 or any quest with teamStartEnergy — test via D12H20/direct quest)
  applyStoryStatusToBattle(combat, { id: 'D02H20', chapter: 2, episode: 20, boss: true }, null);
  // Set explicit energies: allyHigh (id 'b_high') has 60, allyLow (id 'a_low') has 10
  allyLow.stats.energy = 10;
  allyHigh.stats.energy = 60;
  hero.stats.energy = 100;
  combat.resolveSkill(hero, enemy, hero.skills.ultimate, true);
  assert.ok(allyHigh.stats.energy > 60, 'ult_ally_energy must pick ally with highest stats.energy');
  assert.equal(allyLow.stats.energy, 10, 'ally with lower stats.energy should not be picked');
});

test('v9.10.6: smartHoldStun does not waste full energy when Boss is far above telegraph threshold', () => {
  const grid = new GridSystem();
  const hero = new Hero('ThieuLam', { id: 'hero', level: 10 });
  const boss = new Companion('companion_05', { id: 'boss', team: 'enemy', level: 10 });
  boss.characterId = 'huyet_sat'; // threshold 0.65
  boss.stats.maxHp = 50000;
  boss.stats.hp = 48000; // 96% HP — far above 65% + 12% = 77%
  hero.skills.ultimate.effects = [{ type: 'stun', duration: 1.5 }];
  hero.skills.mmaSkill = null;

  grid.place(hero, { x: 2, y: 1 }, { formation: false });
  grid.place(boss, { x: 3, y: 1 }, { formation: false });

  const combat = new CombatEngine({ units: [hero, boss], grid, seed: 11 });
  combat.autoUltimate = true;
  combat.smartHoldStun = true;
  combat.start();
  hero.stats.energy = 100;
  combat.update(0.1);
  assert.equal(hero.state, 'ULTIMATE', 'Hero should cast stun ult when boss is at 96% HP (far above threshold)');

  // Now drop boss to 72% HP (near 65% threshold): hero should hold stun ult
  combat.brains.get(hero.id).action = null;
  combat.brains.get(hero.id).cooldown = 0;
  hero.state = 'IDLE';
  hero.stats.energy = 100;
  boss.stats.hp = boss.stats.maxHp * 0.72;
  combat.update(0.1);
  assert.notEqual(hero.state, 'ULTIMATE', 'Hero should hold stun ult when boss is at 72% HP (near 65% threshold)');
});

test('v9.10.6: VoDang passive counter wave has 0.8s ICD against multi-hit skills', () => {
  const grid = new GridSystem();
  const attacker = new Companion('companion_04', { id: 'atk', team: 'home', level: 10 });
  const vodang = new Hero('VoDang', { id: 'vd', team: 'enemy', level: 10 });
  attacker.stats.maxHp = attacker.stats.hp = 20000;
  vodang.stats.maxHp = vodang.stats.hp = 20000;
  vodang.stats.dodgeRate = 0;
  attacker.stats.dodgeRate = 0;

  grid.place(attacker, { x: 2, y: 1 }, { formation: false });
  grid.place(vodang, { x: 3, y: 1 }, { formation: false });

  const counters = [];
  const combat = new CombatEngine({
    units: [attacker, vodang],
    grid,
    seed: 13,
    onEvent: (e) => {
      if (e.type === 'damage' && e.actorId === 'vd' && e.targetId === 'atk' && e.damageType === 'magical') {
        counters.push(e);
      }
    }
  });
  combat.start();

  const multiSkill = {
    id: 'test_multi',
    name: 'Test 4-hit',
    type: 'physical',
    targetType: 'nearest_enemy',
    dmgMultiplier: 0.4,
    energyGain: 10,
    effects: [{ type: 'multi_hit', hits: 4 }]
  };
  combat.resolveSkill(attacker, vodang, multiSkill, false);
  assert.equal(counters.length, 1, `VoDang counter should trigger once on simultaneous 4-hit skill, got ${counters.length}`);
});

test('v9.10.6: Trần Phong casts Liên Hoàn MMA (100 MP) in Chapter 1 battles before joining Ngũ Viện', () => {
  const events = [];
  const c = new Campaign({ now: () => 1720000000000, onBattleEvent: (e) => events.push(e) });
  c.newGame({ story: 'dai-viet', sect: null, name: 'Trần Phong' });
  let ch1Battles = 0;
  let ch1MmaCasts = 0;
  for (let step = 0; step < 25; step++) {
    const q = c.catalog.byId[c.session.storyProgress.activeQuestId];
    if (!q || q.chapter > 1) break;
    events.length = 0;
    if (q.choices?.length) c.chooseMain(q.choices[0].id);
    if (c.session.storyProgress.pendingEncounter) {
      ch1Battles++;
      const b = c.battle ?? c.retryEncounter();
      const hero = b.units.find((u) => u.id === 'hero');
      assert.equal(hero.skills.ultimate.id, 'hero_mma_combo', `${q.id}: hero ultimate must be hero_mma_combo in Ch 1`);
      assert.equal(hero.skills.ultimate.energyCost, 100, `${q.id}: Liên Hoàn MMA must cost 100 MP before joining Ngũ Viện`);
      while (b.state === 'running') b.update(0.1);
      const ults = events.filter((e) => e.type === 'ultimate' && e.actorId === 'hero' && e.name === 'Liên Hoàn MMA');
      ch1MmaCasts += ults.length;
      c.settleBattle();
    }
  }
  assert.ok(ch1Battles >= 5, `Expected >= 5 battles in Ch 1, got ${ch1Battles}`);
  assert.ok(ch1MmaCasts >= ch1Battles, `Expected Trần Phong to cast Liên Hoàn MMA across Ch 1 battles, got ${ch1MmaCasts}`);
});
