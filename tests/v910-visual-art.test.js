import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LABYRINTH_RELICS } from '../src/data/V900ActivitiesData.js';

const EXPECTED_V910_ASSETS = [
  ...LABYRINTH_RELICS.map((r) => `relic_${r.id}.webp`),
  'baucua_bau.webp', 'baucua_cua.webp', 'baucua_tom.webp', 'baucua_ca.webp', 'baucua_ga.webp', 'baucua_nai.webp',
  'elem_Kim.webp', 'elem_Moc.webp', 'elem_Thuy.webp', 'elem_Hoa.webp', 'elem_Tho.webp',
  'role_tank.webp', 'role_fighter.webp', 'role_dps.webp', 'role_healer.webp', 'role_support.webp',
  'passive_ThieuLam.webp', 'passive_VoDang.webp', 'passive_CaiBang.webp', 'passive_NgaMi.webp', 'passive_DuongMon.webp',
  'vfx_stun.webp', 'vfx_poison.webp', 'vfx_burn.webp', 'vfx_bleed.webp', 'vfx_shield.webp', 'vfx_aura_ring.webp',
  'fortune_wheel_disc.webp',
];

test('v9.1.0: All 40 painted WebP visual assets exist on disk with non-zero size', () => {
  assert.equal(EXPECTED_V910_ASSETS.length, 40);
  for (const file of EXPECTED_V910_ASSETS) {
    const full = `assets/images/v910/${file}`;
    assert.ok(fs.existsSync(full), `Missing v9.1.0 asset: ${full}`);
    assert.ok(fs.statSync(full).size > 1000, `Asset too small: ${full}`);
  }
});

test('v9.1.0: Relics, Bau Cua, Fortune Wheel, Filter Medallions, Sect Passives, Menu Icons, and Battle VFX use WebP art', () => {
  const v900ui = fs.readFileSync('src/ui/V900ActivitiesUI.js', 'utf8');
  assert.ok(v900ui.includes('assets/images/v910/relic_${relic.id}.webp'));
  assert.ok(v900ui.includes('assets/images/v910/elem_${t.element}.webp'));

  const world = fs.readFileSync('src/ui/WorldUI.js', 'utf8');
  assert.ok(world.includes('assets/images/v910/baucua_bau.webp'));
  assert.ok(!world.includes("'🎃'"), 'Bau Cua must not use pumpkin emoji');

  const wheel = fs.readFileSync('src/ui/FortuneWheelUI.js', 'utf8');
  assert.ok(wheel.includes('assets/images/v910/fortune_wheel_disc.webp'));

  const pre = fs.readFileSync('src/ui/PrebattleUI.js', 'utf8');
  assert.ok(pre.includes('assets/images/v910/elem_${key}.webp'));
  assert.ok(pre.includes('assets/images/v910/role_${grp.id}.webp'));

  const hero = fs.readFileSync('src/ui/HeroReadout.js', 'utf8');
  assert.ok(hero.includes('assets/images/v910/passive_ThieuLam.webp'));
  assert.ok(!hero.includes('<svg xmlns="http://www.w3.org/2000/svg"'), 'HeroReadout must not generate inline SVG passives');

  const br = fs.readFileSync('src/ui/BattleRenderer.js', 'utf8');
  assert.ok(br.includes('assets/images/v910/vfx_${k}.webp'));
  assert.ok(!br.includes('💥 PHÁ VỠ KIM CANG!'), 'BattleRenderer must not use explosion emoji');

  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.ok(html.includes('v910-ui-icon'), 'index.html buttons must use WebP icon tags');
  assert.ok(/v=9\.(?:1\d|[1-9])\.\d+/.test(html) && /dvkh-cache-v9\.(?:1\d|[1-9])\.\d+/.test(sw), 'index.html & sw.js synced to >= 9.1.x');
});
