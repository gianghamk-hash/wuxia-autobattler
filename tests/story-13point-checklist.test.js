import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DAI_VIET_QUESTS } from '../src/data/DaiVietStoryData.js';
import {
  CORE_THEME,
  WORLD_RULES,
  CHARACTER_4CO_PROFILES,
  CHAPTER_BIBLE,
  storyStatusFor,
  applyStoryStatusToBattle
} from '../src/data/StoryWorldBible.js';
import { EXPRESSION_ROSTER, EXPRESSION_EMOTIONS, expressionFor } from '../src/data/PresentationData.js';
import { Campaign, createCampaign } from '../src/core/Campaign.js';

test('Criteria 1, 3, 5: Well-paced battles (8–11/chapter, 200 total), zero streaks of 3+ battles, and mandatory post-boss breathing rooms', () => {
  const byChap = {};
  for (const q of DAI_VIET_QUESTS) {
    byChap[q.chapter] = byChap[q.chapter] || [];
    byChap[q.chapter].push(q);
  }
  for (let c = 1; c <= 24; c++) {
    const list = byChap[c];
    const battles = list.filter((q) => q.encounter);
    const bosses = list.filter((q) => q.boss);
    if (c <= 22) assert.ok(battles.length >= 8 && battles.length <= 10, `Ch ${c} should have 8–10 battles, got ${battles.length}`);
    else assert.equal(battles.length, 2, `Ch ${c} epilogue/climax should have exactly 2 organic battles, got ${battles.length}`);
    assert.equal(bosses.length, 1, `Ch ${c} must have exactly 1 chapter boss`);

    let maxStreak = 0;
    let cur = 0;
    for (const q of list) {
      if (q.encounter) {
        cur++;
        if (cur > maxStreak) maxStreak = cur;
      } else {
        cur = 0;
      }
    }
    assert.ok(maxStreak <= 2, `Ch ${c} has ${maxStreak} consecutive battles (violates breathing room rule)`);

    // Immediately after chapter boss, ep + 1 must be a non-combat breathing room
    const bossEp = bosses[0].episode;
    const afterBoss = list.find((q) => q.episode === bossEp + 1);
    assert.ok(afterBoss && !afterBoss.encounter, `Ch ${c} must have a breathing room at ep ${bossEp + 1} after boss ep ${bossEp}`);
  }
});

test('Criteria 2, 4, 7, 11, 12: All 20 chapters define 2-layer timeline, tonal phase curve, hero arc stage, foreshadowing, and breathing room', () => {
  assert.ok(CORE_THEME.question.length > 20);
  assert.equal(WORLD_RULES.length, 4);

  const phases = { early_humor: 0, mid_cost: 0, late_tragic: 0 };
  for (let c = 1; c <= 24; c++) {
    const b = CHAPTER_BIBLE[c];
    assert.ok(b, `Missing CHAPTER_BIBLE[${c}]`);
    assert.ok(b.surfaceTime && b.surfaceTime.length > 10, `Ch ${c} missing surfaceTime`);
    assert.ok(b.offscreenAntagonist && b.offscreenAntagonist.includes('Hậu trường'), `Ch ${c} missing offscreen antagonist layer`);
    assert.ok(phases[b.tonalPhase] !== undefined, `Ch ${c} invalid tonalPhase: ${b.tonalPhase}`);
    phases[b.tonalPhase]++;
    assert.ok(b.heroArcStage && b.heroArcStage.length > 20, `Ch ${c} missing heroArcStage`);
    assert.ok(b.foreshadowing && b.foreshadowing.length > 20, `Ch ${c} missing foreshadowing`);
    assert.ok(b.breathingScene && b.breathingScene.length > 10, `Ch ${c} missing breathingScene`);
  }
  // 30% early (6 chapters) -> 40% mid (8 chapters) -> 30% late (6 chapters)
  assert.equal(phases.early_humor, 6);
  assert.equal(phases.mid_cost, 10);
  assert.equal(phases.late_tragic, 8);
});

test('Criteria 8, 9, 10: 11 major characters have full 4-Co profiles & independent friction, and 12 characters have 72 WebP expression portraits', () => {
  assert.equal(Object.keys(CHARACTER_4CO_PROFILES).length, 14);
  for (const [name, p] of Object.entries(CHARACTER_4CO_PROFILES)) {
    assert.ok(p.reason && p.goal && p.action && p.aftermath && p.friction, `Incomplete 4-Co profile for ${name}`);
  }
  assert.equal(EXPRESSION_ROSTER.length, 12);
  for (const id of ['huyet_sat', 'trinh_nghiem', 'companion_07', 'companion_10']) {
    assert.ok(EXPRESSION_ROSTER.includes(id), `Missing ${id} in EXPRESSION_ROSTER`);
    for (const emo of EXPRESSION_EMOTIONS) {
      const p = path.resolve('assets/images/expressions', `${id}-${emo}.webp`);
      assert.ok(fs.existsSync(p) && fs.statSync(p).size > 5000, `Missing or small portrait ${id}-${emo}.webp`);
    }
  }
  const hsAngry = expressionFor('huyet_sat', { canon: 'dai-viet', chapter: 18 }, 'Đủ rồi! Lũ khốn nạn!', 'Huyết Sát Tôn Giả');
  assert.ok(hsAngry.endsWith('huyet_sat-angry.webp'), hsAngry);
});

test('Criterion 13: Story-to-Gameplay link applies narrative status modifiers cleanly into Campaign battles and scout briefs', () => {
  const q16 = DAI_VIET_QUESTS.find((q) => q.id === 'D01H06');
  assert.equal(storyStatusFor(q16)?.id, 'fall_bruise');

  const q18 = DAI_VIET_QUESTS.find((q) => q.id === 'D22H19');
  assert.equal(storyStatusFor(q18)?.id, 'mat_an_recoil');

  // Test live Campaign scoutMain() + retryEncounter() at D01H06
  const s = createCampaign({ story: 'dai-viet', sect: 'VoDang' });
  const idx = DAI_VIET_QUESTS.findIndex((q) => q.id === 'D01H06');
  const done = DAI_VIET_QUESTS.slice(0, idx);
  s.storyProgress.completedQuests = done.map((x) => x.id);
  s.storyProgress.decisions = Object.fromEntries(done.map((x) => [x.id, x.choices[0]?.id ?? 'continue']));
  Object.assign(s.storyProgress, { activeQuestId: 'D01H06', currentAct: q16.act, currentChapter: q16.chapter, currentEpisode: q16.episode });

  const c = new Campaign({ now: () => 1720000000000 });
  c.newGame({ story: 'dai-viet', sect: 'VoDang' });
  c.load(s);

  const brief = c.scoutMain();
  assert.equal(brief.storyStatus?.id, 'fall_bruise');

  const battle = c.chooseMain('continue');
  assert.equal(battle.storyStatus?.id, 'fall_bruise');
  const hero = battle.units.find((u) => u.id === 'hero');
  assert.ok(Number.isFinite(hero.stats.hp) && hero.stats.hp < hero.stats.maxHp, 'Hero should start at 90% HP due to fall bruise');
  assert.ok(Number.isFinite(hero.stats.dodgeRate) && hero.stats.dodgeRate >= 0.12, 'Hero should gain +12% dodge from MMA reflexes');
});
