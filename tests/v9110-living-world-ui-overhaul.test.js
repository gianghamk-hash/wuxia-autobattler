import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  DOCK_GROUPS,
  SUBTAB_CONFIG,
  dockParentForView,
  chapterMapBackground,
  buildChapterMapNodes
} from '../src/ui/LivingWorldUI.js';
import { resolveStageSprite } from '../src/ui/DialogueUI.js';
import { ALL_DAI_VIET_CHAPTERS, DAI_VIET_QUESTS } from '../src/data/DaiVietStoryData.js';

test('v9.11.1: 5-tab mobile dock groups cover all primary and secondary views cleanly', () => {
  const parents = Object.keys(DOCK_GROUPS);
  assert.deepEqual(parents, ['camp', 'dungeons', 'roster', 'gacha', 'bag']);
  assert.equal(dockParentForView('camp'), 'camp');
  assert.equal(dockParentForView('tavern'), 'dungeons');
  assert.equal(dockParentForView('equipment'), 'roster');
  assert.equal(dockParentForView('profile'), 'roster');
  assert.equal(dockParentForView('hero_overview'), 'roster');
  assert.equal(dockParentForView('gacha'), 'gacha');
  assert.equal(dockParentForView('codex'), 'bag');
  assert.equal(dockParentForView('saves'), 'bag');
  assert.equal(SUBTAB_CONFIG.roster.length, 4);
  assert.equal(SUBTAB_CONFIG.dungeons.length, 2);
});

test('v9.11.1: Living Jianghu Map builds valid landmark nodes for all 29 chapters', () => {
  assert.equal(ALL_DAI_VIET_CHAPTERS.length, 29);
  for (const ch of ALL_DAI_VIET_CHAPTERS) {
    const chQuests = DAI_VIET_QUESTS.filter((q) => q.chapter === ch.number);
    assert.ok(chQuests.length > 0, `Chapter ${ch.number} must have quests`);
    const activeId = chQuests[0].id;
    const nodes = buildChapterMapNodes(ch.number, new Set(), activeId);
    assert.ok(nodes.length >= 2 && nodes.length <= 5, `Chapter ${ch.number} map nodes out of range: ${nodes.length}`);
    assert.ok(nodes.some((n) => n.isActive), `Chapter ${ch.number} must mark active quest`);
    for (const n of nodes) {
      assert.ok(n.x >= 10 && n.x <= 90, `Invalid x for ${n.id}`);
      assert.ok(n.y >= 10 && n.y <= 90, `Invalid y for ${n.id}`);
      assert.ok(n.thumb && n.thumb.endsWith('.webp'), `Invalid thumb for ${n.id}`);
    }
    const bg = chapterMapBackground(ch.number);
    assert.match(bg, /chapters7\/chapter\d{2}\.webp$/);
  }
});

test('v9.11.1: 2.5D Dialogue Stage resolves hero, companions, villains, and factions to real sprite files', () => {
  const heroSp = resolveStageSprite('Trần Phong', {}, { canon: 'dai-viet' }, 'hero', { hero: { name: 'Trần Phong' } });
  assert.ok(heroSp && fs.existsSync(heroSp.url.replace('./', '')));

  const caoLeSp = resolveStageSprite('Cao Lệ', {}, { canon: 'dai-viet' }, null, null);
  assert.equal(caoLeSp?.url, './assets/images/fighters8/cao_le.webp');
  assert.ok(fs.existsSync(caoLeSp.url.replace('./', '')));

  const haLapSp = resolveStageSprite('Hà Lập', {}, { canon: 'dai-viet' }, null, null);
  assert.equal(haLapSp?.url, './assets/images/fighters/tay_sai.webp');
  assert.ok(fs.existsSync(haLapSp.url.replace('./', '')));

  const facSp = resolveStageSprite('Tuần Đinh', {}, { canon: 'dai-viet', faction: 'van_loi' }, null, null);
  assert.equal(facSp?.url, './assets/images/fighters/faction_van_loi.webp');
  assert.ok(fs.existsSync(facSp.url.replace('./', '')));
});

test('v9.11.1: index.html, sw.js, App.js, BattleRenderer.js, LivingWorldUI.js and v911-overhaul.css are wired in sync', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  const app = fs.readFileSync('src/core/App.js', 'utf8');
  const css = fs.readFileSync('v911-overhaul.css', 'utf8');
  const br = fs.readFileSync('src/ui/BattleRenderer.js', 'utf8');
  const lw = fs.readFileSync('src/ui/LivingWorldUI.js', 'utf8');

  assert.ok(html.includes('v911-overhaul.css?v=9.11.1'));
  assert.ok(sw.includes('dvkh-cache-v9.11.1'));
  assert.ok(sw.includes('v911-overhaul.css?v=9.11.1'));
  assert.ok(app.includes('mountLivingWorldUI'));
  assert.ok(br.includes("imageSmoothingQuality = 'high'"));
  assert.ok(lw.includes('v911-skill-cards'));
  assert.ok(lw.includes('v911-skill-toast'));
  assert.ok(css.includes('.v911-stage-actors'));
  assert.ok(css.includes('.v911-skill-card.ready'));
});
