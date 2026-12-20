import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DAI_VIET_QUESTS, DAI_VIET_BY_ID } from '../src/data/DaiVietStoryData.js';
import { formatChapterBannerText } from '../src/ui/ChapterBannerUI.js';

test('v9.8.0: Chapter 1 motivates MC Trần Phong and early cast introductions cleanly', () => {
  const d01h01 = DAI_VIET_BY_ID['D01H01'];
  assert.ok(d01h01.lines.length >= 5, 'D01H01 should have enriched prologue lines');
  const introText = d01h01.lines.map(([, t]) => t).join(' ');
  assert.match(introText, /hai mươi sáu tuổi|cascadeur/i);
  assert.match(introText, /Zippo/);
  assert.match(introText, /mẹ/);

  // Kha Vân, Bé Na, Hà Lập, Huyền Cơ Tử, Vũ Bình, Bà Tư all have clear roles on debut
  assert.match(DAI_VIET_BY_ID['D01H02'].lines[0][1], /Kha Vân.*giám sát trật tự lễ khai hội/);
  assert.match(DAI_VIET_BY_ID['D01H03'].lines[0][1], /Bé Na.*con gái nhỏ/);
  assert.match(DAI_VIET_BY_ID['D01H04'].lines[0][1], /Hà Lập.*đội trưởng tuần đinh/);
  assert.match(DAI_VIET_BY_ID['D01H05'].lines[0][1], /Huyền Cơ Tử.*ba năm một lần/);
  assert.match(DAI_VIET_BY_ID['D01H07'].lines[0][1], /Vũ Bình.*cha của Bé Na/);
  assert.match(DAI_VIET_BY_ID['D01H13'].lines[0][1], /Bà Tư.*bà lang hái thuốc/);
});

test('v9.8.0: Chú Tễu Giữ Cầu moved from D01H03 (spilled soup) to D01H12 (bridge to Thợ Bảy forge)', () => {
  const d01h03Speakers = DAI_VIET_BY_ID['D01H03'].lines.map(([s]) => s);
  assert.ok(!d01h03Speakers.includes('Chú Tễu Giữ Cầu'), 'Chú Tễu should no longer appear abruptly in D01H03');
  const d01h12Speakers = DAI_VIET_BY_ID['D01H12'].lines.map(([s]) => s);
  assert.ok(d01h12Speakers.includes('Chú Tễu Giữ Cầu'), 'Chú Tễu should debut naturally on the wooden bridge in D01H12');
});

test('v9.8.0: Previously abrupt companion debuts now carry explicit arrival motivation', () => {
  const checks = [
    ['D01H02', /gốc đa ngoài cổng sân hội/],
    ['D05H16', /trạm tin ngầm của Mai Tước/],
    ['D06H12', /Theo lời gọi đối chiếu của Y sư Thanh Tâm/],
    ['D12H05', /được Đường Lão phái lên đèo khảo sát/],
    ['D12H12', /gửi chim bồ câu hẹn đối chiếu/],
    ['D13H03', /ngồi trú mưa chờ giao thuốc/],
    ['D16H09', /theo đoàn xe thuốc tiếp viện của Đường Môn/],
    ['D16H15', /đi cùng đoàn y sư Tịnh Không/],
    ['D17H10', /được Sơn Lâm Hộ Viện giới thiệu/],
    ['D20H01', /đội trinh sát của Lôi Nam dẫn vào/],
    ['D20H18', /canh giữ Cổ Kho Niêm Phong dưới chân núi Tây Bắc/],
  ];
  for (const [questId, pattern] of checks) {
    const joined = DAI_VIET_BY_ID[questId].lines.map(([, t]) => t).join(' ');
    assert.match(joined, pattern, `${questId} should contain motivated introduction`);
  }
});

test('v9.8.0: ChapterBannerUI dynamically syncs chapter number, title, location, and summary for all 29 chapters', () => {
  const seen = new Set();
  for (const q of DAI_VIET_QUESTS) {
    if (seen.has(q.chapter)) continue;
    seen.add(q.chapter);
    const banner = formatChapterBannerText(q.chapter, q.chapterTitle, {
      location: q.location,
      chapterSummary: q.chapterSummary
    });
    assert.match(banner.label, /^Chapter (21B|\d+)$/);
    assert.ok(banner.title.length >= 4, `Chapter ${q.chapter} banner title missing`);
    assert.ok(banner.location.length >= 4, `Chapter ${q.chapter} banner location missing`);
    assert.ok(banner.summary.length >= 20, `Chapter ${q.chapter} banner summary missing`);
  }
  assert.equal(seen.size, 29);

  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /id="chapter-banner-location"/);
  assert.match(html, /id="chapter-banner-summary"/);
  const app = fs.readFileSync(new URL('../src/core/App.js', import.meta.url), 'utf8');
  assert.match(app, /chapterSummary:\s*quest\.chapterSummary/);
});
