import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { resolveEpisodeTargetId } from '../src/overworld/TopDownOverworld.js';
import { DAI_VIET_QUESTS } from '../src/data/DaiVietStoryData.js';

test('v10.0.0 Phase 1: Ch 1 Top-Down map asset, CSS, and Overworld module are wired', () => {
  assert.ok(fs.existsSync('assets/images/overworld/map_ch1.webp'), 'map_ch1.webp must exist');
  assert.ok(fs.existsSync('topdown-v10.css'), 'topdown-v10.css must exist');
  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(html, /topdown-v10\.css\?v=10\.0\.0/);
  assert.match(sw, /topdown-v10\.css\?v=10\.0\.0/);
});

test('v10.0.0 Phase 1: all 20 Ch 1 episodes resolve to valid Top-Down overworld targets', () => {
  const valid = new Set(['quan_chu', 'be_na', 'kha_van', 'huyen_co_tu', 'enemy_lead']);
  const ch1 = DAI_VIET_QUESTS.filter((q) => q.chapter === 1);
  assert.equal(ch1.length, 20);
  for (const q of ch1) {
    const target = resolveEpisodeTargetId(q);
    assert.ok(valid.has(target), `Invalid target ${target} for ${q.id}`);
  }
  assert.equal(resolveEpisodeTargetId(ch1.find((q) => q.id === 'D01H06')), 'enemy_lead');
  assert.equal(resolveEpisodeTargetId(ch1.find((q) => q.id === 'D01H14')), 'enemy_lead');
  assert.equal(resolveEpisodeTargetId(ch1.find((q) => q.id === 'D01H17')), 'huyen_co_tu');
  assert.equal(resolveEpisodeTargetId(ch1.find((q) => q.id === 'D01H19')), 'enemy_lead');
});
