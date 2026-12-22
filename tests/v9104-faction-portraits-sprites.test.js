import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ENEMY_FACTIONS } from '../src/data/EnemyFactionsData.js';
import { FACTION_FIGHTERS, fighterKey, fighterGrid, fighterURL } from '../src/data/PresentationData.js';
import { strengthenEnemy } from '../src/combat/BattleRules6.js';
import { Companion } from '../src/entities/Companion.js';

const read = rel => fs.readFileSync(path.join(process.cwd(), rel), 'utf8');

test('v9.10.14: All 6 opposing factions have dedicated WebP portraits and 6-pose sprite sheets on disk', () => {
  assert.equal(FACTION_FIGHTERS.length, 6);
  for (const fac of Object.values(ENEMY_FACTIONS)) {
    const portraitPath = path.join(process.cwd(), fac.portrait);
    const spritePath = path.join(process.cwd(), `assets/images/fighters/${fac.spriteKey}.webp`);
    assert.ok(fs.existsSync(portraitPath), `Missing portrait: ${fac.portrait}`);
    assert.ok(fs.statSync(portraitPath).size > 20_000, `Portrait too small: ${fac.portrait}`);
    assert.ok(fs.existsSync(spritePath), `Missing 6-pose sprite: ${spritePath}`);
    assert.ok(fs.statSync(spritePath).size > 80_000, `Sprite too small: ${spritePath}`);
    assert.deepEqual(fighterGrid(fac.spriteKey), { cols: 3, rows: 2, frames: 6 });
    assert.ok(fighterURL(fac.spriteKey).endsWith(`fighters/${fac.spriteKey}.webp`));
  }
});

test('v9.10.14: Enemy human troops resolve to their bespoke faction portrait and 6-pose sprite key', () => {
  const unit = new Companion('companion_01', { id: 'e_vl', team: 'enemy', level: 4 });
  unit.characterId = 'tay_sai';
  strengthenEnemy(unit, { chapter: 1, index: 0, quest: { episode: 3, title: 'Tia lửa bén dầu canh' } });
  assert.equal(unit.factionId, 'van_loi');
  assert.equal(unit.portrait, 'assets/images/enemies/faction_van_loi.webp');
  assert.equal(fighterKey(unit), 'faction_van_loi');

  const ha = new Companion('companion_01', { id: 'e_ha', team: 'enemy', level: 5 });
  ha.characterId = 'tay_sai';
  strengthenEnemy(ha, { chapter: 3, index: 0, quest: { title: 'Đụng độ Hắc Ảnh Minh' } });
  assert.equal(ha.factionId, 'hac_anh');
  assert.equal(ha.portrait, 'assets/images/enemies/faction_hac_anh.webp');
  assert.equal(fighterKey(ha), 'faction_hac_anh');
});

test('v9.10.14: Cache version synced to 9.10.14 across index.html and sw.js', () => {
  assert.ok(read('index.html').includes('9.10.14'));
  assert.ok(read('sw.js').includes('9.10.14'));
});
