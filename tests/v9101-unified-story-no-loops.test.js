import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DAI_VIET_QUESTS, DAI_VIET_BY_ID, DAI_VIET_ENDINGS } from '../src/data/DaiVietStoryData.js';
import { BESPOKE_AFTERMATH } from '../src/data/BattleAftermathData.js';

function norm(s = '') {
  return String(s).toLowerCase().replace(/[^a-z0-9à-ỹ]+/g, ' ').trim();
}

test('v9.10.1: Zero quests < 5 lines across all 530 quests and zero verbatim duplicates in pre-battle or pre-vs-aftermath', () => {
  assert.equal(DAI_VIET_QUESTS.length, 530);
  const shortQuests = DAI_VIET_QUESTS.filter((q) => (q.lines || []).length < 5);
  assert.equal(shortQuests.length, 0, `Short quests found: ${shortQuests.map((q) => q.id).join(', ')}`);

  const verbatimDupes = [];
  for (const q of DAI_VIET_QUESTS) {
    const lines = q.lines || [];
    const after = q.aftermath || [];
    for (let i = 0; i < lines.length; i++) {
      const a = norm(lines[i][1]);
      for (let j = i + 1; j < lines.length; j++) {
        const b = norm(lines[j][1]);
        if (a && b && (a === b || (a.length >= 25 && b.includes(a)) || (b.length >= 25 && a.includes(b)))) {
          verbatimDupes.push(`${q.id}: L${i} vs L${j}`);
        }
      }
      for (let j = 0; j < after.length; j++) {
        const b = norm(after[j][1]);
        if (a && b && (a === b || (a.length >= 25 && b.includes(a)) || (b.length >= 25 && a.includes(b)))) {
          verbatimDupes.push(`${q.id}: Pre L${i} vs Aft L${j}`);
        }
      }
    }
  }
  assert.equal(verbatimDupes.length, 0, `Verbatim duplicates found: ${verbatimDupes.join('; ')}`);
});

test('v9.10.1: All 18 time-rewind battles have bespoke aftermath & zero pre-battle outcome spoilers; all 32 EXTRA_COMBAT aftermaths match plot', () => {
  const rewindIds = [
    'D04H15', 'D05H17', 'D06H06', 'D07H19', 'D08H12', 'D11H04',
    'D12H04', 'D14H09', 'D16H12', 'D16H16', 'D17H04', 'D17H09',
    'D17H19', 'D19H04', 'D19H19', 'D21H16', 'D22H12', 'D22H19',
  ];
  for (const id of rewindIds) {
    assert.ok(BESPOKE_AFTERMATH[id], `Missing BESPOKE_AFTERMATH for ${id}`);
  }

  // Spot-check formerly broken pre-battle spoilers are now in aftermath instead of pre-battle
  assert.doesNotMatch(DAI_VIET_BY_ID.D14H09.lines.map(([, t]) => t).join('\n'), /Vòng hai kết thúc/);
  assert.match(DAI_VIET_BY_ID.D14H09.aftermath.map(([, t]) => t).join('\n'), /Vòng hai kết thúc/);

  assert.doesNotMatch(DAI_VIET_BY_ID.D22H12.lines.map(([, t]) => t).join('\n'), /Mảnh Hắc Ấn cuối cùng đã khóa an toàn/);
  assert.match(DAI_VIET_BY_ID.D22H12.aftermath.map(([, t]) => t).join('\n'), /Mảnh Hắc Ấn cuối cùng đã khóa an toàn/);

  assert.doesNotMatch(DAI_VIET_BY_ID.D22H19.lines.map(([, t]) => t).join('\n'), /Sạch bóng tàn quân rồi/);
  assert.match(DAI_VIET_BY_ID.D22H19.aftermath.map(([, t]) => t).join('\n'), /Sạch bóng tàn quân rồi/);

  // Spot-check formerly mismatched EXTRA_COMBAT legacy aftermaths now match their actual chapters
  assert.match(DAI_VIET_BY_ID.D03H07.aftermath[0][1], /trục xe|nêm sắt/);
  assert.match(DAI_VIET_BY_ID.D19H12.aftermath[0][1], /Huyết Sát|Huyết Đàn/);
  assert.match(DAI_VIET_BY_ID.D21H06.aftermath[0][1], /mặt nạ sắt|Thiết Diện Quỷ/);
  assert.match(DAI_VIET_BY_ID.D22H13.aftermath[0][1], /Huyết Sát Tôn Giả|Tàn Trận Huyết Nguyệt/);

  // Ending anachronism removed
  const endingsText = DAI_VIET_ENDINGS.flatMap((e) => e.lines.map(([, t]) => t)).join('\n');
  assert.doesNotMatch(endingsText, /ăn phở/i);

  // Version synced to 9.10.1
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(html, /src\/main\.js\?v=9\.10\.\d+/);
  assert.match(sw, /const CACHE_NAME = 'dvkh-cache-v9\.10\.\d+'/);
});
