import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DAI_VIET_QUESTS } from '../src/data/DaiVietStoryData.js';
import { CutscenePlayer } from '../src/ui/CutscenePlayer.js';
import { Campaign, createCampaign } from '../src/core/Campaign.js';
import { createHeroBuild, allocateAttribute, allocateSkill, equipItem } from '../src/entities/HeroBuild.js';
import { SKILL_TREES } from '../src/data/SkillTreeData.js';
import { NEW_GEAR } from '../src/data/GearCatalog.js';

const PICTORIAL_EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u26A0\u26A1\u2694\u26E8\u262F\u267B\u26F0\u2728]/u;

test('v9.3.0 (Gói 2): Zero pictorial cartoon emojis remain in src/ui/*.js', () => {
  const uiDir = 'src/ui';
  const files = fs.readdirSync(uiDir).filter((f) => f.endsWith('.js'));
  const offenders = [];
  for (const f of files) {
    const lines = fs.readFileSync(path.join(uiDir, f), 'utf8').split('\n');
    lines.forEach((line, idx) => {
      if (PICTORIAL_EMOJI_RE.test(line)) {
        offenders.push(`${f}:${idx + 1}: ${line.trim()}`);
      }
    });
  }
  assert.deepEqual(offenders, [], `Found pictorial emojis in src/ui:\n${offenders.join('\n')}`);
});

test('v9.3.0 (Gói 3): Zero short (<= 2 lines) quests across all 490 Đại Việt quests', () => {
  assert.equal(DAI_VIET_QUESTS.length, 490);
  const shorts = DAI_VIET_QUESTS.filter((q) => (q.lines?.length ?? 0) <= 2);
  assert.deepEqual(shorts.map((q) => q.id), [], 'All 490 quests must have at least 3 story lines');
  for (const id of ['D20H20', 'D21BH03', 'D21BH05', 'D21BH07']) {
    const q = DAI_VIET_QUESTS.find((x) => x.id === id);
    assert.ok(q && q.lines.length >= 4, `${id} should have >= 4 lines (got ${q?.lines?.length})`);
  }
});

test('v9.3.0 (Gói 3): CutscenePlayer has 3 climax cutscenes wired in App.js (D22H13, D22H16, D24H14)', () => {
  const player = new CutscenePlayer();
  assert.equal(typeof player.playCaoLeDefeat, 'function');
  assert.equal(typeof player.playHuyetSatFall, 'function');
  assert.equal(typeof player.playGrandFinale, 'function');

  const appSrc = fs.readFileSync('src/core/App.js', 'utf8');
  assert.ok(appSrc.includes('playCaoLeDefeat()') && appSrc.includes('D22H16'));
  assert.ok(appSrc.includes('playHuyetSatFall()') && appSrc.includes('D22H13'));
  assert.ok(appSrc.includes('playGrandFinale()') && appSrc.includes('D24H14'));
});

test('v9.3.0 (Gói 3): Nga Mi wins D22H16 1v1 solo duel comfortably (>= 20% HP remaining)', () => {
  const idx = DAI_VIET_QUESTS.findIndex((q) => q.id === 'D22H16');
  const q = DAI_VIET_QUESTS[idx];
  const s = createCampaign({ story: 'dai-viet', sect: 'NgaMi', name: 'Khảo Trận' });
  const done = DAI_VIET_QUESTS.slice(0, idx);
  s.storyProgress.completedQuests = done.map((pq) => pq.id);
  s.storyProgress.decisions = Object.fromEntries(
    done.filter((pq) => (pq.choices?.length ?? 0) > 0).map((pq) => [pq.id, pq.choices[0].id])
  );
  Object.assign(s.storyProgress, {
    activeQuestId: q.id,
    currentChapter: q.chapter,
    currentEpisode: q.episode ?? 1,
    currentAct: q.act ?? 1
  });
  s.storyProgress.questFlags = { ...s.storyProgress.questFlags, SUPREME_ART_PHA_QUAN: true };
  s.party.formation = { hero: { x: 2, y: 1 } };
  const gear = NEW_GEAR.filter((e) => e.setId === 'thanh_tam' && e.rarity === 'exceptional');
  s.inventory.find((i) => i.itemId === 'silver').quantity = 500000;
  s.inventory.push(...gear.map((e) => ({ itemId: e.id, quantity: 1 })));
  let h = createHeroBuild({ sect: 'NgaMi', level: 20, name: s.hero.name });
  while (h.freeAttributePoints > 0) h = allocateAttribute(h, 'khiHai', s.inventory);
  for (const branch of ['attack', 'guard', 'balanced']) {
    for (const node of SKILL_TREES.NgaMi.filter((n) => n.branch === branch)) {
      try { h = allocateSkill(h, node.id, s.inventory); } catch {}
    }
  }
  for (const e of gear) {
    try { h = equipItem(h, e.slot, e.id, s.inventory); } catch {}
  }
  s.hero = h;

  const c = new Campaign();
  c.load(s);
  c.chooseMain(q.choices?.[0]?.id ?? 'continue');
  for (let i = 0; i < 24000 && c.running; i++) c.update(1 / 60);
  const res = c.lastResult;
  const hero = c.battle?.units?.find((u) => u.team === 'home');
  const hpPct = hero ? Math.round((hero.stats.hp / hero.stats.maxHp) * 100) : 0;
  assert.equal(res?.winner, 'home', `NgaMi should win D22H16 (got ${res?.winner})`);
  assert.ok(hpPct >= 20, `NgaMi should finish D22H16 with >= 20% HP (got ${hpPct}%)`);
});

test('v9.3.0: index.html and sw.js are synced (>= 9.3.0)', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  const htmlVer = html.match(/src\/main\.js\?v=(9\.\d+\.\d+)/)?.[1];
  const swVer = sw.match(/const CACHE_NAME = 'dvkh-cache-v(9\.\d+\.\d+)'/)?.[1];
  assert.ok(htmlVer && swVer && htmlVer === swVer, `Version mismatch: html=${htmlVer}, sw=${swVer}`);
});
