import { COMPANIONS } from '../src/data/CompanionsData.js';
import { combatRole, combatRoleLabel, COMBAT_ROLE_TAGS, formationRole } from '../src/data/RoleTags.js';
import { bossGuide } from '../src/combat/BossDirector.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { CombatEngine } from '../src/combat/CombatEngine.js';
import { GridSystem } from '../src/combat/GridSystem.js';
import { calculateDamage, attackInterval } from '../src/combat/CombatMath.js';
import { campaignEnemyMultiplier, modeEnemyMultiplier } from '../src/combat/EnemyDifficulty.js';
import { elementMultiplier, LIMITS } from '../src/data/StrategyData.js';
import { AGILITY_TEMPO } from '../src/data/ProgressionBalance.js';
import {
  GEAR_ENHANCE_CONFIG,
  GEAR_REFORGE_CONFIG,
  STORY_GEAR,
  enhancedGearStats
} from '../src/data/GearCatalog.js';
import { validateLoot, freshLoot } from '../src/core/Loot.js';
import { applyFormationAndMealBuffs, computeIdleChest, ensureSideState, sideAction } from '../src/core/SideActivities.js';
import { formatHeroStat, HERO_STAT_CAPS } from '../src/ui/HeroReadout.js';
import { Hero } from '../src/entities/Hero.js';
import { Companion } from '../src/entities/Companion.js';
import { Campaign } from '../src/core/Campaign.js';
import { freshWorld, give, pay, count } from '../src/core/WorldProgress.js';

test('1. CombatEngine.start() preserves pre-battle Formation, Camp Meal, and Arena Weekly buffs without wiping them', () => {
  const grid = new GridSystem();
  const h1 = new Hero('NgaMi', { id: 'hero', team: 'home' });
  const c1 = new Companion('companion_03', { id: 'companion_03', team: 'home' }); // NgaMi (2+ NgaMi synergy)
  const e1 = new Companion('companion_05', { id: 'e1', team: 'enemy' });
  grid.place(h1, { x: 1, y: 1 }, { formation: false });
  grid.place(c1, { x: 2, y: 1 }, { formation: false });
  grid.place(e1, { x: 6, y: 1 }, { formation: false });

  const session = {
    adventure: {
      ...freshWorld(),
      activeFormation: 'thanh_long',
      formations: { thanh_long: 5 }, // +25% energy, +25% heal
      campMealBuff: null
    }
  };
  // Week 1 = combo_surge (+35% energy, 1.18x damage)
  applyFormationAndMealBuffs([h1, c1, e1], session, { kind: 'arena' }, null, 1);
  const engine = new CombatEngine({ grid, units: [h1, c1, e1] });
  engine.start();
  // Thanh Long (+0.25) + combo_surge (+0.35) must survive CombatEngine.start()!
  assert.ok(h1.energyGainMultiplier >= 1.59, `Expected >= 1.60, got ${h1.energyGainMultiplier}`);
  assert.ok(h1.damageMultiplier >= 1.17, `Expected >= 1.18, got ${h1.damageMultiplier}`);

  // Week 0 = no_heal (0.3x heal) MUST NOT be overwritten by NgaMi 2-piece synergy!
  const grid2 = new GridSystem();
  const h2 = new Hero('NgaMi', { id: 'hero', team: 'home' });
  const c2 = new Companion('companion_03', { id: 'companion_03', team: 'home' });
  const e2 = new Companion('companion_05', { id: 'e2', team: 'enemy' });
  grid2.place(h2, { x: 1, y: 1 }, { formation: false });
  grid2.place(c2, { x: 2, y: 1 }, { formation: false });
  grid2.place(e2, { x: 6, y: 1 }, { formation: false });
  const session2 = { adventure: { ...freshWorld(), activeFormation: null, formations: {} } };
  applyFormationAndMealBuffs([h2, c2, e2], session2, { kind: 'arena' }, null, 0);
  const engine2 = new CombatEngine({ grid: grid2, units: [h2, c2, e2] });
  engine2.start();
  // 0.30 * 1.05 (NgaMi 2-piece) = 0.315, NOT 1.05!
  assert.ok(h2.healMultiplier < 0.4, `no_heal rule must still suppress healing even with 2 NgaMi, got ${h2.healMultiplier}`);
});

