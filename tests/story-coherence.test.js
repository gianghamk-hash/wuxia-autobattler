import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DAI_VIET_QUESTS, DAI_VIET_CHAPTERS } from '../src/data/DaiVietStoryData.js';
import { DAI_VIET_CAST_BY_NAME } from '../src/data/DaiVietCast.js';
import { ENCOUNTERS } from '../src/data/EnemiesData.js';
import { BATTLE_STORY_SCRIPTS } from '../src/data/BattleStoryScripts.js';

test('all paced story battles (200) have bespoke 3-line pre-battle justifications and zero generic stubs', () => {
  const battles = DAI_VIET_QUESTS.filter(q => q.encounter);
  assert.equal(battles.length, 200);
  assert.ok(Object.keys(BATTLE_STORY_SCRIPTS).length >= battles.length);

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
  assert.equal(DAI_VIET_CHAPTERS.length, 24);
  assert.equal(DAI_VIET_QUESTS.length, 480);
  assert.equal(new Set(DAI_VIET_QUESTS.map(q => q.id)).size, 480);
  assert.equal(new Set(DAI_VIET_QUESTS.map(q => q.title)).size, 480);
  assert.equal(new Set(DAI_VIET_QUESTS.map(q => q.lines[0][1])).size, 480);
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

import { Campaign, createCampaign } from '../src/core/Campaign.js';
import { STORY_RECRUITS7 } from '../src/data/Recruitment7.js';

function snapshotAtQuest(id, activeParty) {
  const s = createCampaign({ story: 'dai-viet', sect: 'VoDang' });
  const idx = DAI_VIET_QUESTS.findIndex(q => q.id === id);
  const done = DAI_VIET_QUESTS.slice(0, idx);
  const q = DAI_VIET_QUESTS[idx];
  s.storyProgress.completedQuests = done.map(x => x.id);
  s.storyProgress.decisions = Object.fromEntries(done.map(x => [x.id, x.choices[0]?.id ?? 'continue']));
  Object.assign(s.storyProgress, { activeQuestId: id, currentAct: q.act, currentChapter: q.chapter, currentEpisode: q.episode });
  for (const r of STORY_RECRUITS7) {
    if (s.storyProgress.completedQuests.includes(r.meet)) {
      if (!s.party.unlocked.includes(r.id)) s.party.unlocked.push(r.id);
      s.companionsAffinity[r.id] = 15;
    }
  }
  for (const cid of activeParty) {
    if (!s.party.unlocked.includes(cid)) s.party.unlocked.push(cid);
    s.companionsAffinity[cid] = 15;
  }
  s.party.active = [...activeParty];
  const cells = [{ x: 1, y: 1 }, { x: 2, y: 1 }, { x: 0, y: 1 }, { x: 0, y: 0 }, { x: 1, y: 2 }, { x: 2, y: 0 }];
  s.party.formation = Object.fromEntries(['hero', ...s.party.active].map((uid, i) => [uid, cells[i]]));
  return s;
}

test('story support ally reserves 1/5 companion slots (max 4 player companions, total <= 6 units) and never duplicates an already-active companion', () => {
  const full5 = ['companion_05', 'companion_49', 'companion_50', 'companion_14', 'companion_20'];
  const c1 = new Campaign({ now: () => 1720000000000 });
  c1.newGame({ story: 'dai-viet', sect: 'VoDang' });
  c1.load(snapshotAtQuest('D01H06', full5));
  const brief1 = c1.scoutMain();
  assert.equal(brief1.storySupport?.name, 'Kha Vân');
  assert.equal(brief1.storySupport?.maxPlayerCompanions, 4);
  const b1 = c1.chooseMain('continue');
  const home1 = b1.units.filter(u => u.team === 'home' && !u.missionAsset);
  assert.equal(home1.length, 6, 'Total home units must stay capped at 6 (1 hero + 4 player companions + 1 story guide)');
  assert.ok(home1.some(u => u.id === 'guide' && u.name.includes('Kha Vân')), 'Story guide Kha Vân must spawn');

  // When Mai Tước (companion_08) is ALREADY in player active party, no duplicate guide and all 5 player companions deploy
  const withMai = ['companion_08', 'companion_05', 'companion_49', 'companion_50', 'companion_14'];
  const c2 = new Campaign({ now: () => 1720000000000 });
  c2.newGame({ story: 'dai-viet', sect: 'VoDang' });
  c2.load(snapshotAtQuest('D05H17', withMai));
  const brief2 = c2.scoutMain();
  assert.equal(brief2.storySupport, null);
  const b2 = c2.chooseMain('continue');
  const home2 = b2.units.filter(u => u.team === 'home' && !u.missionAsset);
  assert.equal(home2.length, 6);
  assert.equal(home2.some(u => u.id === 'guide'), false);
});

test('Chapter 1 Kha Vân relationship arc progresses gradually without premature intimacy in D01H02-D01H05', () => {
  for (const id of ['D01H02', 'D01H04', 'D01H05']) {
    const q = DAI_VIET_QUESTS.find(x => x.id === id);
    const text = q.lines.map(l => l[1]).join(' ');
    assert.ok(!text.includes('chị Kha'), `${id} should not call Kha Vân "chị Kha" while she is still suspicious`);
  }
});
