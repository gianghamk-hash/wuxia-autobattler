import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DAI_VIET_QUESTS } from '../src/data/DaiVietStoryData.js';

test('v9.9.6 (Wave 3): Chapters 25-28 all reach >= 5 lines/quest with 2 meaningful branching choices per chapter (8 total)', () => {
  for (const ch of [25, 26, 27, 28]) {
    const qs = DAI_VIET_QUESTS.filter((q) => q.chapter === ch);
    assert.equal(qs.length, 10, `Chapter ${ch} should have 10 quests`);
    for (const q of qs) {
      assert.ok((q.lines || []).length >= 5, `${q.id} should have >= 5 lines (got ${(q.lines || []).length})`);
    }
    const multiChoices = qs.filter((q) => Array.isArray(q.choices) && q.choices.length >= 2);
    assert.equal(multiChoices.length, 2, `Chapter ${ch} should have 2 multi-choice quests (got ${multiChoices.length})`);
    for (const mc of multiChoices) {
      for (const opt of mc.choices) {
        assert.ok(opt.id && opt.text && typeof opt.karma === 'number', `Invalid choice in ${mc.id}`);
      }
    }
  }
});

test('v9.9.6 (Wave 3): Chapters 25-28 contain real post-war conflicts & Zippo emotional closure, and versions synced to 9.9.6', () => {
  const ch26Text = DAI_VIET_QUESTS.filter((q) => q.chapter === 26).flatMap((q) => q.lines.map(([, t]) => t)).join('\n');
  const ch27Text = DAI_VIET_QUESTS.filter((q) => q.chapter === 27).flatMap((q) => q.lines.map(([, t]) => t)).join('\n');
  const ch28Text = DAI_VIET_QUESTS.filter((q) => q.chapter === 28).flatMap((q) => q.lines.map(([, t]) => t)).join('\n');

  assert.match(ch26Text, /đầu cơ|diêm sinh/i);
  assert.match(ch27Text, /nội gián/i);
  assert.match(ch28Text, /Minh Chủ.*Trịnh Nghiêm/s);
  assert.match(ch28Text, /bật lửa Zippo/i);

  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(html, /src\/main\.js\?v=9\.(?:9|10)\.\d+/);
  assert.match(sw, /const CACHE_NAME = 'dvkh-cache-v9\.(?:9|10)\.\d+'/);
});
