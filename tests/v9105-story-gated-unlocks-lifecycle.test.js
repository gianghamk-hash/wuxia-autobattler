import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Campaign, createCampaign } from '../src/core/Campaign.js';
import { rollGacha } from '../src/core/Gacha.js';
import { COMPANIONS } from '../src/data/CompanionsData.js';
import { DAI_VIET_QUESTS, DAI_VIET_BY_ID } from '../src/data/DaiVietStoryData.js';
import { DAI_VIET_CAST_BY_ID, PLOT_UNLOCKS, storyPoolAllows } from '../src/data/DaiVietCast.js';
import { STORY_RECRUITS7 } from '../src/data/Recruitment7.js';
import { EXTRA_44_STORY_CAST, EXTRA_44_DEBUT_QUEST } from '../src/data/AllCompanionsStoryArcs.js';
import { companionLifecycle, STORY_COMPANION_LIFECYCLE, GUEST_ALLY_LIFECYCLE } from '../src/data/CompanionLifecycleData.js';

test('v9.10.5: D02H11 (Ch 2) never spawns Lôi Nam, and Ch 15 guest Sect Masters preserve their true names/portraits', () => {
  const prepAt = (questId) => {
    const s = createCampaign({ story: 'dai-viet', sect: 'CaiBang', name: 'Trần Phong' });
    const idx = DAI_VIET_QUESTS.findIndex((q) => q.id === questId);
    const done = DAI_VIET_QUESTS.slice(0, idx);
    s.storyProgress.completedQuests = done.map((q) => q.id);
    s.storyProgress.decisions = Object.fromEntries(done.map((q) => [q.id, q.choices?.[0]?.id ?? 'continue']));
    for (const q of done) {
      if (q.recruitCompanion && !s.party.unlocked.includes(q.recruitCompanion)) {
        s.party.unlocked.push(q.recruitCompanion);
        s.companionsAffinity[q.recruitCompanion] = 15;
      }
    }
    const target = DAI_VIET_QUESTS[idx];
    s.storyProgress.activeQuestId = target.id;
    s.storyProgress.currentAct = target.act;
    s.storyProgress.currentChapter = target.chapter;
    s.storyProgress.currentEpisode = target.episode;
    return s;
  };
  const c = new Campaign();
  c.load(prepAt('D02H11'));
  const battle = c.chooseMain(DAI_VIET_BY_ID.D02H11.choices[0].id);
  const homeUnits = battle.units.filter((u) => u.team === 'home');
  assert.ok(
    !homeUnits.some((u) => u.name.includes('Lôi Nam') || u.templateId === 'companion_01'),
    `Lôi Nam must NOT appear in D02H11! Found: ${homeUnits.map((u) => u.name).join(', ')}`
  );

  // Verify Chapter 15 Guest Sect Masters keep their real names (e.g. Bạch Sơn, NOT Lôi Nam)
  const c15 = new Campaign();
  c15.load(prepAt('D15H02'));
  const battle15 = c15.chooseMain(DAI_VIET_BY_ID.D15H02.choices[0].id);
  const guestMaster = battle15.units.find((u) => String(u.id).startsWith('guest_master_'));
  assert.ok(guestMaster, 'Expected guest Sect Master in Ch 15');
  assert.match(guestMaster.name, /\(Khách mời\)$/, `Guest master was renamed to ${guestMaster.name}`);
  assert.ok(!guestMaster.name.includes('Lôi Nam') && !guestMaster.name.includes('Huyền Đạo Trưởng'), `Guest master leaked companion name: ${guestMaster.name}`);
});

test('v9.10.5: No guide in all 530 quests appears before their first story mention, and PLOT_UNLOCKS matches STORY_RECRUITS7', () => {
  const questIdx = Object.fromEntries(DAI_VIET_QUESTS.map((q, i) => [q.id, i]));
  const guides = [...new Set(DAI_VIET_QUESTS.map((q) => q.guide).filter(Boolean))];
  for (const g of guides) {
    const name = DAI_VIET_CAST_BY_ID[g]?.name ?? g;
    const firstMentionIdx = DAI_VIET_QUESTS.findIndex((q) =>
      q.lines.some(([sp, tx]) => sp === name || tx.includes(name))
    );
    const firstGuideIdx = DAI_VIET_QUESTS.findIndex((q) => q.guide === g);
    assert.ok(firstMentionIdx >= 0, `Guide ${g} (${name}) has no story mention`);
    assert.ok(
      firstMentionIdx <= firstGuideIdx,
      `Guide ${g} (${name}) appears in battle at ${DAI_VIET_QUESTS[firstGuideIdx].id} before story intro at ${DAI_VIET_QUESTS[firstMentionIdx].id}`
    );
  }
  assert.equal(PLOT_UNLOCKS.companion_10, 'D12H18');
  assert.equal(PLOT_UNLOCKS.companion_07, 'D15H03');
  for (const [cid, qid] of Object.entries(PLOT_UNLOCKS)) {
    const sr = STORY_RECRUITS7.find((p) => p.id === cid);
    assert.equal(sr?.meet, qid, `PLOT_UNLOCKS mismatch for ${cid}`);
    assert.equal(DAI_VIET_BY_ID[qid]?.recruitCompanion, cid, `DAI_VIET_BY_ID mismatch for ${cid}`);
  }
});

