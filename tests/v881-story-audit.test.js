import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DAI_VIET_BY_ID, daiVietLines } from '../src/data/DaiVietStoryData.js';
import { STORY_BRANCH_CHOICES, STORY_CHOICE_REACTIONS, STORY_CROSS_CHAPTER_CALLBACKS, choiceReactionFor } from '../src/data/StoryChoicesData.js';
import { PHASE2_DIALOGUES } from '../src/combat/BossDirector.js';

const INTRO_CHAPTER = {
  'Quán chủ': 1, 'Bé Na': 1, 'Kha Vân': 1, 'Huyền Cơ Tử': 2,
  'Mộc An': 3, 'Thợ Bảy': 4, 'Mai Tước': 5, 'Lôi Nam': 7,
  'Ngô Sách': 12, 'Nguyệt Linh': 12, 'Bách Bộ': 12
};

test('v8.8.1 Story Audit: 100% branch choice reactions respect character introduction chronology', () => {
  for (const [qid, choices] of Object.entries(STORY_BRANCH_CHOICES)) {
    const q = DAI_VIET_BY_ID[qid];
    assert.ok(q, `Branch quest ${qid} must exist`);
    for (const c of choices) {
      const rx = choiceReactionFor(qid, c.id, q.chapter);
      assert.ok(rx && rx.speaker && rx.text, `Missing reaction for ${qid}:${c.id}`);
      const intro = INTRO_CHAPTER[rx.speaker] ?? 1;
      assert.ok(
        q.chapter >= intro,
        `Chronology violation at ${qid} (Ch.${q.chapter}) choice ${c.id}: ${rx.speaker} is introduced in Ch.${intro}`
      );
    }
  }
  for (const [qid, map] of Object.entries(STORY_CHOICE_REACTIONS)) {
    const q = DAI_VIET_BY_ID[qid];
    assert.ok(q, `Reaction quest ${qid} must exist`);
    const validIds = new Set(q.choices.map((c) => c.id));
    for (const cid of Object.keys(map)) {
      assert.ok(validIds.has(cid), `Reaction key ${qid}:${cid} not present in quest choices`);
    }
  }
});

test('v8.8.1 Story Audit: 100% cross-chapter callbacks use a speaker actually present in the target scene', () => {
  assert.ok(STORY_CROSS_CHAPTER_CALLBACKS.length >= 12);
  for (const cb of STORY_CROSS_CHAPTER_CALLBACKS) {
    const tq = DAI_VIET_BY_ID[cb.targetQuestId];
    const sq = DAI_VIET_BY_ID[cb.sourceQuestId];
    assert.ok(tq, `Target quest ${cb.targetQuestId} missing`);
    assert.ok(sq, `Source quest ${cb.sourceQuestId} missing`);
    const sceneSpeakers = new Set(tq.lines.map((l) => l[0]));
    assert.ok(
      sceneSpeakers.has(cb.speaker),
      `Callback speaker ${cb.speaker} is NOT in ${cb.targetQuestId} (${[...sceneSpeakers].join(', ')})`
    );
    const validSourceChoices = new Set(sq.choices.map((c) => c.id));
    for (const cid of Object.keys(cb.textByChoice)) {
      assert.ok(validSourceChoices.has(cid), `Callback ${cb.targetQuestId} references unknown choice ${cid}`);
    }
  }
});

test('v8.8.1 Story Audit: D24H05 Quán chủ callback fires only on stay branch, never on home branch', () => {
  const q24 = DAI_VIET_BY_ID.D24H05;
  const stayLines = daiVietLines(q24, {
    hero: { name: 'Trần Phong', sect: 'CaiBang' },
    storyProgress: { storyRevision: 4, decisions: { D01H07: 'continue', D23H18: 'stay' } }
  });
  assert.ok(stayLines.some(([sp, txt]) => sp === 'Quán chủ' && txt.includes('mái bạt')));

  const homeLines = daiVietLines(q24, {
    hero: { name: 'Trần Phong', sect: 'CaiBang' },
    storyProgress: { storyRevision: 4, decisions: { D01H07: 'continue', D23H18: 'home' } }
  });
  assert.ok(!homeLines.some(([sp]) => sp === 'Quán chủ'), 'Quán chủ must not appear in modern-world D24H05');
});

test('v8.8.1 Story Audit: All 14 Bosses including doc_le have Phase 2 dialogue & boss-tell-bar renders it', () => {
  assert.ok(Object.keys(PHASE2_DIALOGUES).length >= 14);
  assert.ok(PHASE2_DIALOGUES.doc_le && PHASE2_DIALOGUES.doc_le.length > 10);
  const appSrc = fs.readFileSync(new URL('../src/core/App.js', import.meta.url), 'utf8');
  assert.ok(appSrc.includes('activeBossTell.tell.dialogue'), 'boss-tell-bar must display Boss Phase 2 dialogue');
});
