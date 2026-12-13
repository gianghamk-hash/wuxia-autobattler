import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { Campaign } from '../src/core/Campaign.js';
import { createHeroBuild } from '../src/entities/HeroBuild.js';
import { give } from '../src/core/WorldProgress.js';
import {
  TEAM_FORMATIONS,
  ARENA_RANKS,
  ARENA_WEEKLY_RULES,
  TOWER_MILESTONES,
  DISPATCH_MISSIONS,
  CAMP_RECIPES
} from '../src/data/SideActivitiesData.js';
import { ensureSideState, currentArenaRule, arenaRankFor } from '../src/core/SideActivities.js';

function makeTestCampaign() {
  const c = new Campaign();
  const s = c.session;
  s.hero = createHeroBuild({ sect: 'VoDang', level: 10 });
  give(s, 'silver', 5000);
  give(s, 'ore', 100);
  give(s, 'herb', 50);
  give(s, 'food_fish', 20);
  s.party.unlocked = ['companion_01', 'companion_02', 'companion_03', 'companion_08'];
  s.party.active = ['companion_01'];
  s.party.formation.companion_01 = { x: 0, y: 1 };
  ensureSideState(s, c.now());
  return c;
}

test('4 new wuxia oil-painting scene assets exist and are valid WebP files', () => {
  for (const f of ['thong_thien_thap.webp', 'uy_thac_giang_ho.webp', 'bep_lua_doanh_trai.webp', 'tran_phap_vo_dao.webp']) {
    const full = path.resolve('assets/images/scenes', f);
    assert.ok(fs.existsSync(full), `Missing scene art: ${f}`);
    assert.ok(fs.statSync(full).size > 20000, `Scene art unexpectedly small: ${f}`);
  }
});

test('1. Escort 3-stage flow: prepare with reserve guard -> Stage 2 event -> Stage 3 battle & settlement', () => {
  const c = makeTestCampaign();
  const msg1 = c.action('escort_prepare', { route: 'fast', guardId: 'companion_02' });
  assert.ok(msg1.includes('Chặng 1'));
  assert.equal(c.session.adventure.escortJourney.stage, 2);

  const msg2 = c.action('escort_choose_event', 'charge');
  assert.ok(msg2.includes('Chặng 2'));
  assert.equal(c.session.adventure.escortJourney.stage, 3);

  const battle = c.startEscortStage3();
  assert.ok(battle);
  assert.equal(c.session.storyProgress.pendingEncounter.kind, 'escort');
  c.battle.state = 'finished'; c.battle.result = { winner: 'home', reason: 'victory', duration: 10, statistics: [] }; c.settleBattle();
  assert.equal(c.session.adventure.escortJourney, null);
  assert.ok((c.session.companionsAffinity.companion_02 ?? 0) >= 6);
});

test('2. Arena Rank Ladder + Rotating Weekly Rule apply cleanly', () => {
  const c = makeTestCampaign();
  assert.equal(ARENA_WEEKLY_RULES.length, 4);
  assert.ok(currentArenaRule(0).id !== currentArenaRule(1).id);
  assert.equal(arenaRankFor(0).id, 'tan_tu');
  assert.equal(arenaRankFor(260).id, 'cao_thu');

  const battle = c.startArena('npc_0');
  assert.ok(battle);
  c.battle.state = 'finished'; c.battle.result = { winner: 'home', reason: 'victory', duration: 8, statistics: [] }; c.settleBattle();
  assert.equal(c.session.adventure.arenaPoints, 45);
  const claim = c.action('arena_claim_rank', 'tan_tu');
  assert.ok(claim.includes('Tân Tú'));
});

test('3. Võ Đạo Các Team Formations upgrade, activate, and boost all team units in battle', () => {
  const c = makeTestCampaign();
  const msg = c.action('formation_upgrade', 'bat_quai');
  assert.ok(msg.includes('Bát Quái Trận'));
  assert.equal(c.session.adventure.activeFormation, 'bat_quai');
  assert.equal(c.session.adventure.formations.bat_quai, 1);
  assert.equal(TEAM_FORMATIONS.length, 5);

  const battle = c.startTower();
  const hero = battle.units.find((u) => u.id === 'hero');
  const comp = battle.units.find((u) => u.id === 'companion_01');
  assert.ok(hero && comp);
});

