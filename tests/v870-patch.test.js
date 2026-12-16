import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Campaign, createCampaign } from '../src/core/Campaign.js';
import { AFFINITY_DAILY_CAPS } from '../src/core/AffinityEconomy.js';
import { getCurrentWeeklyBoss, WEEKLY_BOSSES } from '../src/data/WeeklyBossData.js';
import { EQUIPMENT } from '../src/data/EquipmentData.js';

function startedCampaign() {
  const c = new Campaign();
  c.load(createCampaign({ sect: 'ThieuLam', story: 'legacy' }));
  c.chooseMain(c.mainQuest().choices[0].id);
  c.battle.result = { winner: 'home', reason: 'victory', duration: 2, statistics: [] };
  c.battle.state = 'finished';
  c.settleBattle();
  return c;
}

test('v8.7.0 Package 1: Formation Presets (1-3), Bond Combos in Roster & Companion Gear Filter', () => {
  const c = startedCampaign();
  const s = c.snapshot();
  s.party.unlocked.push('companion_01', 'companion_02');
  c.load(s);
  c.saveFormationPreset(1, ['companion_01'], ['hero', 'companion_01', null, null, null]);
  assert.deepEqual(c.session.party.presets[1].active, ['companion_01']);

  const prebattle = fs.readFileSync('src/ui/PrebattleUI.js', 'utf8');
  assert.ok(prebattle.includes('afk-preset-bar') && prebattle.includes('saveFormationPreset'));
  const appSrc = fs.readFileSync('src/core/App.js', 'utf8');
  assert.ok(appSrc.includes('getActiveBondCombos') && appSrc.includes('roster-combo-pill'));
  const eqSrc = fs.readFileSync('src/ui/EquipmentUI.js', 'utf8');
  assert.ok(eqSrc.includes('gear-comp-filters') && eqSrc.includes('salvageSpareEquipment'));
});

test('v8.7.0 Package 2: Affinity 10 battles/day, Favorite Gift (+2), Salvage Spare Gear & Omni Shard', () => {
  assert.equal(AFFINITY_DAILY_CAPS.battle, 1000);
  assert.equal(AFFINITY_DAILY_CAPS.gift, 600);

  const c = startedCampaign();
  const s = c.snapshot();
  const commonItem = EQUIPMENT.find((e) => e.rarity === 'common' && !Object.values(s.hero.equippedGear).includes(e.id));
  s.party.unlocked.push('companion_01'); // ThieuLam -> favorite is 'tea'
  s.companionsAffinity.companion_01 = 15;
  s.inventory.push(
    { itemId: 'tea', quantity: 2 },
    { itemId: 'omni_shard', quantity: 5 },
    { itemId: commonItem.id, quantity: 3 }
  );
  c.load(s);

  // Favorite gift grants +2 affinity
  const fav = c.favoriteGiftItemFor('companion_01');
  const gRes = c.gift('companion_01', fav);
  assert.equal(gRes.isFavorite, true);
  assert.equal(gRes.gained, 2);
  assert.equal(c.session.companionsAffinity.companion_01, 17);

  // Salvage spare equipment converts spare pieces into silver + ore
  const sal = c.salvageSpareEquipment('rare');
  assert.ok(sal.count >= 3 && sal.silver > 0 && sal.ore >= 3);

  // Omni shard accumulates toward companion promotion
  const p1 = c.promoteWithOmniShard('companion_01');
  assert.equal(p1.shardsCurrent, 1);
  assert.equal(p1.shardsNeeded, 5); // companion_01 is tier 3 -> needs 5 shards to tier 4
});

test('v8.7.0 Package 3: Weekly Elemental Boss rotation, battle/rewards, Journal & SVG cleanup', () => {
  assert.equal(WEEKLY_BOSSES.length, 5);
  const wb = getCurrentWeeklyBoss(Date.now());
  assert.ok(wb.id && wb.element && wb.weekKey);

  const c = startedCampaign();
  const battle = c.startWeeklyBoss();
  assert.ok(battle.units.some((u) => u.team === 'enemy' && u.isBoss && u.element === wb.element));
  c.battle.result = { winner: 'home', reason: 'victory', duration: 4.5, statistics: [] };
  c.battle.state = 'finished';
  const res = c.settleBattle();
  assert.equal(res.rewards.omniShard, 2);
  assert.equal(res.rewards.silver, 120);
  assert.equal(c.session.adventure.weeklyBoss.wins, 1);

  // Codex journal & obsolete SVG cleanup
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.includes('value="journal"'));
  for (const oldSvg of ['assets/images/mission-cart.svg', 'assets/images/mission-lock.svg', 'assets/images/tax-seal.svg']) {
    assert.equal(fs.existsSync(oldSvg), false, `Obsolete SVG should be removed: ${oldSvg}`);
  }
});