test('2. 24-chapter sync: CHAPTER_CURVE, validateLoot bossWins (1..24), and STORY_GEAR (Ch 19-24)', () => {
  assert.equal(campaignEnemyMultiplier(20), 2.08);
  assert.equal(campaignEnemyMultiplier(21), 2.14);
  assert.equal(campaignEnemyMultiplier(22), 2.14);
  assert.equal(campaignEnemyMultiplier(23), 2.20);
  assert.equal(campaignEnemyMultiplier(24), 2.20);
  assert.ok(modeEnemyMultiplier('chapterBoss', 22) > modeEnemyMultiplier('main', 22));
  assert.ok(modeEnemyMultiplier('arena', 22) > 1.2);
  assert.ok(modeEnemyMultiplier('escort', 22) > 1.2);

  const loot = { ...freshLoot(), bossWins: { 1: 1, 20: 2, 21: 1, 22: 1, 23: 1, 24: 1 } };
  assert.doesNotThrow(() => validateLoot(loot));
  assert.throws(() => validateLoot({ ...freshLoot(), bossWins: { 25: 1 } }));

  for (const id of ['D19H20', 'D21H20', 'D22H20', 'D24H20']) {
    assert.ok(STORY_GEAR[id], `Missing STORY_GEAR for ${id}`);
  }
});

test('3. Core combat rebalance: 1.25/0.80 elements, 25% armor shred floor, AGILITY_TEMPO 0.02, cap readout', () => {
  assert.equal(elementMultiplier({ element: 'Kim' }, { element: 'Moc' }), 1.25);
  assert.equal(elementMultiplier({ element: 'Moc' }, { element: 'Kim' }), 0.8);
  assert.equal(AGILITY_TEMPO, 0.02);

  // Armor shred cannot push defense below 25%
  const atk = new Hero('CaiBang');
  const def = new Hero('ThieuLam');
  def.stats.dodgeRate = 0; def.stats.blockRate = 0; atk.stats.critRate = 0;
  def.statusEffects.push({ type: 'physical_defense_down', ratio: 1.5, remaining: 5 });
  const hit = calculateDamage(atk, def, { type: 'physical', dmgMultiplier: 1 }, () => 0.99);
  const expectedDef = def.stats.physicalDef * 0.25;
  const expected = atk.stats.physicalAtk * elementMultiplier(atk, def) * (1000 / (1000 + expectedDef * 3.5));
  assert.ok(Math.abs(hit.amount - expected) < 1e-6);

  assert.equal(HERO_STAT_CAPS.dodgeRate, LIMITS.dodge);
  assert.ok(formatHeroStat('dodgeRate', 0.42).includes('Trần 40%'));
  assert.ok(formatHeroStat('critRate', 0.65).includes('Trần 60%'));
  assert.ok(!formatHeroStat('critRate', 0.35).includes('Trần'));
});

test('4. Offline/Idle Chest (Tích Lũy Giang Hồ) accumulates by chapter, caps at 12h, and claims cleanly', () => {
  const start = 1_700_000_000_000;
  const s = {
    hero: new Hero('VoDang', { level: 5 }).getBuild(),
    inventory: [],
    storyProgress: { currentChapter: 15 },
    adventure: freshWorld()
  };
  ensureSideState(s, start);
  const early = computeIdleChest(s, start + 2 * 60000);
  assert.equal(early.canClaim, false);

  const sixHours = computeIdleChest(s, start + 6 * 3600000);
  assert.equal(sixHours.canClaim, true);
  assert.equal(sixHours.capped, false);
  assert.ok(sixHours.silver > 400 && sixHours.xp > 1000 && sixHours.ore >= 6 && sixHours.herb >= 2);

  const twentyHours = computeIdleChest(s, start + 20 * 3600000);
  assert.equal(twentyHours.capped, true);
  assert.equal(twentyHours.elapsedMinutes, 720);

  const msg = sideAction(s, 'idle_claim', null, start + 6 * 3600000, { give, pay, count });
  assert.ok(msg.includes('Tích Lũy Giang Hồ'));
  assert.equal(count(s, 'silver'), sixHours.silver);
  assert.equal(count(s, 'ore'), sixHours.ore);
  assert.equal(s.adventure.idleChest.totalClaims, 1);
});

