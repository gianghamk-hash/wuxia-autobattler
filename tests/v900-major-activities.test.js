import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Campaign, createCampaign } from '../src/core/Campaign.js';
import { count, give } from '../src/core/WorldProgress.js';
import { computeIdleChest } from '../src/core/SideActivities.js';
import {
  ELEMENTAL_TOWERS,
  isElementalTowerOpen,
  openElementalTowersToday
} from '../src/data/V900ActivitiesData.js';
import {
  ensureLabyrinthState,
  selectableLabyrinthNodes,
  applyLabyrinthRelicsToUnits
} from '../src/core/LabyrinthEngine.js';

function makeUnlockedCampaign(fixedNow) {
  const c = new Campaign();
  c.now = () => fixedNow;
  c.load(createCampaign({ sect: 'ThieuLam', story: 'legacy' }));
  c.session.party.unlocked.push('companion_01', 'companion_02', 'companion_03', 'companion_04', 'companion_05');
  c.session.party.active = ['companion_01', 'companion_02', 'companion_03'];
  c.session.party.formation.companion_01 = { x: 3, y: 1 };
  c.session.party.formation.companion_02 = { x: 1, y: 0 };
  c.session.party.formation.companion_03 = { x: 0, y: 1 };
  give(c.session, 'silver', 500);
  return c;
}

test('v9.0.0: Lương Thảo Hành Quân supports free daily 2h Quick Harvest & blocks duplicate same-day claim', () => {
  const sundayNoonVN = Date.UTC(2026, 11, 20, 5, 0, 0); // Sunday 12:00 VN
  const c = makeUnlockedCampaign(sundayNoonVN);
  const before = computeIdleChest(c.session, sundayNoonVN);
  assert.equal(before.canQuickClaim, true);
  assert.ok(before.quickSilver > 0 && before.quickXp > 0);

  const silver0 = count(c.session, 'silver');
  c.action('idle_quick_claim');
  assert.equal(count(c.session, 'silver'), silver0 + before.quickSilver);
  assert.equal(computeIdleChest(c.session, sundayNoonVN).canQuickClaim, false);

  assert.throws(() => c.action('idle_quick_claim'), /Thu Nhanh 2h/);

  // Next day resets daily free Quick Harvest
  const mondayNoonVN = sundayNoonVN + 24 * 3600000;
  assert.equal(computeIdleChest(c.session, mondayNoonVN).canQuickClaim, true);
});

test('v9.0.0: Ngũ Hành Kiếm Các opens all 5 towers on Sunday, enforces weekday rotation, and rewards Floor 5 Omni Shard', () => {
  const sundayNoonVN = Date.UTC(2026, 11, 20, 5, 0, 0); // Sunday
  assert.equal(openElementalTowersToday(sundayNoonVN).length, 5);
  for (const t of ELEMENTAL_TOWERS) {
    assert.equal(isElementalTowerOpen(t.element, sundayNoonVN), true);
  }

  const mondayNoonVN = Date.UTC(2026, 11, 21, 5, 0, 0); // Monday -> Kim & Moc open, Thuy closed
  assert.equal(isElementalTowerOpen('Kim', mondayNoonVN), true);
  assert.equal(isElementalTowerOpen('Moc', mondayNoonVN), true);
  assert.equal(isElementalTowerOpen('Thuy', mondayNoonVN), false);

  const c = makeUnlockedCampaign(mondayNoonVN);
  assert.throws(() => c.startElementalTower('Thuy'), /chưa mở hôm nay/);

  // Climb Floor 5 of Kim tower -> awards +1 Omni Shard and advances to Floor 6
  c.session.adventure.elemTowers = { Kim: { floor: 5, bestFloor: 4 } };
  c.startElementalTower('Kim');
  assert.equal(c.session.storyProgress.pendingEncounter.kind, 'elemTower');
  c.battle.result = { winner: 'home', reason: 'victory', duration: 4.5, statistics: [] };
  c.battle.state = 'finished';
  const res = c.settleBattle();
  assert.equal(c.session.adventure.elemTowers.Kim.floor, 6);
  assert.equal(c.session.adventure.elemTowers.Kim.bestFloor, 5);
  assert.equal(res.rewards.omniShard, 1);
});

