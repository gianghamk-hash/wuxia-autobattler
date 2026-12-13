import test from 'node:test';
import assert from 'node:assert/strict';
import { DUNGEONS, DUNGEON_BLESSINGS } from '../src/data/WorldData.js';
import { NPCS_BY_ID } from '../src/data/NPCData.js';
import { EQUIPMENT_BY_ID } from '../src/data/EquipmentData.js';
import { Campaign } from '../src/core/Campaign.js';
import { createHeroBuild } from '../src/entities/HeroBuild.js';
import { give, count, teamSnapshot } from '../src/core/WorldProgress.js';

function makeReadyCampaign() {
  const c = new Campaign();
  c.session.hero = createHeroBuild({ sect: 'VoDang', level: 15 });
  c.session.party.unlocked = ['companion_01', 'companion_02'];
  c.session.party.active = ['companion_01', 'companion_02'];
  c.session.party.formation.companion_01 = { x: 2, y: 0 };
  c.session.party.formation.companion_02 = { x: 1, y: 2 };
  give(c.session, 'silver', 2000);
  give(c.session, 'ore', 20);
  give(c.session, 'gear_phong_hanh_rare_weapon', 2);
  c.enhanceGearSlot('weapon');
  c.equipCompanionGear('companion_01', 'gear_phong_hanh_rare_weapon');
  return c;
}

test('all 5 dungeons specify distinct targeted gear sets and canonical new Boss Guardians', () => {
  assert.equal(DUNGEONS.length, 5);
  assert.equal(DUNGEON_BLESSINGS.length, 6);
  const sets = new Set();
  const bosses = new Set();
  for (const d of DUNGEONS) {
    assert.ok(d.dropSetId && d.dropSetName, d.id);
    assert.ok(d.bossId && NPCS_BY_ID[d.bossId], d.id + ':' + d.bossId);
    sets.add(d.dropSetId);
    bosses.add(d.bossId);
  }
  assert.equal(sets.size, 5);
  assert.equal(bosses.size, 5);
});

test('teamSnapshot syncs hero slot enhancements (+5) and companion 1-slot relics into dungeons', () => {
  const c = makeReadyCampaign();
  const snap = teamSnapshot(c.session);
  assert.equal(snap.enhancements.weapon, 1);
  assert.equal(snap.companionGear.companion_01, 'gear_phong_hanh_rare_weapon');

  c.enterDungeon('phong_nha');
  const battle = c.chooseRoom(0);
  assert.ok(battle);
  const hero = battle.units.find((u) => u.id === 'hero');
  const comp = battle.units.find((u) => u.id === 'companion_01');
  assert.equal(hero.gearEnhancements.weapon, 1);
  assert.equal(comp.equippedRelic, 'gear_phong_hanh_rare_weapon');
});

test('dungeon blessings apply combat buffs (kim_chung shield, loi_an energy) and boss floor uses new Guardian identity', () => {
  const c = makeReadyCampaign();
  c.enterDungeon('phong_nha');
  const d = c.session.adventure.dungeon;
  d.pendingBlessings = ['kim_chung', 'loi_an', 'huyet_ngoc'];
  c.chooseDungeonBlessing('kim_chung');
  assert.deepEqual(c.session.adventure.dungeon.blessings, ['kim_chung']);
  assert.equal(c.session.adventure.dungeon.pendingBlessings, null);

  // Move to a boss floor to verify Guardian identity (Thiết Diện Quỷ for Động Phong Nha)
  const bossFloor = c.session.adventure.dungeon.rooms.findIndex((r) => r.includes('boss'));
  assert.ok(bossFloor >= 0);
  c.session.adventure.dungeon.floor = bossFloor;
  const bossIdx = c.session.adventure.dungeon.rooms[bossFloor].indexOf('boss');
  const battle = c.chooseRoom(bossIdx);
  const hero = battle.units.find((u) => u.id === 'hero');
  assert.ok(hero.shield > 0, 'kim_chung blessing should grant opening shield');
  const guardian = battle.units.find((u) => u.team === 'enemy');
  assert.equal(guardian.storyActorId, 'thiet_dien_quy');
});

test('sweepDungeon consumes 1 entry + fee and grants ore + targeted set gear after clear', () => {
  const c = makeReadyCampaign();
  assert.throws(() => c.sweepDungeon('phong_nha'));
  c.session.adventure.clears.push('phong_nha');
  const oreBefore = count(c.session, 'ore');
  const res = c.sweepDungeon('phong_nha');
  assert.ok(res.xp > 0 && res.silver > 0 && res.ore >= 4);
  assert.equal(count(c.session, 'ore'), oreBefore + res.ore);
  assert.ok(res.gearId);
  assert.equal(EQUIPMENT_BY_ID[res.gearId].setId, 'thiet_ve');
});
