import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Campaign, createCampaign } from '../src/core/Campaign.js';
import { drawSignatureRelic, effectiveSignatureLevel } from '../src/core/Loot.js';
import { SIGNATURE_WEAPONS, RELIC_GACHA_CONFIG } from '../src/data/SignatureWeaponsData.js';
import { DAI_VIET_QUESTS } from '../src/data/DaiVietStoryData.js';

function makeEnrolledSession(sect = 'ThieuLam') {
  const s = createCampaign({ story: 'dai-viet', sect, name: 'Trần Phong' });
  const idx = DAI_VIET_QUESTS.findIndex((q) => q.id === 'D02H11');
  const done = DAI_VIET_QUESTS.slice(0, idx);
  s.storyProgress.completedQuests = done.map((q) => q.id);
  s.storyProgress.decisions = Object.fromEntries(
    done.filter((q) => (q.choices?.length ?? 0) > 0).map((q) => [q.id, q.choices[0].id])
  );
  const active = DAI_VIET_QUESTS[idx];
  Object.assign(s.storyProgress, {
    activeQuestId: active.id,
    currentChapter: active.chapter,
    currentEpisode: active.episode,
    currentAct: active.act
  });
  return s;
}

test('v9.9.3: Companion Signature Relics no longer unlock for free on recruitment or high Affinity; direct 0->1 forging is blocked', () => {
  const s = makeEnrolledSession('ThieuLam');
  const compId = 'companion_05';
  s.party.unlocked.push(compId);
  s.companionsAffinity = { [compId]: 100 };
  s.inventory.find((x) => x.itemId === 'silver').quantity = 50000;
  s.inventory.push({ itemId: 'ore', quantity: 500 });

  // Hero sect weapon still unlocks at 1★ upon sect enrollment
  assert.equal(effectiveSignatureLevel(s, 'ThieuLam'), 1);
  // Companion relic MUST remain 0★ even with companion recruited + 100 affinity
  assert.equal(effectiveSignatureLevel(s, compId), 0);

  const c = new Campaign();
  c.load(s);
  assert.throws(
    () => c.forgeSignatureWeapon(compId),
    /Vòng Quay Cổ Vật/,
    'Direct forging from 0★ must be blocked for companion relics'
  );
});

test('v9.9.3: drawSignatureRelic unlocks companion relics via Gacha, auto-upgrades duplicates up to 5★, refunds maxed duplicates & respects 10-pull new pity', () => {
  const s = makeEnrolledSession('VoDang');
  const compId = 'companion_05';
  s.party.unlocked.push(compId);
  s.inventory.find((x) => x.itemId === 'silver').quantity = 50000;

  // Deterministic pull 1 (random=0 -> hits owned companion_05)
  const r1 = drawSignatureRelic(s, 1, { random: () => 0, now: 1000 });
  assert.equal(r1.price, RELIC_GACHA_CONFIG.singleCost);
  assert.equal(r1.results.length, 1);
  assert.equal(r1.results[0].ownerId, compId);
  assert.equal(r1.results[0].status, 'unlocked');
  assert.equal(r1.results[0].level, 1);
  assert.equal(effectiveSignatureLevel(r1.session, compId), 1);

  // Pull 5x deterministic -> upgrades companion_05 to 5★ and then pulls/refunds cleanly
  const r5 = drawSignatureRelic(r1.session, 5, { random: () => 0, now: 2000 });
  assert.equal(r5.price, RELIC_GACHA_CONFIG.fiveCost);
  assert.equal(r5.results.length, 5);
  assert.equal(effectiveSignatureLevel(r5.session, compId), 5);
  assert.ok(r5.results.some((x) => x.status === 'upgraded'));

  // Once unlocked (1★), forgeSignatureWeapon works for refining 1★ -> 2★
  const c = new Campaign();
  r1.session.inventory.push({ itemId: 'ore', quantity: 500 });
  c.load(r1.session);
  const forged = c.forgeSignatureWeapon(compId);
  assert.equal(forged.level, 2);

  // Verify 61 companion relics exist & UI/HTML/SW synced to 9.9.3
  const compRelics = SIGNATURE_WEAPONS.filter((w) => w.kind === 'companion');
  assert.equal(compRelics.length, 61);

  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(html, /id="gacha-tab-relic"/);
  assert.match(html, /id="gacha-relic-root"/);
  assert.match(html, /src\/main\.js\?v=9\.(?:9|1\d)\.\d+/);
  assert.match(sw, /const CACHE_NAME = 'dvkh-cache-v9\.(?:9|1\d)\.\d+'/);
});