test('v9.0.0: Bát Quái Trận Đồ runs 3-floor roguelike flow (combat -> relic draft -> spring -> recruit -> boss floor advance)', () => {
  const now = Date.UTC(2026, 11, 20, 5, 0, 0);
  const c = makeUnlockedCampaign(now);
  const lab = ensureLabyrinthState(c.session, now);
  assert.equal(lab.floor, 1);
  assert.equal(lab.nodes.length, 8);

  // Row 0 entry combat
  const startNodes = selectableLabyrinthNodes(lab);
  assert.deepEqual(startNodes, ['f1_r0_c0']);
  c.chooseLabyrinthNode('f1_r0_c0');
  assert.equal(c.session.storyProgress.pendingEncounter.kind, 'labyrinth');

  // Simulate half HP & 40 energy surviving battle
  for (const u of c.battle.units.filter((x) => x.team === 'home')) {
    u.stats.hp = Math.round(u.stats.maxHp * 0.4);
    u.stats.energy = 40;
  }
  c.battle.result = { winner: 'home', reason: 'victory', duration: 6.2, statistics: [] };
  c.battle.state = 'finished';
  c.settleBattle();

  const labAfter1 = c.session.adventure.labyrinth;
  assert.ok(labAfter1.clearedNodes.includes('f1_r0_c0'));
  assert.equal(labAfter1.pendingRelics.length, 3);
  assert.ok(labAfter1.hpMap.hero > 0.35 && labAfter1.hpMap.hero < 0.45);
  assert.equal(labAfter1.energyMap.hero, 40);

  // Pick a relic and verify combat modifier applies
  const chosenRelic = labAfter1.pendingRelics[0];
  c.pickLabyrinthRelic(chosenRelic);
  assert.ok(c.session.adventure.labyrinth.relics.includes(chosenRelic));

  // Verify relic application helper modifies unit stats & restores persistent HP/Energy
  const mockUnit = {
    id: 'hero',
    alive: true,
    stats: { maxHp: 1000, hp: 1000, physicalAtk: 100, magicalAtk: 100, physicalDef: 50, magicalDef: 50, energy: 0, critRate: 0.1, critDmg: 1.5, attackSpeed: 1, dodgeRate: 0.05, lifesteal: 0 },
    shield: 0
  };
  applyLabyrinthRelicsToUnits([mockUnit], { relics: ['loi_an', 'kim_chung_phu'], hpMap: { hero: 0.5 }, energyMap: { hero: 40 } });
  assert.equal(mockUnit.stats.hp, 500);
  assert.equal(mockUnit.stats.energy, 90);
  assert.equal(mockUnit.shield, 220);

  // Row 1 Healing Spring restores +50% HP & +30 Energy
  c.chooseLabyrinthNode('f1_r1_c0');
  assert.ok(c.session.adventure.labyrinth.hpMap.hero >= 0.85);
  assert.equal(c.session.adventure.labyrinth.energyMap.hero, 70);

  // Row 2 Temporary Recruit hires a high-tier mercenary
  c.chooseLabyrinthNode('f1_r2_c0');
  const mercs = c.session.adventure.labyrinth.pendingRecruit;
  assert.equal(mercs.length, 3);
  c.pickLabyrinthMercenary(mercs[0]);
  assert.ok(c.session.adventure.labyrinth.mercenaries.includes(mercs[0]));

  // Row 3 Spring -> Row 4 Boss -> advances to Floor 2!
  c.chooseLabyrinthNode('f1_r3_c0');
  c.chooseLabyrinthNode('f1_r4_c0');
  c.battle.result = { winner: 'home', reason: 'victory', duration: 9.1, statistics: [] };
  c.battle.state = 'finished';
  const bossRes = c.settleBattle();
  assert.equal(bossRes.rewards.omniShard, 1);
  assert.equal(c.session.adventure.labyrinth.floor, 2);
  assert.equal(c.session.adventure.labyrinth.floorsCleared, 1);
});

test('v9.0.1: All 21 demo-faithful WebP art assets exist & live combat reset guards are in place', () => {
  const expected = [
    'supply_chest.webp', 'loot_silver.webp', 'loot_herb.webp', 'loot_ore.webp', 'loot_xp.webp',
    'tower_kim.webp', 'tower_moc.webp', 'tower_thuy.webp', 'tower_hoa.webp', 'tower_tho.webp',
    'node_boss.webp', 'node_recruit.webp', 'node_spring.webp', 'node_merchant.webp', 'node_ambush.webp',
    'relic_lien_hoa.webp', 'relic_loi_an_med.webp', 'relic_huyet_dao.webp',
    'relic_loi_an.webp', 'relic_huyet_ngoc.webp', 'relic_thanh_phong.webp'
  ];
  for (const fn of expected) {
    assert.ok(fs.existsSync(`assets/images/v900/${fn}`), `Missing art asset: ${fn}`);
  }
  const uiSrc = fs.readFileSync('src/ui/V900ActivitiesUI.js', 'utf8');
  assert.ok(uiSrc.includes('app.clearBattle()'), 'V900ActivitiesUI must clear previous battle before entering next fight');
  const appSrc = fs.readFileSync('src/core/App.js', 'utf8');
  assert.ok(appSrc.includes("el('battle-result-panel').hidden = true;"), 'App.enterBattle must hide stale result panel');
  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.ok(/v=9\.[0-9]+\.[0-9]+/.test(html) && /v9\.[0-9]+\.[0-9]+/.test(sw), 'index.html and sw.js synced >= 9.0.1');
});
