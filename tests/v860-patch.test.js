import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getKarmaTier, getNextKarmaTier, choiceEffectBadge, applyKarmaBonusToBattle } from '../src/data/KarmaTiersData.js';
import { PROMOTION_SHARD_COSTS, RARITIES, shardsNeededForRank } from '../src/data/GachaData.js';
import { rollGacha, validateGacha, freshGacha } from '../src/core/Gacha.js';
import { createCampaign } from '../src/core/Campaign.js';
import { SECTS } from '../src/data/SectsData.js';
import { HERO_SKILLS } from '../src/data/HeroSkillsData.js';
import { COMPANIONS_BY_ID } from '../src/data/CompanionsData.js';
import { STORY_BRANCH_CHOICES } from '../src/data/StoryChoicesData.js';

test('v8.6.0: Karma 4-tier progression and battle buff scaling', () => {
  assert.equal(getKarmaTier(0).tier, 1);
  assert.equal(getKarmaTier(20).tier, 2);
  assert.equal(getKarmaTier(50).tier, 3);
  assert.equal(getKarmaTier(100).tier, 4);
  assert.equal(getNextKarmaTier(25).minKarma, 50);
  assert.equal(getNextKarmaTier(120), null);

  const mockBattle = {
    units: [
      { id: 'hero', team: 'home', energy: 0, maxEnergy: 100, stats: { maxHp: 1000, hp: 1000, physicalAtk: 100, magicalAtk: 100 } },
      { id: 'enemy_1', team: 'away', energy: 0, maxEnergy: 100, stats: { maxHp: 1000, hp: 1000, physicalAtk: 100, magicalAtk: 100 } }
    ]
  };
  applyKarmaBonusToBattle(mockBattle, 100);
  assert.equal(mockBattle.units[0].stats.maxHp, 1100);
  assert.equal(mockBattle.units[0].energy, 25);
  assert.equal(mockBattle.units[1].stats.maxHp, 1000);
});

test('v8.6.0: Story choices have distinct karma & visible tactical effect badges', () => {
  const d05 = STORY_BRANCH_CHOICES.D05H19;
  assert.notEqual(d05[0].karma, d05[1].karma);
  assert.ok(choiceEffectBadge('continue', true).includes('Xung Phong'));
  assert.ok(choiceEffectBadge('tactic_flank', true).includes('Bọc Hậu'));
  assert.ok(choiceEffectBadge('tactic_guard', true).includes('Thủ Vững'));
});

test('v8.6.0: VoDang Hero nerf & frontline range 1 standardization', () => {
  assert.equal(SECTS.VoDang.baseStats.attackRange, 1);
  assert.equal(HERO_SKILLS.VoDang.ultimate.dmgMultiplier, 1.35);
  for (const id of ['companion_02', 'companion_36', 'companion_54']) {
    assert.equal(COMPANIONS_BY_ID[id].baseStats.attackRange, 1, `${id} should be frontline range 1`);
  }
});

test('v8.6.0: Gacha progressive shard promotion & legacy save compatibility', () => {
  assert.deepEqual(PROMOTION_SHARD_COSTS, { 1: 2, 2: 3, 3: 5, 4: 8, 5: 12 });
  assert.deepEqual(RARITIES.map((r) => r.refund), [4, 6, 8, 10, 12]);
  assert.equal(shardsNeededForRank(1), 2);
  assert.equal(shardsNeededForRank(5), 12);

  // Legacy history with old refund (12 for tier 1) must still validate cleanly
  const legacyGacha = {
    ...freshGacha(),
    total: 1,
    sinceEpic: 1,
    sinceLegendary: 1,
    history: [{ pull: 1, id: 'companion_01', tier: COMPANIONS_BY_ID.companion_01.tier, duplicate: true, refund: 24, guarantee: 'none', time: 1000 }]
  };
  assert.doesNotThrow(() => validateGacha(legacyGacha));

  // Progressive shard accumulation: Tier 1 needs 2 duplicates to reach Tier 2
  const session = createCampaign({ sect: 'ThieuLam', story: 'legacy' });
  session.storyProgress.completedQuests.push('Q101');
  session.inventory.find((i) => i.itemId === 'silver').quantity = 5000;
  // Force always pulling first Tier 1 companion
  const fixedRng = () => 0.0;
  const r1 = rollGacha(session, 1, { random: fixedRng, now: 1000 });
  assert.equal(r1.results[0].duplicate, false);
  const uid = r1.results[0].id;
  // 1st duplicate -> 1/2 shards, still tier 1
  const r2 = rollGacha(r1.session, 1, { random: fixedRng, now: 1001 });
  assert.equal(r2.results[0].duplicate, true);
  assert.equal(r2.results[0].promotedTier, 1);
  assert.equal(r2.results[0].shardsCurrent, 1);
  assert.equal(r2.results[0].shardsNeeded, 2);
  // 2nd duplicate -> promotes to tier 2, shards reset to 0, next needed = 3
  const r3 = rollGacha(r2.session, 1, { random: fixedRng, now: 1002 });
  assert.equal(r3.results[0].promoted, true);
  assert.equal(r3.results[0].promotedTier, 2);
  assert.equal(r3.results[0].shardsCurrent, 0);
  assert.equal(r3.results[0].shardsNeeded, 3);
});

test('v8.6.0: Mission & Boss object WebP assets exist and SVG refs are replaced', () => {
  for (const p of ['assets/images/mission-cart.webp', 'assets/images/mission-lock.webp', 'assets/images/tax-seal.webp']) {
    assert.ok(fs.existsSync(p) && fs.statSync(p).size > 10000, `Missing WebP asset: ${p}`);
  }
  const md = fs.readFileSync('src/combat/MissionDirector.js', 'utf8');
  const bd = fs.readFileSync('src/combat/BossDirector.js', 'utf8');
  assert.ok(!md.includes('.svg'), 'MissionDirector should not reference .svg');
  assert.ok(!bd.includes('.svg'), 'BossDirector should not reference .svg');
});
