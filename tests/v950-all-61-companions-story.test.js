import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { COMPANIONS } from '../src/data/CompanionsData.js';
import {
  DAI_VIET_CAST,
  DAI_VIET_CAST_BY_ID,
  DAI_VIET_CAST_BY_NAME,
  characterStoryRole,
  storyPoolAllows
} from '../src/data/DaiVietCast.js';
import { DAI_VIET_QUESTS } from '../src/data/DaiVietStoryData.js';
import { EXTRA_44_STORY_CAST, ALL_COMPANIONS_SCENES } from '../src/data/AllCompanionsStoryArcs.js';
import { createCampaign } from '../src/core/Campaign.js';

test('v9.5.0: All 61/61 companions are registered in DAI_VIET_CAST with verified WebP portraits and progressive roles', () => {
  assert.equal(COMPANIONS.length, 61);
  assert.equal(EXTRA_44_STORY_CAST.length, 44);

  for (const c of COMPANIONS) {
    const entry = DAI_VIET_CAST_BY_ID[c.id];
    assert.ok(entry, `Companion ${c.id} (${c.name}) missing from DAI_VIET_CAST`);
    assert.ok(entry.name && entry.name.length >= 2, `Missing Dai Viet name for ${c.id}`);
    assert.ok(DAI_VIET_CAST_BY_NAME[entry.name], `Name index missing for ${entry.name}`);
    assert.ok(fs.existsSync(entry.portrait), `Missing portrait file for ${c.id}: ${entry.portrait}`);
  }

  for (const extra of EXTRA_44_STORY_CAST) {
    const rEarly = characterStoryRole(extra.id, 3);
    const rWar = characterStoryRole(extra.id, 18);
    const rPeace = characterStoryRole(extra.id, 24);
    assert.ok(rEarly.length > 10 && rWar.length > 10 && rPeace.length > 10);
    assert.notEqual(rEarly, rPeace, `Expected progressive role evolution for ${extra.name}`);
  }
});

test('v9.5.0: All 61/61 companions speak directly in DAI_VIET_QUESTS and every one of the 44 new companions has >= 3 distinct story appearances', () => {
  const appearances = new Map();
  const chaptersBySpeaker = new Map();

  for (const q of DAI_VIET_QUESTS) {
    const speakersInQuest = new Set((q.lines || []).map((l) => l[0]));
    for (const sp of speakersInQuest) {
      appearances.set(sp, (appearances.get(sp) || 0) + 1);
      if (!chaptersBySpeaker.has(sp)) chaptersBySpeaker.set(sp, new Set());
      chaptersBySpeaker.get(sp).add(q.chapter);
    }
  }

  // Every single one of the 61 companions must speak directly in DAI_VIET_QUESTS
  for (const c of COMPANIONS) {
    const dvName = DAI_VIET_CAST_BY_ID[c.id].name;
    const count = appearances.get(dvName) || 0;
    assert.ok(count >= 1, `Companion ${c.id} (${dvName}) never speaks in DAI_VIET_QUESTS`);
  }

  // Every one of the 44 newly integrated companions must appear in >= 3 distinct quests across >= 2 chapters
  for (const extra of EXTRA_44_STORY_CAST) {
    const count = appearances.get(extra.name) || 0;
    const chCount = chaptersBySpeaker.get(extra.name)?.size || 0;
    assert.ok(count >= 3, `${extra.name} (${extra.id}) only appears in ${count} quest(s), expected >= 3`);
    assert.ok(chCount >= 2, `${extra.name} (${extra.id}) only spans ${chCount} chapter(s), expected >= 2`);
  }

  // All 5 Tier-5 Legends must appear in Chapter 21B (Thỉnh Võ Phá Thiên) and Chapter 22 (Chi Lăng)
  const tier5Names = ['Lạc Hồng Long Đế', 'Trường Sơn Kiếm Tôn', 'Thiên Hương Thánh Nữ', 'Vô Cực Kiếm Thần', 'Tửu Tiên Vô Ảnh'];
  for (const name of tier5Names) {
    const chs = chaptersBySpeaker.get(name);
    assert.ok(chs?.has(21.5), `Tier 5 legend ${name} must appear in Ch 21B (Thỉnh Võ Tản Viên)`);
    assert.ok(chs?.has(22), `Tier 5 legend ${name} must appear in Ch 22 (Chi Lăng)`);
  }

  assert.ok(Object.keys(ALL_COMPANIONS_SCENES).length >= 130, 'Expected >= 130 enriched story quests');
});

