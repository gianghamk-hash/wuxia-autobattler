import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fighterMotion, resolvePoseFrame } from '../src/ui/FighterMotion.js';

test('v9.2.0: FighterMotion supports dodge, block, and stun poses (6-pose & 12-pose) while respecting reduced-motion and fallen', () => {
  assert.equal(resolvePoseFrame('IDLE', { kind: 'dodge', frame: 1, life: 0.2, duration: 0.34 }, 1.0, 0, false), 1);
  assert.equal(resolvePoseFrame('IDLE', { kind: 'dodge', frame: 1, life: 0.2, duration: 0.34 }, 1.0, 0, true), 2);
  assert.equal(resolvePoseFrame('IDLE', { kind: 'block', frame: 0, life: 0.15, duration: 0.28 }, 1.0, 0, false), 0);
  assert.equal(resolvePoseFrame('IDLE', { kind: 'block', frame: 0, life: 0.15, duration: 0.28 }, 1.0, 0, true), 9);

  const stunnedUnit = { statusEffects: [{ type: 'stun', remaining: 1.5 }] };
  assert.equal(resolvePoseFrame('IDLE', null, 1.0, 0, false, stunnedUnit), 4);
  assert.equal(resolvePoseFrame('IDLE', null, 1.0, 0, true, stunnedUnit), 10);

  const dodgePose = fighterMotion(2, 1.0, 0, false, 0.5, true, 'dodge');
  assert.ok(dodgePose.x <= -15, `dodge should sidestep strongly (got x=${dodgePose.x})`);
  assert.ok(dodgePose.rotation < -0.05, `dodge should lean back (got rot=${dodgePose.rotation})`);

  const blockPose = fighterMotion(9, 1.0, 0, false, 0.5, true, 'block');
  assert.ok(blockPose.x < -4 && blockPose.y > 1.5 && blockPose.scaleX > 1.03, 'block should brace with recoil & squash');

  const stunPose = fighterMotion(10, 0.2, 0, false, null, true, 'stun');
  assert.ok(Math.abs(stunPose.x) > 1 && Math.abs(stunPose.rotation) > 0.02, 'stun should sway continuously');

  // Reduced motion and fallen units MUST remain strictly neutral
  for (const kind of ['dodge', 'block', 'stun']) {
    assert.deepEqual(fighterMotion(2, 1.0, 0, true, 0.5, true, kind), { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 });
  }
  assert.deepEqual(fighterMotion(11, 1.0, 0, false, 0.5, true, 'stun'), { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 });
  assert.deepEqual(fighterMotion(5, 1.0, 0, false, 0.5, false, 'dodge'), { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 });
});

test('v9.2.0: BattleRenderer wires dodge/block/stun, Dual-Portrait Bond Cut-in, and Boss Phase Cinematic Flash', () => {
  const br = fs.readFileSync('src/ui/BattleRenderer.js', 'utf8');
  assert.ok(br.includes("kind: 'dodge'"), 'BattleRenderer should trigger dodge pose on miss');
  assert.ok(br.includes("kind: 'block'"), 'BattleRenderer should trigger block pose on fully absorbed shield damage');
  assert.ok(br.includes("'ĐỠ ĐÒN!'"), 'BattleRenderer should show ĐỠ ĐÒN! floating callout on full block');
  assert.ok(br.includes("? 'NÉ!'"), 'BattleRenderer should show NÉ! floating callout on dodge');
  assert.ok(br.includes("kindOverride === 'dodge'"), 'drawFighter should render dodge phantom afterimages');
  assert.ok(br.includes("kindOverride === 'block'"), 'drawFighter should render golden shield parry arc');
  assert.ok(br.includes('unitPortraitImage('), 'BattleRenderer should resolve dual portraits for bond cut-in');
  assert.ok(br.includes('Dual-Portrait Wuxia Cut-in Strip'), 'drawBondCombo should use Dual-Portrait Cut-in');
  assert.ok(!br.includes('✦ HỢP KÍCH'), 'drawBondCombo must not use decorative ✦ emoji');
  assert.ok(br.includes('drawBossPhaseFlash(') && br.includes('this.bossPhaseFlashes'), 'BattleRenderer should render Boss Phase Cinematic Flash');
});

test('v9.2.0: UI micro-animations (Gacha, Forge, Bát Quái Relic Draft) & reduced-motion fallback are wired', () => {
  const css = fs.readFileSync('game-bundle.css', 'utf8');
  for (const token of ['v920CardReveal', 'v920RarityPulse', 'v920ForgePop', '.v920-card-reveal', '.v920-rarity-high', '.v920-forge-pop', 'prefers-reduced-motion: reduce']) {
    assert.ok(css.includes(token), `game-bundle.css missing ${token}`);
  }
  const gacha = fs.readFileSync('src/ui/GachaUI.js', 'utf8');
  assert.ok(gacha.includes('v920-card-reveal') && gacha.includes('v920-rarity-high'), 'GachaUI should animate result cards');

  const eq = fs.readFileSync('src/ui/EquipmentUI.js', 'utf8');
  assert.ok(eq.includes('v920-forge-pop') && eq.includes('_lastEnhancedSlot'), 'EquipmentUI should trigger forge pop on enhance');

  const v900 = fs.readFileSync('src/ui/V900ActivitiesUI.js', 'utf8');
  assert.ok(v900.includes('v920-card-reveal') && v900.includes('v920-rarity-high'), 'V900ActivitiesUI should animate relic/recruit draft cards');
});

test('v9.2.0: index.html and sw.js are synced (>= 9.2.0)', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.ok(/game-bundle\.css\?v=9\.(?:1\d|[2-9])\.\d+/.test(html), 'index.html CSS query string should be >= 9.2.0');
  assert.ok(/src\/main\.js\?v=9\.(?:1\d|[2-9])\.\d+/.test(html), 'index.html JS query string should be >= 9.2.0');
  assert.ok(/dvkh-cache-v9\.(?:1\d|[2-9])\.\d+/.test(sw), 'sw.js CACHE_NAME should be >= dvkh-cache-v9.2.0');
});