test('5. Endgame sinks: Gear Refine +6..+10 and Substat Reforge (Tẩy Luyện) apply to Hero stats', () => {
  assert.equal(GEAR_ENHANCE_CONFIG.maxLevel, 10);
  assert.equal(GEAR_ENHANCE_CONFIG.costs.length, 10);
  const sample = enhancedGearStats({ physicalAtk: 100 }, 10);
  assert.equal(sample.physicalAtk, 180);

  const c = new Campaign();
  c.newGame({ name: 'Kiếm Khách', sect: 'CaiBang' });
  c._mutate((s) => {
    s.hero.sect = 'CaiBang';
    give(s, 'silver', 20000);
    give(s, 'ore', 500);
    give(s, 'gear_phong_hanh_exceptional_weapon', 1);
    give(s, 'gear_phong_hanh_common_armor', 1);
    s.hero.equippedGear.weapon = 'gear_phong_hanh_exceptional_weapon';
    s.hero.equippedGear.armor = 'gear_phong_hanh_common_armor';
  }, 'test');

  for (let i = 1; i <= 10; i++) {
    const res = c.enhanceGearSlot('weapon');
    assert.equal(res.level, i);
  }
  assert.throws(() => c.enhanceGearSlot('weapon'));

  // Common armor cannot be reforged
  assert.throws(() => c.reforgeGearSlot('armor'));
  // First reforge applies immediately; second reforge enters pending Keep-Old / Take-New choice
  const r1 = c.reforgeGearSlot('weapon');
  assert.equal(r1.pending, false);
  assert.equal(c.session.loot.reforges.weapon.id, r1.affix.id);

  const r2 = c.reforgeGearSlot('weapon');
  assert.equal(r2.pending, true);
  assert.notEqual(r1.affix.id, r2.affix.id);
  assert.equal(c.session.loot.reforges.weapon.id, r1.affix.id); // old still active until resolved

  // Rejecting keeps old affix
  c.resolveReforgeGearSlot('weapon', false);
  assert.equal(c.session.loot.reforges.weapon.id, r1.affix.id);
  assert.equal(c.session.loot.pendingReforges.weapon, undefined);

  // Reroll again and accept new affix
  const r3 = c.reforgeGearSlot('weapon');
  assert.equal(r3.pending, true);
  c.resolveReforgeGearSlot('weapon', true);
  assert.equal(c.session.loot.reforges.weapon.id, r3.affix.id);

  // Verify Hero applies both +10 enhancement and reforge stats
  const baseHero = new Hero('CaiBang', { profile: c.session.hero, inventory: c.session.inventory, enhancements: { weapon: 10 }, reforges: {} });
  const reforgedHero = new Hero('CaiBang', { profile: c.session.hero, inventory: c.session.inventory, enhancements: { weapon: 10 }, reforges: c.session.loot.reforges });
  const statKey = Object.keys(r3.affix.stats)[0];
  assert.ok(reforgedHero.stats[statKey] > baseHero.stats[statKey], `Expected reforged ${statKey} to increase`);
});

test('6. All 60 companions map cleanly into 7 unified Vietnamese combat role archetypes', () => {
  assert.equal(Object.keys(COMBAT_ROLE_TAGS).length, 7);
  const seen = new Set();
  for (const c of COMPANIONS) {
    const arch = combatRole(c);
    const label = combatRoleLabel(c);
    assert.ok(COMBAT_ROLE_TAGS[arch], `Unknown archetype for ${c.id} (${c.role})`);
    assert.ok(label.length > 0);
    assert.ok(['frontline', 'support', 'damage'].includes(formationRole(c)));
    seen.add(arch);
  }
  assert.equal(seen.size, 7);
});

test('7. Endgame Ch 19-24 bosses (huyet_sat, thiet_dien_quy, cao_le, huyen_co_tu) have signature guides and phase mechanics', () => {
  for (const id of ['huyet_sat', 'thiet_dien_quy', 'cao_le', 'huyen_co_tu']) {
    const g = bossGuide(id, 'dai-viet');
    assert.ok(g && g.text.length > 20, `Missing bossGuide for ${id}`);
  }
  // Verify huyet_sat Phase 1 (shield + Ky Binh Huyet Ve summon) triggers at <= 65% HP
  const grid = new GridSystem();
  const hero = new Hero('ThieuLam', { id: 'hero', team: 'home', level: 22 });
  const boss = new Companion('companion_08', { id: 'boss_hs', team: 'enemy', level: 22 });
  boss.characterId = 'huyet_sat';
  boss.canon = 'dai-viet';
  boss.stats.hp = boss.stats.maxHp * 0.6;
  grid.place(hero, { x: 2, y: 1 }, { formation: false });
  grid.place(boss, { x: 5, y: 1 }, { formation: false });
  const events = [];
  const eng = new CombatEngine({ grid, units: [hero, boss], seed: 42, onEvent: (e) => events.push(e) });
  eng.start();
  eng.update(4.0);
  assert.ok(events.some((e) => e.type === 'boss:tell' && e.name === 'Huyết Chiến Chi Lăng'), 'Expected Huyet Sat Phase 1 tell');
  assert.ok(events.some((e) => e.type === 'boss:phase' && e.phase === 1), 'Expected Huyet Sat Phase 1 resolution');
  assert.ok(eng.units.some((u) => u.name === 'Kỵ Binh Huyết Vệ'), 'Expected Ky Binh Huyet Ve guard summoned');
});

