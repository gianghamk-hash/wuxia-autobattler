import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DAI_VIET_QUESTS } from '../src/data/DaiVietStoryData.js';
import {
  CHAPTER_CUTSCENES,
  CHAPTER_CUTSCENE_DURATION,
  getChapterCutsceneByQuest
} from '../src/data/ChapterCutscenesData.js';
import {
  CutscenePlayer,
  CUTSCENE_WIDTH,
  CUTSCENE_HEIGHT,
  CUTSCENE_DURATION
} from '../src/ui/CutscenePlayer.js';
import { createCampaign } from '../src/core/Campaign.js';

test('v9.4.0: All 25 chapters (Ch 1..24 + Ch 21B) have a 20s chapter-ending cutscene matching DAI_VIET_QUESTS', () => {
  const lastQuestByChapter = new Map();
  for (const q of DAI_VIET_QUESTS) {
    lastQuestByChapter.set(q.chapter, q);
  }
  assert.equal(lastQuestByChapter.size, 25, 'DAI_VIET_QUESTS should span 25 chapters (1..24 + 21.5)');
  assert.equal(CHAPTER_CUTSCENES.length, 25, 'CHAPTER_CUTSCENES must cover all 25 chapters');
  assert.equal(CHAPTER_CUTSCENE_DURATION, 20.0);
  assert.equal(CUTSCENE_DURATION, 20.0);

  for (const [ch, lastQuest] of lastQuestByChapter.entries()) {
    const cs = getChapterCutsceneByQuest(lastQuest.id);
    assert.ok(cs, `Missing chapter-ending cutscene for Ch ${ch} (${lastQuest.id})`);
    assert.equal(cs.chapter, ch);
    assert.equal(cs.duration, 20.0, `Ch ${ch} cutscene must be 20s`);
    assert.equal(cs.acts.length, 4, `Ch ${ch} cutscene must have 4 acts`);
    assert.equal(cs.acts[0].start, 0);
    assert.equal(cs.acts[3].end, 20);
    assert.ok(fs.existsSync(cs.bg), `Background asset missing for Ch ${ch}: ${cs.bg}`);
    if (cs.bgHome) {
      assert.ok(fs.existsSync(cs.bgHome), `Home-branch background missing: ${cs.bgHome}`);
    }
    assert.ok(cs.voiceSrc.endsWith('.mp3'), `Ch ${ch} should define optional voiceSrc`);
    assert.ok(cs.videoSrc.endsWith('.mp4'), `Ch ${ch} should define optional videoSrc`);
  }
});

test('v9.4.0: Vertical 9:16 portrait layout enforced in CutscenePlayer, index.html, and CSS', () => {
  assert.equal(CUTSCENE_WIDTH, 450);
  assert.equal(CUTSCENE_HEIGHT, 800);
  assert.equal(CUTSCENE_WIDTH * 16, CUTSCENE_HEIGHT * 9, 'Canvas must be exact 9:16 portrait');

  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.includes('id="cutscene-canvas" width="450" height="800"'));
  assert.ok(html.includes('id="btn-cutscene-voice"'));
  assert.ok(html.includes('id="cutscene-progress-fill"'));
  assert.ok(html.includes('id="cutscene-timer"'));

  const css = fs.readFileSync('s26-zero-scroll.css', 'utf8');
  assert.ok(css.includes('aspect-ratio: 9 / 16'));
});

