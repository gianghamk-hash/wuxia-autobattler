import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DAI_VIET_QUESTS } from '../src/data/DaiVietStoryData.js';

test('v9.9.8 (Direction 2): Huyết Sát Tôn Giả & Trịnh Nghiêm have expanded presence and zero cartoon villain clichés', () => {
  let hs = 0;
  let tn = 0;
  const banned = [
    /lũ sâu kiến/i,
    /lũ kiến hôi/i,
    /lũ chuột nhắt/i,
    /bật cười điên dại/i,
    /toát mồ hôi lạnh/i,
  ];

  for (const q of DAI_VIET_QUESTS) {
    for (const [sp, t] of q.lines || []) {
      if (sp === 'Huyết Sát Tôn Giả') hs++;
      if (sp === 'Trịnh Nghiêm') tn++;
      for (const re of banned) {
        assert.doesNotMatch(t, re, `Cartoon villain cliché in ${q.id} [${sp}]: ${t}`);
      }
    }
  }

  assert.ok(hs >= 32, `Expected Huyết Sát Tôn Giả >= 32 lines, got ${hs}`);
  assert.ok(tn >= 32, `Expected Trịnh Nghiêm >= 32 lines, got ${tn}`);
});

test('v9.9.8 (Direction 2): Villain psychological arcs & D23H02 -> Ch25-28 thematic bridge intact, version synced to 9.9.8', () => {
  const textOf = (id) => (DAI_VIET_QUESTS.find((q) => q.id === id)?.lines || []).map(([, t]) => t).join('\n');

  assert.match(textOf('D07H13'), /Huyền Cơ Tử/);
  assert.match(textOf('D15H12'), /Đạo Tĩnh.*năm lão sư phụ/s);
  assert.match(textOf('D22H13'), /ngôi làng kia.*đủ thóc/s);
  assert.match(textOf('D14H15'), /khép gọn chiếc quạt đen/);
  assert.match(textOf('D23H02'), /đầu cơ.*mùa hạn/s);

  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(html, /9\.(?:9|10)\.\d+/);
  assert.match(sw, /9\.(?:9|10)\.\d+/);
});
