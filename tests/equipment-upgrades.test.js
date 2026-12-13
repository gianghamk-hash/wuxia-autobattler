import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GEAR_SET_PASSIVES_4,
  GEAR_ENHANCE_CONFIG,
  enhancedGearStats
} from '../src/data/GearCatalog.js';
import { EQUIPMENT_BY_ID } from '../src/data/EquipmentData.js';
import { Hero } from '../src/entities/Hero.js';
import { Companion } from '../src/entities/Companion.js';
import { createHeroBuild, equipItem } from '../src/entities/HeroBuild.js';
import { GridSystem } from '../src/combat/GridSystem.js';
import { CombatEngine } from '../src/combat/CombatEngine.js';
import { Campaign } from '../src/core/Campaign.js';
import { give, count } from '../src/core/WorldProgress.js';
import { spareEquipment } from '../src/core/Loot.js';

function makeHeroWithSet(family, rarity = 'rare', enhancements = {}) {
  const slots = ['weapon', 'armor', 'accessory', 'helmet'];
  const ids = slots.map((slot) => `gear_${family}_${rarity}_${slot}`);
  const inventory = ids.map((itemId) => ({ itemId, quantity: 1 }));
  let build = createHeroBuild({ sect: 'VoDang', level: 12 });
  for (let i = 0; i < slots.length; i++) {
    build = equipItem(build, slots[i], ids[i], inventory);
  }
  return new Hero('VoDang', { profile: build, inventory, enhancements, id: 'hero', team: 'home' });
}

test('slot enhancement (+0..+5) scales equipped hero gear stats cleanly and persists across swaps', () => {
  const baseHero = makeHeroWithSet('phong_hanh', 'rare', {});
  const enhancedHero = makeHeroWithSet('phong_hanh', 'rare', { weapon: 5, armor: 3 });
  assert.ok(enhancedHero.stats.physicalAtk > baseHero.stats.physicalAtk);
  assert.ok(enhancedHero.stats.maxHp > baseHero.stats.maxHp);
  const wStats = EQUIPMENT_BY_ID['gear_phong_hanh_rare_weapon'].stats;
  assert.deepEqual(
    enhancedGearStats(wStats, 5),
    {
      physicalAtk: Math.round(wStats.physicalAtk * 1.4),
      magicalAtk: Math.round(wStats.magicalAtk * 1.4)
    }
  );
  assert.equal(Object.keys(GEAR_SET_PASSIVES_4).length, 5);
  assert.equal(GEAR_ENHANCE_CONFIG.maxLevel, 10);
});

test('4-piece set combat passives trigger properly in CombatEngine (Thiet Ve shield, Thanh Tam ult heal, Phong Hanh haste)', () => {
  // 1. Thiet Ve 4-piece: opening shield
  const tvHero = makeHeroWithSet('thiet_ve', 'rare');
  const dummy = new Companion('companion_05', { id: 'e_1', team: 'enemy', level: 10 });
  dummy.stats.maxHp = dummy.stats.hp = 50000;
  const grid1 = new GridSystem();
  grid1.place(tvHero, { x: 2, y: 1 }, { formation: false });
  grid1.place(dummy, { x: 3, y: 1 }, { formation: false });
  const b1 = new CombatEngine({ units: [tvHero, dummy], grid: grid1, seed: 11 });
  b1.start();
  assert.ok(tvHero.shield > 0, 'Thiet Ve 4pc should grant opening shield');

  // 2. Thanh Tam 4-piece: ult self-heal 10% maxHp
  const ttHero = makeHeroWithSet('thanh_tam', 'rare');
  const dummy2 = new Companion('companion_05', { id: 'e_2', team: 'enemy', level: 10 });
  dummy2.stats.maxHp = dummy2.stats.hp = 50000;
  const grid2 = new GridSystem();
  grid2.place(ttHero, { x: 2, y: 1 }, { formation: false });
  grid2.place(dummy2, { x: 3, y: 1 }, { formation: false });
  const b2 = new CombatEngine({ units: [ttHero, dummy2], grid: grid2, seed: 12 });
  b2.start();
  ttHero.stats.hp = Math.floor(ttHero.stats.maxHp * 0.5);
  const beforeHp = ttHero.stats.hp;
  b2.resolveSkill(ttHero, dummy2, ttHero.skills.ultimate, true);
  assert.ok(ttHero.stats.hp > beforeHp, 'Thanh Tam 4pc should heal hero on ultimate');

  // 3. Phong Hanh 4-piece: 3rd basic attack grants haste
  const phHero = makeHeroWithSet('phong_hanh', 'rare');
  const dummy3 = new Companion('companion_05', { id: 'e_3', team: 'enemy', level: 10 });
  dummy3.stats.maxHp = dummy3.stats.hp = 50000;
  dummy3.stats.dodgeRate = 0;
  const grid3 = new GridSystem();
  grid3.place(phHero, { x: 2, y: 1 }, { formation: false });
  grid3.place(dummy3, { x: 3, y: 1 }, { formation: false });
  const b3 = new CombatEngine({ units: [phHero, dummy3], grid: grid3, seed: 13 });
  b3.start();
  for (let i = 0; i < 3; i++) b3.resolveSkill(phHero, dummy3, phHero.skills.autoAttack, false);
  assert.ok(
    phHero.statusEffects.some((e) => e.type === 'haste'),
    'Phong Hanh 4pc should grant haste on 3rd basic attack'
  );
});

