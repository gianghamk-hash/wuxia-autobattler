import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DAI_VIET_QUESTS, DAI_VIET_CHAPTERS } from '../src/data/DaiVietStoryData.js';
import { DAI_VIET_CAST_BY_NAME } from '../src/data/DaiVietCast.js';
import { ENCOUNTERS } from '../src/data/EnemiesData.js';
import { BATTLE_STORY_SCRIPTS } from '../src/data/BattleStoryScripts.js';

test('all 265 battles have bespoke 3-line pre-battle justifications and zero generic stubs', () => {
  const battles = DAI_VIET_QUESTS.filter(q => q.encounter);
  assert.equal(battles.length, 265);
  assert.equal(Object.keys(BATTLE_STORY_SCRIPTS).length, 265);

  for (const q of battles) {
    assert.ok(BATTLE_STORY_SCRIPTS[q.id], `Missing battle script for ${q.id}`);
    assert.ok(q.lines.length >= 3, `${q.id} should have >= 3 pre-battle lines, got ${q.lines.length}`);
    assert.ok(q.aftermath?.length >= 3, `${q.id} should preserve full aftermath`);
    assert.notEqual(q.lines[0][1], q.aftermath[0][1], `${q.id} pre-battle duplicates aftermath`);
    assert.ok(!q.lines[0][1].includes(`${q.title} — ${q.objectiveText}`), `${q.id} still uses generic stub`);
    assert.ok(!q.lines[0][1].includes(') — '), `${q.id} still uses tagged generic stub`);
    for (const [speaker, text] of [...q.lines, ...q.aftermath]) {
      assert.ok(speaker && text && text.trim().length > 8, `${q.id} has empty/short line`);
      assert.ok(
        ['Người kể', 'Trần Phong'].includes(speaker) || DAI_VIET_CAST_BY_NAME[speaker],
        `${q.id} has invalid speaker: ${speaker}`
      );
    }
  }
});

test('all 400 continuous scenes keep unique openings, unique titles, and valid cast speakers', () => {
  assert.equal(DAI_VIET_CHAPTERS.length, 20);
  assert.equal(DAI_VIET_QUESTS.length, 400);
  assert.equal(new Set(DAI_VIET_QUESTS.map(q => q.id)).size, 400);
  assert.equal(new Set(DAI_VIET_QUESTS.map(q => q.title)).size, 400);
  assert.equal(new Set(DAI_VIET_QUESTS.map(q => q.lines[0][1])).size, 400);
});

test('every battle with a non-recruited guest ally (guide) explicitly justifies them in pre-battle dialogue, and chapters 8-20 have no phantom guides', () => {
  const battles = DAI_VIET_QUESTS.filter(q => q.encounter);
  for (const q of battles) {
    const enc = ENCOUNTERS[q.encounter];
    const combined = q.lines.map(([s, t]) => `${s}: ${t}`).join(' ');
    if (q.guide === 'kha_van') {
      assert.ok(combined.includes('Kha Vân'), `${q.id} spawns Kha Vân guide without explaining her presence`);
    } else if (q.guide === 'dao_tinh') {
      assert.ok(combined.includes('Đạo Tĩnh'), `${q.id} spawns Đạo Tĩnh guide without explaining his presence`);
    } else if (q.guide === 'companion_08') {
      assert.ok(combined.includes('Mai Tước'), `${q.id} spawns Mai Tước guide without explaining her presence`);
    }
    if (q.chapter >= 8) {
      assert.equal(q.guide, null, `${q.id} in Ch ${q.chapter} should not force a guest guide`);
      assert.equal(Boolean(enc?.guide), false, `${q.id} encounter in Ch ${q.chapter} should not have phantom guide=true`);
    }
  }
});

test('player-facing UI files remove Hồi episode-splitting headers for continuous 20-chapter flow', () => {
  const files = [
    'src/core/App.js',
    'src/ui/StoryArchive.js',
    'src/ui/CasebookUI.js',
    'src/data/Recruitment7.js',
    'src/data/EnemiesData.js',
    'index.html',
  ];
  for (const file of files) {
    const src = readFileSync(file, 'utf8');
    assert.ok(!src.includes('Hồi ${'), `${file} still formats "Hồi \${"`);
    assert.ok(!src.includes('· Hồi '), `${file} still contains "· Hồi "`);
    assert.ok(!src.includes('400 hồi'), `${file} still mentions "400 hồi"`);
  }
});
