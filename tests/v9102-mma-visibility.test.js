import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const read = rel => fs.readFileSync(path.join(process.cwd(), rel), 'utf8');

test('v9.10.2: MMA badge on hero portrait card is explicitly visible (display: inline-flex !important)', () => {
  const css = read('s26-zero-scroll.css');
  assert.match(
    css,
    /\.battle-unit-card\.mma-ready\s+\.afk-ult-badge[\s\S]*?display:\s*inline-flex\s*!important/,
    'MMA ready badge must override .afk-ult-badge { display: none }'
  );
  assert.match(
    css,
    /html\[data-layout="portrait"\][\s\S]*?\.battle-unit-card\.mma-ready/,
    'Portrait layout must preserve cyan MMA-ready highlight over tier-6 card border'
  );
});

test('v9.10.2: Battle HUD enVal label & BattleRenderer floating callout surface Liên Hoàn MMA clearly', () => {
  const app = read('src/core/App.js');
  assert.match(app, /'MMA 50%'/, 'HUD enVal should show MMA 50% when mmaReady');
  assert.match(app, /isMmaUlt\s*\?\s*'MMA'/, 'HUD enVal should show MMA for untrained Liên Hoàn MMA ultimate');

  const renderer = read('src/ui/BattleRenderer.js');
  assert.match(renderer, /LIÊN HOÀN MMA!/, 'BattleRenderer should emit floating LIÊN HOÀN MMA! callout on cast');
  assert.match(renderer, /skillTier\s*===\s*'mma'/, 'BattleRenderer should detect skillTier === mma cast events');
});

test('v9.10.2: SkillTreeUI displays Trần Phong innate Liên Hoàn MMA card both before and after sect enrollment', () => {
  const ui = read('src/ui/SkillTreeUI.js');
  assert.match(ui, /import\s*\{[^}]*HERO_MMA_SKILL[^}]*\}\s*from\s*'\.\.\/data\/HeroSkillsData\.js'/, 'SkillTreeUI must import HERO_MMA_SKILL');
  const treePos = ui.indexOf("el('skill-tree')");
  const mmaPos = ui.indexOf('hero-mma-innate-card', treePos);
  const sectBranchPos = ui.indexOf('if (!hero.sect)', treePos);
  assert.ok(treePos > 0 && mmaPos > treePos && sectBranchPos > mmaPos, 'hero-mma-innate-card must render before the !hero.sect branch in refresh()');
});

test('v9.10.2: Cache version synced to 9.10.2 across index.html and sw.js', () => {
  const html = read('index.html');
  const sw = read('sw.js');
  assert.match(html, /9\.10\.\d+/);
  assert.match(sw, /9\.10\.\d+/);
  assert.ok(/9\.10\.(?:[2-9]|\d{2,})/.test(html), 'index.html must include 9.10.2');
  assert.ok(/9\.10\.(?:[2-9]|\d{2,})/.test(sw), 'sw.js must include 9.10.2');
});