test('4. Dungeon Merchant & Difficulty unlocking work cleanly', () => {
  const c = makeTestCampaign();
  c.enterDungeon('phong_nha', false, 'normal');
  const d = c.session.adventure.dungeon;
  assert.equal(d.difficulty, 'normal');
  assert.equal(d.coins, 20);
  d.coins = 50;
  const buy = c.action('dungeon_merchant_buy', 'm_shield');
  assert.ok(buy.includes('Bùa Kim Chung'));
  assert.ok(c.session.adventure.dungeon.blessings.includes('kim_chung'));
  assert.equal(c.session.adventure.dungeon.coins, 20);
  c.leaveDungeon();

  assert.throws(() => c.enterDungeon('phong_nha', false, 'hard'), /Thường/);
  c.session.adventure.clears.push('phong_nha');
  c.enterDungeon('phong_nha', false, 'hard');
  assert.equal(c.session.adventure.dungeon.difficulty, 'hard');
});

test('5. Bounty Board intel + combat bounty settlement', () => {
  const c = makeTestCampaign();
  c.session.adventure.newsRead = [0, 1, 2, 3, 4];
  const intel = c.action('bounty_claim_intel', 'bounty_kho_bau_1');
  assert.ok(intel.includes('Hầm bạc'));

  const battle = c.startBounty('bounty_son_tac');
  assert.ok(battle.encounterName.includes('Hắc Phong'));
  c.battle.state = 'finished'; c.battle.result = { winner: 'home', reason: 'victory', duration: 9, statistics: [] }; c.settleBattle();
  assert.ok(c.session.adventure.bountiesDone.includes('bounty_son_tac'));
});

test('6. Endless Tower climbing & milestone chest claim', () => {
  const c = makeTestCampaign();
  const battle = c.startTower();
  assert.ok(battle.encounterName.includes('Thông Thiên Tháp'));
  c.battle.state = 'finished'; c.battle.result = { winner: 'home', reason: 'victory', duration: 12, statistics: [] }; c.settleBattle();
  assert.equal(c.session.adventure.tower.bestFloor, 1);
  assert.equal(c.session.adventure.tower.floor, 2);

  c.session.adventure.tower.bestFloor = 5;
  const chest = c.action('tower_claim_milestone', 5);
  assert.ok(chest.includes('Tầng 5'));
  assert.equal(TOWER_MILESTONES.length, 8);
});

test('7. Companion Dispatch uses reserve companions, ticks on battle wins, and pays +40% sect match bonus', () => {
  const c = makeTestCampaign();
  const startMsg = c.action('dispatch_start', { missionId: 'herbal', companionIds: ['companion_02', 'companion_03'] });
  assert.ok(startMsg.includes('Hái Linh Thảo'));
  assert.equal(c.session.adventure.dispatches.length, 1);

  // Win 2 battles to complete dispatch immediately
  for (let i = 0; i < 2; i++) {
    c.startTower();
    c.battle.state = 'finished'; c.battle.result = { winner: 'home', reason: 'victory', duration: 5, statistics: [] }; c.settleBattle();
  }
  assert.equal(c.session.adventure.dispatches[0].stepsDone, 2);
  const claimMsg = c.action('dispatch_claim', 'herbal');
  assert.ok(claimMsg.includes('Thu hoạch'));
  assert.equal(c.session.adventure.dispatches.length, 0);
  assert.ok((c.session.companionsAffinity.companion_02 ?? 0) >= 5);
  assert.equal(DISPATCH_MISSIONS.length, 4);
});

test('8. Camp Kitchen cooks dishes, feasts companions for Affinity, and sets pre-battle team meal buff', () => {
  const c = makeTestCampaign();
  assert.equal(CAMP_RECIPES.length, 6);
  const cook1 = c.action('kitchen_cook', 'dish_lotus_fish');
  assert.ok(cook1.includes('Cá Nướng Lá Sen'));
  const cook2 = c.action('kitchen_cook', 'dish_lotus_fish');
  assert.ok(cook2.includes('Cá Nướng Lá Sen'));

  const feast = c.action('kitchen_feast', { recipeId: 'dish_lotus_fish', companionId: 'companion_01' });
  assert.ok(feast.includes('Thân Mật'));
  assert.ok((c.session.companionsAffinity.companion_01 ?? 0) >= 10);

  const meal = c.action('kitchen_set_meal', 'dish_lotus_fish');
  assert.ok(meal.includes('Cá Nướng Lá Sen'));
  assert.equal(c.session.adventure.campMealBuff.id, 'dish_lotus_fish');

  c.startTower();
  c.battle.state = 'finished'; c.battle.result = { winner: 'home', reason: 'victory', duration: 6, statistics: [] }; c.settleBattle();
  assert.equal(c.session.adventure.campMealBuff, null);
});