test('v9.4.0: Hero visual progression resolves exact portrait WebP & supreme art aura across all story stages', () => {
  const player = new CutscenePlayer();

  // Stage 1: Ch 1 Ep 1 -> modern
  const s1 = createCampaign({ story: 'dai-viet', sect: 'ThieuLam', name: 'Trần Phong' });
  const vModern = player.resolveHeroVisual(s1, 1, 1);
  assert.equal(vModern.stage, 'modern');
  assert.ok(fs.existsSync(vModern.portrait));

  // Stage 2: Ch 1 Ep 20 -> traveler
  const vTraveler = player.resolveHeroVisual(s1, 1, 20);
  assert.equal(vTraveler.stage, 'traveler');
  assert.ok(fs.existsSync(vTraveler.portrait));

  // Stage 3: Ch 2 Ep 20..Ch 15 -> exact chosen sect for all 5 sects
  for (const sect of ['ThieuLam', 'VoDang', 'CaiBang', 'NgaMi', 'DuongMon']) {
    const ss = createCampaign({ story: 'dai-viet', sect, name: 'Trần Phong' });
    ss.storyProgress.completedQuests.push('D02H10');
    const vSect = player.resolveHeroVisual(ss, 8, 20);
    assert.equal(vSect.stage, sect);
    assert.equal(vSect.hasSupremeArt, false);
    assert.ok(fs.existsSync(vSect.portrait), `Missing sect portrait: ${vSect.portrait}`);
  }

  // Stage 4: Ch 16 Ep 10 -> grief
  const vGrief = player.resolveHeroVisual(s1, 16, 10);
  assert.equal(vGrief.stage, 'grief');
  assert.ok(fs.existsSync(vGrief.portrait));

  // Stage 5: Ch 16 Ep 20..Ch 22 -> commander (+ Supreme Art from Ch 21B)
  const vCmd16 = player.resolveHeroVisual(s1, 16, 20);
  assert.equal(vCmd16.stage, 'commander');
  assert.equal(vCmd16.hasSupremeArt, false);
  assert.ok(fs.existsSync(vCmd16.portrait));

  const vCmd21B = player.resolveHeroVisual(s1, 21.5, 10);
  assert.equal(vCmd21B.stage, 'commander');
  assert.equal(vCmd21B.hasSupremeArt, true);

  // Stage 6: Ch 24 stay -> peace; Ch 24 home -> modern
  const vPeace = player.resolveHeroVisual(s1, 24, 20);
  assert.equal(vPeace.stage, 'peace');
  assert.ok(fs.existsSync(vPeace.portrait));

  const sHome = createCampaign({ story: 'dai-viet', sect: 'VoDang', name: 'Trần Phong' });
  sHome.storyProgress.decisions.D23H18 = 'home';
  const vHome = player.resolveHeroVisual(sHome, 24, 20);
  assert.equal(vHome.stage, 'modern');
  assert.equal(vHome.isHomeBranch, true);
});

test('v9.4.0: Vietnamese voice-over toggle and speechSynthesis integration present in CutscenePlayer', () => {
  const player = new CutscenePlayer();
  assert.equal(player.voiceEnabled, true);
  assert.equal(player.toggleVoice(), false);
  assert.equal(player.toggleVoice(), true);

  const src = fs.readFileSync('src/ui/CutscenePlayer.js', 'utf8');
  assert.ok(src.includes("utter.lang = 'vi-VN'"), 'Must configure Vietnamese TTS language');
  assert.ok(src.includes('speechSynthesis'), 'Must integrate Web Speech API voice-over');
  assert.ok(src.includes('Lồng tiếng: Bật') && src.includes('Lồng tiếng: Tắt'));
});

test('v9.4.0: App.js hooks chapter-ending cutscenes and index.html/sw.js synced to 9.4.0', () => {
  const appSrc = fs.readFileSync('src/core/App.js', 'utf8');
  assert.ok(appSrc.includes('getChapterCutsceneByQuest'));
  assert.ok(appSrc.includes('setSessionProvider'));
  assert.ok(appSrc.includes('playChapterCutscene'));

  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(html, /game-bundle\.css\?v=9\.[4-9]\.[0-9]+/);
  assert.match(html, /s26-zero-scroll\.css\?v=9\.[4-9]\.[0-9]+/);
  assert.match(html, /src\/main\.js\?v=9\.[4-9]\.[0-9]+/);
  assert.match(sw, /const CACHE_NAME = 'dvkh-cache-v9\.[4-9]\.[0-9]+'/);
});
