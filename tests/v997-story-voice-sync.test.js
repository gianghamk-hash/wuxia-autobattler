import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DAI_VIET_QUESTS } from '../src/data/DaiVietStoryData.js';

test('v9.9.7 (Direction 1): Global voice sync removes modern/cartoon slang and aligns Ch 8+ pronouns', () => {
  const bannedSlang = [
    /khẩu nghiệp/i,
    /chuẩn không cần chỉnh/i,
    /bóc phốt/i,
    /hào quang nhân vật chính/i,
    /bật hack/i,
    /radar dự báo/i,
    /quá ngầu/i,
    /đan xịn/i,
    /đồ xịn/i,
    /thuốc xịn/i,
    /hai người bạn tuyệt vời/i,
    /Quá tuyệt vời/i,
    /vô địch giải võ lâm/i,
    /\bsolo\b/i,
    /vượt ngưỡng/i,
  ];

  for (const q of DAI_VIET_QUESTS) {
    for (const [sp, t] of q.lines || []) {
      for (const re of bannedSlang) {
        assert.doesNotMatch(t, re, `Unexpected slang in ${q.id} [${sp}]: ${t}`);
      }
      assert.ok(!t.includes('!!'), `Double exclamation found in ${q.id} [${sp}]: ${t}`);
    }
  }

  const textOf = (id) => (DAI_VIET_QUESTS.find((q) => q.id === id)?.lines || []).map(([, t]) => t).join('\n');
  assert.match(textOf('D17H11'), /Có nàng ở bên.*ta muốn quên/s);
  assert.match(textOf('D08H11'), /Lôi huynh.*Đệ phải tự đứng vững/s);
  assert.match(textOf('D08H12'), /Lôi huynh.*đệ đánh đúng theo nhịp/s);
});

test('v9.9.7 (Direction 1): Exclamation density reduced below 30% globally and versions synced to 9.9.7', () => {
  let total = 0;
  let excl = 0;
  for (const q of DAI_VIET_QUESTS) {
    for (const [, t] of q.lines || []) {
      total++;
      if (t.includes('!')) excl++;
    }
  }
  const ratio = excl / total;
  assert.ok(ratio < 0.30, `Expected exclamation ratio < 30%, got ${(ratio * 100).toFixed(1)}%`);

  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(html, /9\.(?:9|10)\.\d+/);
  assert.match(sw, /9\.(?:9|10)\.\d+/);
});
