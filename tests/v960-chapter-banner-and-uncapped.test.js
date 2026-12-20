import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  DAI_VIET_QUESTS,
  MAX_STORY_CHAPTER,
  TOTAL_STORY_CHAPTERS
} from '../src/data/DaiVietStoryData.js';
import {
  ChapterBannerUI,
  formatChapterNumber,
  formatChapterBannerText
} from '../src/ui/ChapterBannerUI.js';

test('v9.6.0: Story is unlocked beyond 24 chapters (Chapter 25 Quần Hùng Tái Khởi added, 500 quests across 26 chapters)', () => {
  assert.ok(MAX_STORY_CHAPTER >= 25, `Expected MAX_STORY_CHAPTER >= 25, got ${MAX_STORY_CHAPTER}`);
  assert.ok(TOTAL_STORY_CHAPTERS >= 26, `Expected TOTAL_STORY_CHAPTERS >= 26, got ${TOTAL_STORY_CHAPTERS}`);
  assert.ok(DAI_VIET_QUESTS.length >= 500);

  const ch25 = DAI_VIET_QUESTS.filter((q) => q.chapter === 25);
  assert.equal(ch25.length, 10, 'Chapter 25 should have 10 episodes');
  assert.equal(ch25[0].id, 'D25H01');
  assert.equal(ch25.at(-1).id, 'D25H10');
  assert.ok(DAI_VIET_QUESTS.at(-1).ending === true);

  // Verify engine modules no longer hardcode 24-chapter cap
  for (const file of ['src/core/Loot.js', 'src/core/SideActivities.js', 'src/core/WorldCampaign.js', 'src/ui/V900ActivitiesUI.js']) {
    const src = fs.readFileSync(file, 'utf8');
    assert.ok(src.includes('MAX_STORY_CHAPTER'), `${file} should use dynamic MAX_STORY_CHAPTER`);
  }
});

test('v9.6.0: All cutscenes are removed from App.js & index.html, replaced by ChapterBannerUI ("Chapter N" + Name)', () => {
  const appSrc = fs.readFileSync('src/core/App.js', 'utf8');
  assert.ok(!appSrc.includes('CutscenePlayer'), 'App.js must not import or instantiate CutscenePlayer');
  assert.ok(!appSrc.includes('playChapterCutscene'), 'App.js must not call playChapterCutscene');
  assert.ok(!appSrc.includes('playCaoLeDefeat'), 'App.js must not call battle climax cutscenes');
  assert.ok(appSrc.includes('ChapterBannerUI'), 'App.js must wire ChapterBannerUI');
  assert.ok(appSrc.includes('this.chapterBanner.show('), 'App.js must show ChapterBannerUI on chapter transitions');

  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(!html.includes('id="cutscene-modal"'), 'index.html must remove #cutscene-modal');
  assert.ok(html.includes('id="chapter-banner-modal"'), 'index.html must include #chapter-banner-modal');
  assert.ok(html.includes('id="chapter-banner-number"'));
  assert.ok(html.includes('id="chapter-banner-title"'));

  const css = fs.readFileSync('s26-zero-scroll.css', 'utf8');
  assert.ok(css.includes('.chapter-banner-modal'));
  assert.ok(css.includes('.chapter-banner-number'));
  assert.ok(css.includes('.chapter-banner-title'));
});

test('v9.6.0: ChapterBannerUI formats "Chapter <number>" + clean chapter title for every chapter including 21B & 25, and versions synced to 9.6.0', () => {
  assert.equal(formatChapterNumber(1), '1');
  assert.equal(formatChapterNumber(21.5), '21B');
  assert.equal(formatChapterNumber(25), '25');

  const seen = new Map();
  for (const q of DAI_VIET_QUESTS) {
    if (!seen.has(q.chapter)) seen.set(q.chapter, q.chapterTitle);
  }
  assert.ok(seen.size >= 26);

  for (const [ch, title] of seen.entries()) {
    const formatted = formatChapterBannerText(ch, title);
    assert.ok(formatted.label.startsWith('Chapter '), `Banner label must start with "Chapter ": ${formatted.label}`);
    assert.ok(formatted.title.length >= 4, `Banner title must be non-empty for Ch ${ch}`);
    assert.ok(!/^Chương\s+\d+/i.test(formatted.title), `Redundant prefix not stripped for Ch ${ch}: ${formatted.title}`);
  }

  const banner = new ChapterBannerUI();
  let called = false;
  const res = banner.show({ chapter: 25, chapterTitle: 'Quần Hùng Tái Khởi', onDone: () => { called = true; } });
  assert.equal(res.label, 'Chapter 25');
  assert.equal(res.title, 'Quần Hùng Tái Khởi');
  assert.equal(called, true);

  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(html, /game-bundle\.css\?v=9\.(?:1\d|[6-9])\.[0-9]+/);
  assert.match(html, /s26-zero-scroll\.css\?v=9\.(?:1\d|[6-9])\.[0-9]+/);
  assert.match(html, /src\/main\.js\?v=9\.(?:1\d|[6-9])\.[0-9]+/);
  assert.match(sw, /const CACHE_NAME = 'dvkh-cache-v9\.(?:1\d|[6-9])\.[0-9]+'/);
});
