import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DAI_VIET_QUESTS } from '../src/data/DaiVietStoryData.js';

test('v9.9.5 (Wave 2): Global sweep removes all leaked game logs, review slang, anachronistic tọa độ & textbook slogans across all 530 quests', () => {
  const forbiddenGlobal = [
    /gia nhập đội hình/i,
    /chính thức nhập đội/i,
    /chính thức bước vào đội hình/i,
    /chào mừng .* nhập đội/i,
    /chuyển sang diện mạo/i,
    /\btọa độ\b/i,
    /quá đỉnh|đỉnh thật|quá ngọt/i,
    /tụi mình|tụi con/i,
    /đơm hoa kết trái/i,
    /quyết chiến quyết thắng/i,
  ];

  const violations = [];
  for (const q of DAI_VIET_QUESTS) {
    for (const [sp, txt] of (q.lines || [])) {
      for (const re of forbiddenGlobal) {
        if (re.test(txt)) {
          violations.push(`${q.id} [${sp}]: matched ${re} in "${txt.slice(0, 80)}"`);
        }
      }
    }
  }
  assert.deepEqual(violations, [], `Found story tone violations:\n${violations.join('\n')}`);
});

test('v9.9.5 (Wave 2): index.html and sw.js synced to 9.9.5', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(html, /src\/main\.js\?v=9\.(?:9|1\d)\.\d+/);
  assert.match(sw, /const CACHE_NAME = 'dvkh-cache-v9\.(?:9|1\d)\.\d+'/);
});
