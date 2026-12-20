import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Hero } from '../src/entities/Hero.js';
import { GridSystem } from '../src/combat/GridSystem.js';
import { CombatEngine } from '../src/combat/CombatEngine.js';
import { CONFIG } from '../src/config.js';

function makeArena(hero, enemy) {
  const grid = new GridSystem();
  grid.place(hero, { x: 3, y: 1 });
  grid.place(enemy, { x: 4, y: 1 });
  const events = [];
  const combat = new CombatEngine({
    units: [hero, enemy],
    grid,
    seed: 991,
    maxDuration: 60,
    onEvent: (e) => events.push(e)
  });
  combat.start();
  return { combat, events };
}

test('v9.9.1: AFK Arena energy gain on taking damage scales with % maxHp lost and respects min/max caps, shields & enemy scale', () => {
  const hero = new Hero('ThieuLam', { name: 'Trần Phong', level: 5 });
  const enemy = new Hero('CaiBang', { id: 'enemy_1', team: 'enemy', name: 'Địch', level: 5 });
  const { combat, events } = makeArena(hero, enemy);

  // Small direct hit -> at least ENERGY_ON_DAMAGE_MIN (3 MP)
  hero.stats.energy = 0;
  combat.dealDamage(enemy, hero, 20, { damageType: 'true' });
  assert.ok(hero.stats.energy >= CONFIG.COMBAT.ENERGY_ON_DAMAGE_MIN, 'Small hit should grant at least min energy');

  // Heavy true hit (30% maxHp) -> proportional gain (~19.5 MP), within [18, ENERGY_ON_DAMAGE_MAX]
  hero.stats.energy = 0;
  combat.dealDamage(enemy, hero, hero.stats.maxHp * 0.3, { damageType: 'true', ignoreShield: true });
  assert.ok(
    hero.stats.energy >= 18 && hero.stats.energy <= CONFIG.COMBAT.ENERGY_ON_DAMAGE_MAX,
    `Expected ~19.5 MP for 30% maxHp hit, got ${hero.stats.energy}`
  );

  // Huge hit (60% maxHp) -> capped cleanly at ENERGY_ON_DAMAGE_MAX (22 MP)
  hero.stats.energy = 0;
  hero.stats.hp = hero.stats.maxHp;
  combat.dealDamage(enemy, hero, hero.stats.maxHp * 0.6, { damageType: 'true', ignoreShield: true });
  assert.equal(hero.stats.energy, CONFIG.COMBAT.ENERGY_ON_DAMAGE_MAX);

  // Enemy receives scaled energy gain (0.5x) so bosses don't spam ultimates
  enemy.stats.energy = 0;
  enemy.stats.hp = enemy.stats.maxHp;
  combat.dealDamage(hero, enemy, enemy.stats.maxHp * 0.6, { damageType: 'true', ignoreShield: true });
  assert.equal(enemy.stats.energy, CONFIG.COMBAT.ENERGY_ON_DAMAGE_MAX * CONFIG.COMBAT.ENERGY_ON_DAMAGE_ENEMY_SCALE);

  // Shielded hit still restores MP (shield counts at 50% weight)
  hero.stats.energy = 0;
  hero.stats.hp = hero.stats.maxHp;
  combat.statuses.apply(hero, { type: 'shield', amount: hero.stats.maxHp * 0.5, duration: 5, sourceId: hero.id });
  combat.dealDamage(enemy, hero, hero.stats.maxHp * 0.25, { damageType: 'true' });
  assert.ok(hero.stats.energy >= CONFIG.COMBAT.ENERGY_ON_DAMAGE_MIN, 'Shielded damage should still restore MP');

  assert.ok(events.some((e) => e.type === 'energy' && e.actorId === 'hero' && e.reason === 'damage_taken'));
});

test('v9.9.1: Killing an enemy grants AFK Arena kill MP bonus (+25 MP) and emits kill energy event', () => {
  const hero = new Hero('VoDang', { name: 'Trần Phong', level: 5 });
  const enemy = new Hero('CaiBang', { id: 'enemy_kill', team: 'enemy', name: 'Địch', level: 1 });
  const { combat, events } = makeArena(hero, enemy);

  hero.stats.energy = 10;
  enemy.stats.hp = 50;
  const res = combat.dealDamage(hero, enemy, 500, { damageType: 'true', ignoreShield: true });
  assert.equal(res.killed, true);
  assert.equal(hero.stats.energy, 10 + CONFIG.COMBAT.ENERGY_ON_KILL);
  assert.ok(events.some((e) => e.type === 'energy' && e.actorId === 'hero' && e.reason === 'kill' && e.amount === CONFIG.COMBAT.ENERGY_ON_KILL));

  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(html, /src\/main\.js\?v=9\.(?:9|1\d)\.[0-9]+/);
  assert.match(sw, /const CACHE_NAME = 'dvkh-cache-v9\.(?:9|1\d)\.[0-9]+'/);
});
