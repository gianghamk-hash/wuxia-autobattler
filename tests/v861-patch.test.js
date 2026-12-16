import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createCampaign } from '../src/core/Campaign.js';

test('v8.6.1: PrebattleUI supports Role filter and Hệ <-> Vai trò toggle', () => {
  const src = fs.readFileSync('src/ui/PrebattleUI.js', 'utf8');
  assert.ok(src.includes("ROLE_GROUPS"));
  assert.ok(src.includes("afk-filter-mode-btn"));
  assert.ok(src.includes("⇄ Vai trò") && src.includes("⇄ Hệ"));
  assert.ok(src.includes("roleGroupOf"));
});

test('v8.6.1: Winning battle records companion affinity rewards for deployed companions', async () => {
  const { Campaign } = await import('../src/core/Campaign.js');
  const c = new Campaign();
  c.load(createCampaign({ sect: 'ThieuLam', story: 'legacy' }));
  c.chooseMain(c.mainQuest().choices[0].id);
  c.battle.result = { winner: 'home', reason: 'victory', duration: 2.1, statistics: [] };
  c.battle.state = 'finished';
  c.settleBattle();
  const s = c.snapshot();
  s.party.unlocked.push('companion_01');
  s.party.active.push('companion_01');
  s.companionsAffinity.companion_01 = 15;
  s.party.formation.companion_01 = { x: 3, y: 2 };
  c.load(s);
  c.practice();
  // Simulate immediate win
  c.battle.result = { winner: 'home', reason: 'victory', duration: 3.2, statistics: [] };
  c.battle.state = 'finished';
  const res = c.settleBattle();
  assert.ok(Array.isArray(res.rewards.affinity) && res.rewards.affinity.length === 1);
  assert.equal(res.rewards.affinity[0].id, 'companion_01');
  assert.equal(res.rewards.affinity[0].gained, 1);
  assert.equal(c.session.companionsAffinity.companion_01, 16);
});
