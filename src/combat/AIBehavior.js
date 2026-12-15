import { attackInterval } from './CombatMath.js';

/** Fixed-step FSM. Windups resolve at impact; dead/invalid targets cancel without spending rage. */
export class AIBehavior {
  constructor(unit) {
    this.unit = unit;
    this.cooldown = 0;
    this.moveCredit = 0;
    this.action = null;
    this.targetId = null;
  }
  update(dt, combat) {
    const unit = this.unit;
    if (!unit.alive) {
      unit.state = 'DEAD';
      this.action = null;
      this.targetId = null;
      return;
    }
    if (unit.stunned) {
      unit.state = 'STUNNED';
      this.action = null;
      this.moveCredit = 0;
      return;
    }
    if(unit.isObject || unit.bossCasting) {unit.state='IDLE';return;}
    if(combat.mission?.control(unit,dt))return;
    this.cooldown = Math.max(0, this.cooldown - dt);
    if (this.action) {
      const { target, skill, ultimate } = this.action;
      if (
        !combat.validTarget(unit, target, skill) ||
        !combat.inRange(unit, target, skill)
      ) {
        this.action = null;
        this.targetId = null;
        unit.state = 'IDLE';
        return;
      }
      this.action.remaining -= dt;
      if (this.action.remaining <= 1e-9) {
        if (!ultimate || (unit.stats.energy >= skill.energyCost && !unit.silenced)) {
          if (ultimate) {
            unit.stats.energy = Math.max(
              0,
              unit.stats.energy - skill.energyCost
            );
            combat.manualOrders.delete(unit.id);
          }
          combat.resolveSkill(unit, target, skill, ultimate);
        }
        this.action = null;
        this.cooldown = attackInterval(unit);
        unit.state = unit.alive ? 'IDLE' : 'DEAD';
      }
      return;
    }
    const manualOverride = unit.team === 'home' && combat.manualOrders.has(unit.id);
    let ultimate =
      !unit.silenced &&
      (unit.team !== 'home' || combat.autoUltimate || manualOverride) &&
      unit.stats.energy >= (unit.skills.ultimate?.energyCost ?? Infinity);
    if (ultimate && unit.team === 'home' && combat.autoUltimate && !manualOverride) {
      const ult = unit.skills.ultimate;
      const effs = ult?.effects ?? [];
      // Smart Healer: hold pure healing ultimate until an ally drops below 75% HP
      const isHealerUlt =
        (ult?.targetType === 'lowest_hp_ally' || ult?.targetType === 'all_allies') &&
        effs.some((e) => e.type === 'heal') &&
        (ult?.dmgMultiplier ?? 0) <= 0.5;
      if (isHealerUlt) {
        const allies = combat.units.filter((u) => u.team === 'home' && u.alive && !u.missionAsset);
        if (!allies.some((a) => a.hpRatio < 0.75)) ultimate = false;
      }
      // Smart Hold-Stun: save Stun ultimate to interrupt Boss 3s telegraph
      if (ultimate && combat.smartHoldStun && effs.some((e) => e.type === 'stun')) {
        const activeBosses = (combat.director?.bosses ?? []).filter((b) => b.unit?.alive);
        if (activeBosses.length > 0) {
          const bossTelegraphing = activeBosses.some((b) => Boolean(b.tell));
          const bossAlmostDead = activeBosses.every((b) => b.unit.hpRatio <= 0.2);
          if (!bossTelegraphing && !bossAlmostDead && unit.hpRatio >= 0.35) {
            ultimate = false;
          }
        }
      }
    }
    let skill = ultimate ? unit.skills.ultimate : unit.skills.autoAttack;
    let target = skill && combat.chooseTarget(unit, skill, !ultimate);
    if (!target && ultimate) {
      ultimate = false;
      skill = unit.skills.autoAttack;
      target = combat.chooseTarget(unit, skill, true);
    }
    this.targetId = target?.id ?? null;
    if (!target) {
      unit.state = 'IDLE';
      this.moveCredit = 0;
      return;
    }
    if (!combat.inRange(unit, target, skill)) {
      if(unit.statusEffects.some(e=>e.type==='root'&&e.remaining>0)){unit.state='ROOTED';this.moveCredit=0;return;}
      const path = combat.grid.pathToRange(
        unit,
        target,
        combat.range(unit, skill)
      );
      if (path === null) {
        // A rear target may be screened by a tank. Reach a valid alternative instead of freezing.
        target = combat.reachableAlternative(unit, skill);
        this.targetId = target?.id ?? null;
        if (!target) {
          combat.yieldPath(unit, skill);
          combat.records.get(unit.id).blockedTime += dt;
          unit.state = 'IDLE';
          this.moveCredit = 0;
          return;
        }
      }
      const route = combat.grid.pathToRange(
        unit,
        target,
        combat.range(unit, skill)
      );
      if (route?.length) {
        unit.state = 'MOVE';
        this.moveCredit += dt * unit.stats.moveSpeed;
        if (this.moveCredit >= 1 - 1e-9) {
          this.moveCredit = Math.max(0, this.moveCredit - 1);
          combat.grid.move(unit, route[0]);
        }
        return;
      }
    }
    this.moveCredit = 0;
    if (this.cooldown > 1e-9) {
      unit.state = 'IDLE';
      return;
    }
    unit.state = ultimate ? 'ULTIMATE' : 'ATTACK';
    this.action = { skill, target, ultimate, remaining: ultimate ? 0.35 : 0.2 };
    combat.emit({
      type: 'cast',
      actorId: unit.id,
      targetId: target.id,
      skill: skill.name,
      ultimate
    });
  }
}
