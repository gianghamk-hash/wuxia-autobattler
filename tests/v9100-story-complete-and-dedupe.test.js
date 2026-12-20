import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DAI_VIET_QUESTS } from '../src/data/DaiVietStoryData.js';

test('v9.10.0: 100% of 530 quests reach >= 5 lines with Phong-Mai emotional friction arcs in Ch 8 & Ch 17', () => {
  assert.equal(DAI_VIET_QUESTS.length, 530, 'Must have 530 quests');
  const shortQuests = DAI_VIET_QUESTS.filter((q) => (q.lines || []).length < 5);
  assert.equal(
    shortQuests.length,
    0,
    `Expected 0 quests < 5 lines across all 530 quests, found: ${shortQuests.map((q) => q.id).join(', ')}`
  );

  const textOf = (id) => (DAI_VIET_QUESTS.find((q) => q.id === id)?.lines || []).map(([, t]) => t).join('\n');
  assert.match(textOf('D08H08'), /bến không/i, 'D08H08 should carry Phong-Mai emotional friction #1');
  assert.match(textOf('D17H11'), /tự quyết phần của cả hai người/i, 'D17H11 should carry Phong-Mai emotional friction #2');
});

test('v9.10.0: Chapter 1-2 pre/post-battle repetition & D01H10 time-rewind bugs fixed, version synced to 9.10.0', () => {
  const d10 = DAI_VIET_QUESTS.find((q) => q.id === 'D01H10');
  const preText = (d10.lines || []).map(([, t]) => t).join('\n');
  const aftText = (d10.aftermath || []).map(([, t]) => t).join('\n');

  assert.doesNotMatch(preText, /cháy giòn/i, 'D01H10 pre-battle must not prematurely reward cháy giòn');
  assert.doesNotMatch(preText, /lên được lửa/i, 'D01H10 pre-battle must not say fire is already lit before aftermath');
  assert.match(aftText, /cháy giòn/i, 'D01H10 aftermath should deliver Bé Na cháy giòn payoff once');

  const d0202 = DAI_VIET_QUESTS.find((q) => q.id === 'D02H02');
  assert.doesNotMatch((d0202.aftermath || []).map(([, t]) => t).join('\n'), /công tử bột/i);

  const d0204 = DAI_VIET_QUESTS.find((q) => q.id === 'D02H04');
  assert.doesNotMatch((d0204.aftermath || []).map(([, t]) => t).join('\n'), /duyên với kiếm đạo/i);

  let total = 0;
  let excl = 0;
  for (const q of DAI_VIET_QUESTS) {
    for (const [, t] of q.lines || []) {
      total++;
      if (t.includes('!')) excl++;
    }
  }
  assert.ok(excl / total < 0.30, `Exclamation ratio must remain < 30%, got ${((excl / total) * 100).toFixed(1)}%`);

  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(html, /9\.10\.\d+/);
  assert.match(sw, /9\.10\.\d+/);
});