test('v9.10.5: Gacha strictly blocks all unintroduced companions in early chapters (even on Epic/Legendary pity)', () => {
  const s = createCampaign({ story: 'dai-viet', sect: 'CaiBang', name: 'Trần Phong' });
  const idx = DAI_VIET_QUESTS.findIndex((q) => q.id === 'D02H11');
  s.storyProgress.completedQuests = DAI_VIET_QUESTS.slice(0, idx).map((q) => q.id);
  s.storyProgress.decisions = Object.fromEntries(DAI_VIET_QUESTS.slice(0, idx).map((q) => [q.id, q.choices?.[0]?.id ?? 'continue']));
  s.storyProgress.activeQuestId = 'D02H11';
  s.storyProgress.currentChapter = 2;
  s.storyProgress.currentEpisode = 11;
  s.inventory.push({ itemId: 'silver', quantity: 50000 });

  // High-tier/late-story characters MUST be blocked at Ch 2 H11
  for (const lateId of ['companion_01', 'companion_08', 'companion_19', 'companion_20', 'companion_48', 'companion_05']) {
    assert.equal(storyPoolAllows(s, lateId), false, `${lateId} should be locked in Ch 2`);
  }

  // Roll 80 times (triggering Epic & Legendary pity) and verify EVERY result is allowed at Ch 2
  let cur = s;
  for (let i = 0; i < 16; i++) {
    const draw = rollGacha(cur, 5, { random: () => 0.999, now: 1000 + i });
    cur = draw.session;
    for (const r of draw.results) {
      assert.equal(
        storyPoolAllows(s, r.id),
        true,
        `Gacha leaked unintroduced character ${r.id} (${DAI_VIET_CAST_BY_ID[r.id]?.name}) in Chapter 2!`
      );
    }
  }

  // Verify every EXTRA_44 companion unlocks once its debut quest is completed
  for (const extra of EXTRA_44_STORY_CAST) {
    const debut = EXTRA_44_DEBUT_QUEST[extra.id];
    assert.ok(debut, `Missing debut quest for ${extra.id}`);
    const sAfter = createCampaign({ story: 'dai-viet', sect: 'ThieuLam', name: 'Trần Phong' });
    sAfter.storyProgress.completedQuests.push(debut);
    assert.equal(storyPoolAllows(sAfter, extra.id), true, `${extra.id} should unlock after ${debut}`);
  }
});

test('v9.10.5: All 61 companions & guest allies have complete joinReason, purpose, and departure/leaveReason metadata', () => {
  for (const c of COMPANIONS) {
    const lc = companionLifecycle(c.id);
    assert.ok(lc, `Missing lifecycle for ${c.id}`);
    assert.ok(lc.joinQuest && /^D\d+H\d+$/.test(lc.joinQuest), `Invalid joinQuest for ${c.id}`);
    assert.ok(lc.joinReason.length >= 20, `Short joinReason for ${c.id}`);
    assert.ok(lc.purpose.length >= 15, `Short purpose for ${c.id}`);
    assert.ok(lc.leaveReason.length >= 20, `Short leaveReason for ${c.id}`);
  }
  assert.equal(Object.keys(STORY_COMPANION_LIFECYCLE).length, 17);
  assert.ok(GUEST_ALLY_LIFECYCLE.kha_van.leaveReason.length >= 20);
  assert.ok(GUEST_ALLY_LIFECYCLE.five_masters.leaveReason.length >= 20);

  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(html, /9\.10\.(?:[2-9]|\d{2,})/);
  assert.match(sw, /dvkh-cache-v9\.10\.(?:[2-9]|\d{2,})/);
});
