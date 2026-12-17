import test from 'node:test';
import assert from 'node:assert/strict';
import { SECTS } from '../src/data/SectsData.js';
import { HERO_SKILLS } from '../src/data/HeroSkillsData.js';
import { SKILLS_BY_ID } from '../src/data/SkillTreeData.js';
import { ENEMY_ARCHETYPES } from '../src/data/EnemyArchetypes.js';
import { STORY_CHOICE_REACTIONS, choiceReactionFor, STORY_CROSS_CHAPTER_CALLBACKS } from '../src/data/StoryChoicesData.js';
import { karmaEndingEpilogue } from '../src/data/KarmaTiersData.js';
import { DAI_VIET_BY_ID, DAI_VIET_ENDINGS, daiVietLines, endingLinesWithKarma } from '../src/data/DaiVietStoryData.js';
import { PHASE2_DIALOGUES } from '../src/combat/BossDirector.js';

test('v8.8.0 Balance: 5-sect tuning & enemy backline targeting', () => {
  assert.ok(SECTS.ThieuLam.baseStats.physicalAtk >= 82);
  assert.ok(SECTS.ThieuLam.baseStats.attackSpeed >= 0.8);
  assert.ok(HERO_SKILLS.ThieuLam.ultimate.dmgMultiplier >= 1.75);
  assert.ok(SKILLS_BY_ID.ThieuLam_t4_guard.ultimate.dmgMultiplier >= 2.0);
  assert.ok(SECTS.NgaMi.passive.healMultiplier >= 1.0);
  assert.ok(SKILLS_BY_ID.CaiBang_t4_attack.ultimate.dmgMultiplier <= 2.7);
  assert.ok(SKILLS_BY_ID.DuongMon_t4_attack.ultimate.dmgMultiplier <= 2.3);
  assert.equal(ENEMY_ARCHETYPES.troop_archer.autoAttack.targetType, 'farthest_enemy');
  assert.equal(ENEMY_ARCHETYPES.troop_shadow.ultimate.targetType, 'farthest_enemy');
  assert.equal(ENEMY_ARCHETYPES.mech_ballista.autoAttack.targetType, 'farthest_enemy');
});

test('v8.8.0 Story: Immediate companion reactions & 12 cross-chapter callbacks', () => {
  assert.ok(Object.keys(STORY_CHOICE_REACTIONS).length >= 12);
  const rx = choiceReactionFor('D01H07', 'heart_wit');
  assert.equal(rx.speaker, 'Bé Na');
  assert.ok(rx.text.length > 10);
  const fallback = choiceReactionFor('D09H19', 'tactic_flank');
  assert.ok(fallback && fallback.speaker && fallback.text);

  assert.ok(STORY_CROSS_CHAPTER_CALLBACKS.length >= 12);
  const q10 = DAI_VIET_BY_ID.D10H10;
  const mockSession = {
    hero: { name: 'Trần Phong', sect: 'CaiBang' },
    storyProgress: { storyRevision: 4, decisions: { D03H06: 'continue' }, karmaScore: 60 }
  };
  const lines = daiVietLines(q10, mockSession);
  assert.ok(lines.some(([sp, txt]) => sp === 'Mộc An' && txt.includes('giáo án')));
});

test('v8.8.0 Story: Boss Phase 2 dialogues & 4-tier Karma-enhanced endings', () => {
  assert.ok(Object.keys(PHASE2_DIALOGUES).length >= 13);
  assert.ok(PHASE2_DIALOGUES.cao_le.length > 10);
  assert.ok(PHASE2_DIALOGUES.trinh_nghiem.length > 10);

  for (const ending of DAI_VIET_ENDINGS) {
    const low = karmaEndingEpilogue(ending.id, 5);
    const high = karmaEndingEpilogue(ending.id, 110);
    assert.equal(low.length, 1);
    assert.equal(high.length, 1);
    assert.notEqual(low[0][1], high[0][1]);
    assert.ok(high[0][1].includes('Nhất Đại Hiệp Thánh'));

    const full = endingLinesWithKarma(ending, { storyProgress: { karmaScore: 110 } });
    assert.equal(full.length, ending.lines.length + 1);
  }
});
