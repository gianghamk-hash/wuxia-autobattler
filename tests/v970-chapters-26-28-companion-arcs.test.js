import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  DAI_VIET_QUESTS,
  MAX_STORY_CHAPTER,
  TOTAL_STORY_CHAPTERS
} from '../src/data/DaiVietStoryData.js';
import { DAI_VIET_CAST_BY_NAME } from '../src/data/DaiVietCast.js';
import { formatChapterBannerText } from '../src/ui/ChapterBannerUI.js';

test('v9.7.0: Chapters 26-28 (Hải Vân, Vân Đồn, Tứ Hải Quy Tâm) expand main story to 29 chapters / 530 quests', () => {
  assert.equal(MAX_STORY_CHAPTER, 28);
  assert.equal(TOTAL_STORY_CHAPTERS, 29);
  assert.equal(DAI_VIET_QUESTS.length, 530);

  const expected = [
    [26, 'Hải Vân Linh Mạch', 'D26H01', 'D26H10', false],
    [27, 'Vân Đồn Bát Quái', 'D27H01', 'D27H10', false],
    [28, 'Tứ Hải Quy Tâm', 'D28H01', 'D28H10', true]
  ];

  for (const [ch, title, firstId, lastId, isEnding] of expected) {
    const eps = DAI_VIET_QUESTS.filter((q) => q.chapter === ch);
    assert.equal(eps.length, 10, `Chapter ${ch} must have 10 episodes`);
    assert.equal(eps[0].id, firstId);
    assert.equal(eps.at(-1).id, lastId);
    assert.equal(eps[0].chapterTitle, title);
    assert.equal(Boolean(eps.at(-1).ending), isEnding);

    const banner = formatChapterBannerText(ch, title);
    assert.equal(banner.label, `Chapter ${ch}`);
    assert.equal(banner.title, title);

    for (const q of eps) {
      assert.ok(q.lines.length >= 3, `${q.id} must have >= 3 lines`);
      for (const [sp, text] of q.lines) {
        assert.ok(!String(text).includes('*'), `Unstripped markdown asterisk in ${q.id}`);
        if (sp !== 'Người kể' && sp !== 'Trần Phong') {
          assert.ok(DAI_VIET_CAST_BY_NAME[sp], `Unknown speaker "${sp}" in ${q.id}`);
        }
      }
    }
  }

  // D25H10 should now transition smoothly into Ch 26 instead of ending prematurely
  const d25h10 = DAI_VIET_QUESTS.find((q) => q.id === 'D25H10');
  assert.equal(Boolean(d25h10.ending), false);
  assert.equal(DAI_VIET_QUESTS.at(-1).id, 'D28H10');

  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(html, /game-bundle\.css\?v=9\.(?:1\d|[7-9])\.[0-9]+/);
  assert.match(html, /s26-zero-scroll\.css\?v=9\.(?:1\d|[7-9])\.[0-9]+/);
  assert.match(html, /src\/main\.js\?v=9\.(?:1\d|[7-9])\.[0-9]+/);
  assert.match(sw, /const CACHE_NAME = 'dvkh-cache-v9\.(?:1\d|[7-9])\.[0-9]+'/);
});