test('8. V6.5 audit fixes: Gacha x5=150 silver + max-rank tokens exchange, 30 Bond Combos (60/60), 60/60 deep bio, Companion Training Lv0..10, Affinity 85/65/50%', async () => {
  const { GACHA } = await import('../src/data/GachaData.js');
  const { rollGacha, exchangeGachaToken } = await import('../src/core/Gacha.js');
  const { BOND_COMBOS } = await import('../src/data/BondCombosData.js');
  const { COMPANIONS } = await import('../src/data/CompanionsData.js');
  const { Companion } = await import('../src/entities/Companion.js');
  const { affinityRate, AFFINITY_DAILY_CAPS } = await import('../src/core/AffinityEconomy.js');

  // 1. Gacha x5 = 150 silver + max-rank duplicate grants tokens & exchanges for Tier 4-5
  assert.equal(GACHA.fiveCost, 150);
  const c = new Campaign();
  c.newGame({ sect: 'VoDang' });
  c.chooseMain('protect');
  for (let i = 0; i < 22500 && c.running; i++) c.update(1 / 60);
  c.session.inventory.find((i) => i.itemId === 'silver').quantity = 5000;
  c.session.inventory.push({ itemId: 'herb', quantity: 20 });
  const r5 = rollGacha(c.snapshot(), 5, { random: () => 0, now: 100 });
  assert.equal(r5.price, 150);
  // Simulate max-rank duplicate -> gains +10 tokens
  const sMax = structuredClone(r5.session);
  const firstId = r5.results[0].id;
  sMax.party.ranks ??= {};
  sMax.party.ranks[firstId] = 6;
  const rTok = rollGacha(sMax, 1, { random: () => 0, now: 101 });
  assert.equal(rTok.results[0].tokensGained, 10);
  assert.equal(rTok.session.gacha.tokens, 10);
  // Exchange 100 tokens -> unlocks Tier 4-5 companion
  const sEx = structuredClone(rTok.session);
  sEx.gacha.tokens = 100;
  const ex = exchangeGachaToken(sEx);
  assert.ok(ex.companion.tier >= 4);
  assert.equal(ex.session.gacha.tokens, 0);
  assert.ok(ex.session.party.unlocked.includes(ex.companion.id));

  // 2. 30 Bond Combos covering all 60/60 unique companions
  assert.equal(BOND_COMBOS.length, 30);
  const paired = new Set(BOND_COMBOS.flatMap((b) => b.pair));
  assert.equal(paired.size, 60);

  // 3. All 60 companions have weakness, quote, and enriched biography
  for (const comp of COMPANIONS) {
    assert.ok(comp.weakness && comp.weakness.length > 10, `${comp.id} missing weakness`);
    assert.ok(comp.quote && comp.quote.length > 10, `${comp.id} missing quote`);
    assert.ok(comp.biography.length >= 185, `${comp.id} bio too short: ${comp.biography.length}`);
  }

  // 4. Companion Training (Tâm Pháp Đồng Hành) Lv 0 -> 1 adds +6% stats cleanly
  c.load(r5.session);
  c.session.inventory.push({ itemId: 'herb', quantity: 10 });
  const baseUnit = new Companion(firstId, { level: 10, trainingLevel: 0 });
  const tr = c.trainCompanion(firstId);
  assert.equal(tr.level, 1);
  const trainedUnit = new Companion(firstId, { level: 10, trainingLevel: c.session.party.training[firstId] });
  assert.ok(Math.abs(trainedUnit.stats.maxHp - baseUnit.stats.maxHp * 1.06) < 0.01);

  // 5. Affinity curve 85/65/50% & daily caps 500/300
  assert.deepEqual([0, 2500, 5000, 7500].map(affinityRate), [100, 85, 65, 50]);
  assert.equal(AFFINITY_DAILY_CAPS.battle, 500);
  assert.equal(AFFINITY_DAILY_CAPS.gift, 300);
});