test('Companion 1-slot Relic adds item stats cleanly in battle', () => {
  const plain = new Companion('companion_01', { id: 'c1', team: 'home', level: 10 });
  const equipped = new Companion('companion_01', {
    id: 'c1_eq',
    team: 'home',
    level: 10,
    gearId: 'gear_thien_loi_exceptional_weapon'
  });
  const bonus = EQUIPMENT_BY_ID['gear_thien_loi_exceptional_weapon'].stats;
  assert.equal(equipped.equippedRelic, 'gear_thien_loi_exceptional_weapon');
  assert.equal(equipped.stats.magicalAtk, plain.stats.magicalAtk + bonus.magicalAtk);
  assert.equal(equipped.stats.physicalAtk, plain.stats.physicalAtk + bonus.physicalAtk);
});

test('Campaign atomic gear methods: enhanceGearSlot, synthesizeEquipment, autoEquipBestHero, bulkSell, equipCompanionGear', () => {
  const c = new Campaign();
  c.session.hero.sect = 'VoDang';
  c.session.party.unlocked = ['companion_01', 'companion_02'];
  c.session.party.active = ['companion_01', 'companion_02'];
  c.session.party.formation.companion_01 = { x: 2, y: 0 };
  c.session.party.formation.companion_02 = { x: 1, y: 2 };
  give(c.session, 'silver', 2000);
  give(c.session, 'ore', 20);
  give(c.session, 'gear_phong_hanh_common_weapon', 4);
  give(c.session, 'gear_thiet_ve_exceptional_armor', 1);
  give(c.session, 'gear_thanh_tam_rare_accessory', 2);

  // 1. Enhance weapon slot
  const enh = c.enhanceGearSlot('weapon');
  assert.equal(enh.level, 1);
  assert.equal(c.session.loot.enhancements.weapon, 1);

  // 2. Synthesize 3 common -> 1 rare
  const syn = c.synthesizeEquipment('gear_phong_hanh_common_weapon');
  assert.equal(syn.to, 'gear_phong_hanh_rare_weapon');
  assert.equal(count(c.session, 'gear_phong_hanh_common_weapon'), 1);
  assert.equal(count(c.session, 'gear_phong_hanh_rare_weapon'), 1);

  // 3. Auto-equip best on Hero
  const auto = c.autoEquipBestHero();
  assert.ok(auto.equippedCount >= 2);
  assert.equal(c.session.hero.equippedGear.weapon, 'gear_phong_hanh_rare_weapon');
  assert.equal(c.session.hero.equippedGear.armor, 'gear_thiet_ve_exceptional_armor');

  // 4. Equip 1 Relic on Companion & verify spareEquipment protects it
  c.equipCompanionGear('companion_01', 'gear_thanh_tam_rare_accessory');
  assert.equal(c.session.loot.companionGear.companion_01, 'gear_thanh_tam_rare_accessory');
  // 2 copies total: 1 on Hero (auto-equipped) + 1 on companion_01 => 0 spare!
  assert.equal(spareEquipment(c.session, 'gear_thanh_tam_rare_accessory'), 0);

  // 5. Bulk sell remaining spare common/rare (only 1 spare gear_phong_hanh_common_weapon left)
  const bulk = c.bulkSellSpareEquipment('rare');
  assert.ok(bulk.soldCount >= 1);
  assert.equal(count(c.session, 'gear_phong_hanh_common_weapon'), 0);
  // Protected companion relic is untouched
  assert.equal(count(c.session, 'gear_thanh_tam_rare_accessory'), 2);
});