test('v9.5.0: Story integrity preserved (490 quests, >= 3 lines each, no markdown asterisks, Gacha pool intact, v9.5.0 synced)', () => {
  assert.ok(DAI_VIET_QUESTS.length >= 490);
  for (const q of DAI_VIET_QUESTS) {
    assert.ok(q.lines.length >= 3, `Quest ${q.id} has fewer than 3 lines`);
    for (const [sp, text] of q.lines) {
      assert.ok(!String(text).includes('*'), `Unstripped markdown asterisk in ${q.id} (${sp})`);
    }
  }

  // Ensure all 44 newly integrated companions unlock in Gacha pool once their story debut is reached
  const session = createCampaign({ story: 'dai-viet', sect: 'ThieuLam', name: 'Trần Phong' });
  session.storyProgress.currentChapter = 25;
  for (const extra of EXTRA_44_STORY_CAST) {
    assert.equal(storyPoolAllows(session, extra.id), true, `Gacha pool blocked ${extra.id} after story debut`);
  }

  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(html, /game-bundle\.css\?v=9\.(?:1\d|[5-9])\.[0-9]+/);
  assert.match(html, /s26-zero-scroll\.css\?v=9\.(?:1\d|[5-9])\.[0-9]+/);
  assert.match(html, /src\/main\.js\?v=9\.(?:1\d|[5-9])\.[0-9]+/);
  assert.match(sw, /const CACHE_NAME = 'dvkh-cache-v9\.(?:1\d|[5-9])\.[0-9]+'/);
});

test('v9.5.1: All 5 story timeline & tone nitpicks are resolved (D01H03, D13H05, D18H17, D19H15, D22H05/D22H06)', () => {
  const byId = Object.fromEntries(DAI_VIET_QUESTS.map((q) => [q.id, q]));
  // 1. D22H05 remains pure villain-layer scene (no heroes cutting fuses prematurely); Đường Thập Nhị acts in D22H06
  assert.ok(!byId.D22H05.lines.some(([sp]) => sp === 'Đường Thập Nhị' || sp === 'Mai Tước'));
  assert.ok(byId.D22H06.lines.some(([sp]) => sp === 'Đường Thập Nhị'));
  assert.ok(byId.D22H06.lines.some(([sp]) => sp === 'Thiềm Thừ Bà Bà'));

  // 2. D13H05 Hoa Khôi warning does not spoil Huyền Cơ Tử before D13H07
  const hoaKhoi1305 = byId.D13H05.lines.find(([sp]) => sp === 'Hoa Khôi Lầu Xanh');
  assert.ok(hoaKhoi1305 && !hoaKhoi1305[1].includes('Huyền Cơ Tử'));

  // 3. D19H13 flashback stays intact; Thiềm Thừ Bà Bà acts in D19H15
  assert.ok(!byId.D19H13.lines.some(([sp]) => sp === 'Thiềm Thừ Bà Bà'));
  assert.ok(byId.D19H15.lines.some(([sp]) => sp === 'Thiềm Thừ Bà Bà'));

  // 4. Phúc Đồng forge shield test is in D18H17 (nocturnal forge), not D17H13 battlefield
  assert.ok(!byId.D17H13.lines.some(([sp]) => sp === 'Phúc Đồng Thiết Chưởng'));
  assert.ok(byId.D18H17.lines.some(([sp]) => sp === 'Phúc Đồng Thiết Chưởng'));

  // 5. Chú Tễu bridge encounter occurs on the way to Thợ Bảy's forge (D01H12)
  const d01Nar = byId.D01H12.lines.find(([sp, t]) => sp === 'Người kể' && t.includes('cầu gỗ'));
  assert.ok(d01Nar && d01Nar[1].includes('lò rèn Thợ Bảy'));

  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(html, /src\/main\.js\?v=9\.(?:1\d|[5-9])\.[0-9]+/);
  assert.match(sw, /const CACHE_NAME = 'dvkh-cache-v9\.(?:1\d|[5-9])\.[0-9]+'/);
});
