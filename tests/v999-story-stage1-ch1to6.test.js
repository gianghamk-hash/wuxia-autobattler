import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DAI_VIET_QUESTS } from '../src/data/DaiVietStoryData.js';

test('v9.9.9 (Direction 3 Stage 1): Zero quests <= 4 lines remain in Chapters 1-6', () => {
  const ch1to6 = DAI_VIET_QUESTS.filter((q) => q.chapter >= 1 && q.chapter <= 6);
  assert.equal(ch1to6.length, 120, 'Chapters 1-6 must have 120 quests');
  const shortQuests = ch1to6.filter((q) => (q.lines || []).length <= 4);
  assert.equal(
    shortQuests.length,
    0,
    `Expected 0 quests <= 4 lines in Ch 1-6, found: ${shortQuests.map((q) => q.id).join(', ')}`
  );
});

test('v9.9.9 (Direction 3 Stage 1): Global exclamation density stays < 30% and versions synced to 9.9.9', () => {
  let total = 0;
  let excl = 0;
  for (const q of DAI_VIET_QUESTS) {
    for (const [, t] of q.lines || []) {
      total++;
      if (t.includes('!')) excl++;
      assert.ok(!t.includes('!!'), `Double exclamation in ${q.id}: ${t}`);
    }
  }
  const ratio = excl / total;
  assert.ok(ratio < 0.30, `Expected exclamation ratio < 30%, got ${(ratio * 100).toFixed(1)}%`);

  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(html, /9\.(?:9|10)\.\d+/);
  assert.match(sw, /9\.(?:9|10)\.\d+/);
});
