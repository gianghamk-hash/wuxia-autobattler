import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Hero } from '../src/entities/Hero.js';
import { GridSystem } from '../src/combat/GridSystem.js';
import { CombatEngine } from '../src/combat/CombatEngine.js';
import { HERO_MMA_SKILL } from '../src/data/HeroSkillsData.js';

function makeBattle(hero, { autoUltimate = true, enemyHp = 8000 } = {}) {
  const grid = new GridSystem();
  const enemy = new Hero('ThieuLam', { id: 'dummy_enemy', team: 'enemy', name: 'Mộc Nhân', level: 1 });
  enemy.stats.maxHp = enemyHp;
  enemy.stats.hp = enemyHp;
  enemy.stats.physicalAtk = 10;
  enemy.stats.magicalAtk = 10;
  grid.place(hero, { x: 3, y: 1 });
  grid.place(enemy, { x: 4, y: 1 });
  const events = [];
  const combat = new CombatEngine({
    units: [hero, enemy],
    grid,
    seed: 12345,
    maxDuration: 60,
    onEvent: (e) => events.push(e)
  });
  combat.autoUltimate = autoUltimate;
  combat.start();
  return { combat, hero, enemy, events };
}

test('v9.9.0: Untrained Hero (before joining Five Sects) casts Liên Hoàn MMA at 100% MP', () => {
  const hero = new Hero(null, { name: 'Trần Phong', level: 1 });
  assert.equal(hero.skills.autoAttack.name, 'Quyền Cước MMA');
  assert.equal(hero.skills.ultimate.id, HERO_MMA_SKILL.id);
  assert.equal(hero.skills.ultimate.name, 'Liên Hoàn MMA');
  assert.equal(hero.skills.ultimate.energyCost, 100);

  const { combat, events } = makeBattle(hero, { autoUltimate: false });
  hero.stats.energy = 50;
  assert.equal(combat.orderUltimate('hero'), false, 'Untrained hero must not cast Liên Hoàn MMA at 50% MP');
  hero.stats.energy = 100;
  assert.equal(combat.orderUltimate('hero'), true, 'Untrained hero must cast Liên Hoàn MMA at 100% MP');
  for (let i = 0; i < 20 && combat.state === 'running'; i++) combat.update(0.1);
  const mmaCasts = events.filter((e) => e.type === 'cast' && e.actorId === 'hero' && e.skill === 'Liên Hoàn MMA');
  assert.ok(mmaCasts.length >= 1, 'Untrained hero should cast Liên Hoàn MMA in combat once reaching 100% MP');
});

test('v9.9.0: Enrolled Hero casts MMA at 50% MP and Sect Ultimate at 100% MP in manual mode', () => {
  const hero = new Hero('ThieuLam', { name: 'Trần Phong', level: 5 });
  assert.equal(hero.skills.mmaSkill.name, 'Liên Hoàn MMA');
  assert.equal(hero.skills.mmaSkill.energyCost, 50);
  assert.equal(hero.skills.ultimate.name, 'Thiền Chung Hộ Mệnh');
  assert.equal(hero.skills.ultimate.energyCost, 100);

  // Test 1: Manual cast at 50% MP -> MMA Skill
  const { combat, events } = makeBattle(hero, { autoUltimate: false });
  hero.stats.energy = 50;
  assert.equal(combat.orderUltimate('hero'), true, 'orderUltimate should succeed at 50% MP');
  for (let i = 0; i < 20; i++) combat.update(0.1);
  const mmaCast = events.find((e) => e.type === 'cast' && e.actorId === 'hero' && e.skill === 'Liên Hoàn MMA');
  assert.ok(mmaCast, 'At 50% MP manual cast should trigger Liên Hoàn MMA');
  assert.equal(mmaCast.skillTier, 'mma');

  // Test 2: Manual cast at 100% MP -> Sect Ultimate
  hero.stats.energy = 100;
  assert.equal(combat.orderUltimate('hero'), true, 'orderUltimate should succeed at 100% MP');
  for (let i = 0; i < 20; i++) combat.update(0.1);
  const sectCast = events.find((e) => e.type === 'cast' && e.actorId === 'hero' && e.skill === 'Thiền Chung Hộ Mệnh');
  assert.ok(sectCast, 'At 100% MP manual cast should trigger Sect Ultimate');
  assert.equal(sectCast.skillTier, 'ultimate');
});

test('v9.9.0: Enrolled Hero alternates 50% MP MMA and 100% MP Sect Ultimate in auto mode across sects', () => {
  for (const sect of ['ThieuLam', 'VoDang', 'CaiBang', 'DuongMon']) {
    const hero = new Hero(sect, { name: 'Trần Phong', level: 8 });
    const { combat, events } = makeBattle(hero, { autoUltimate: true, enemyHp: 25000 });
    for (let i = 0; i < 400 && combat.state === 'running'; i++) combat.update(0.1);
    const mmaCasts = events.filter((e) => e.type === 'cast' && e.actorId === 'hero' && e.skill === 'Liên Hoàn MMA');
    const sectCasts = events.filter((e) => e.type === 'cast' && e.actorId === 'hero' && e.skill === hero.skills.ultimate.name);
    assert.ok(mmaCasts.length >= 1, `${sect} auto mode should cast 50% MP Liên Hoàn MMA`);
    assert.ok(sectCasts.length >= 1, `${sect} auto mode should also build to 100% MP and cast ${hero.skills.ultimate.name}`);
  }

  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(html, /src\/main\.js\?v=9\.(?:9|1\d)\.[0-9]+/);
  assert.match(sw, /const CACHE_NAME = 'dvkh-cache-v9\.(?:9|1\d)\.[0-9]+'/);
});
