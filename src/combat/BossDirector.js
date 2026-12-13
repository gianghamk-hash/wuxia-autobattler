import { ENEMY_COLUMNS, ROW_ORDER } from './BoardGeometry.js';
import { Companion } from '../entities/Companion.js';
import { applyStoryIdentity, NPCS_BY_ID } from '../data/NPCData.js';
const RULES = {
  doi_truong: {
    name: 'Lệnh gọi viện binh',
    counter: 'Dùng choáng để ngắt lệnh; tối đa sáu địch còn sống.',
    threshold: 0.65
  },
  doc_le: {
    name: 'Lồng dây U Minh',
    counter:
      'Dùng choáng để ngắt. Lồng giữ chân hai người tuyến trước, vẫn có thể đánh và dùng chiêu.',
    threshold: 0.7
  },
  do_mau: {
    name: 'Ấn thu tô',
    counter:
      'Ngắt bằng choáng hoặc tập trung đánh vỡ Ấn để bỏ lớp giảm sát thương.',
    threshold: 0.7
  },
  trinh_nghiem: {
    name: 'Tơ giật dây',
    counter:
      'Ngắt bằng choáng. Hai người ít máu bị đánh dấu; tơ làm rối nhịp nội lực.',
    threshold: 0.7
  },
  huyet_sat: {
    name: 'Huyết Chiến Chi Lăng',
    counter:
      'Ngắt bằng choáng khi vận chiêu. Pha 1 dựng khiên và gọi Kỵ Binh Huyết Vệ; Pha 35% HP cuồng nộ chém lan.',
    threshold: 0.65
  },
  thiet_dien_quy: {
    name: 'Thiết Giáp Hộ Thân',
    counter:
      'Dùng choáng ngắt khi vận chiêu để ngăn khiên dày 22% HP và phản đòn cận chiến.',
    threshold: 0.68
  },
  cao_le: {
    name: 'Kỵ Binh Xung Phong',
    counter:
      'Ngắt lệnh triệu hồi Kỵ Binh Hộ Vệ và hiệu ứng tăng tốc toàn quân địch.',
    threshold: 0.65
  },
  huyen_co_tu: {
    name: 'Bát Quái Huyễn Trận',
    counter:
      'Ngắt bằng choáng để tránh giảm kháng phép và nội thương lên hậu tuyến.',
    threshold: 0.65
  }
};
const ruleFor=(id,canon)=>canon==='dai-viet'&&id==='doc_le'?{...RULES[id],name:'Chiến Lệnh Khóa Tuyến'}:RULES[id];
export function bossGuide(id,canon) {
  const rule=ruleFor(id,canon);return rule?{id,text:'Ở '+Math.round(rule.threshold*100)+'% HP, chuẩn bị '+rule.name+' trong 3 giây. '+rule.counter+(id==='trinh_nghiem'?' Pha 35% HP thêm đòn quạt.':id==='huyet_sat'?' Pha 35% HP kích hoạt Huyết Sát Cuồng Nộ.':'')}:null;
}
/** Story-only encounter scripts. Ordinary arena and benchmark units have no characterId. */
export class BossDirector {
  constructor(combat) {
    this.combat = combat;
    this.serial = 0;
    this.bosses = combat.units
      .filter((u) => RULES[u.characterId] && u.team === 'enemy')
      .map((unit) => ({ unit, phase: 0, tell: null, next: 0, sealId: null }));
  }
  update() {
    const c = this.combat;
    for (const b of this.bosses) {
      if (!b.unit.alive) {
        this.cancel(b, false);
        this.removeSeal(b);
        continue;
      }
      if (b.retrySeal && this.summon(b, true)) b.retrySeal = false;
      if (b.tell) {
        if (b.unit.stunned) {
          this.cancel(b, true);
          b.next = c.elapsed + 8;
          continue;
        }
        if (c.elapsed >= b.tell.until) {
          this.resolve(b);
          b.tell = null;
          b.unit.bossCasting = false;
          b.next = c.elapsed + 18;
        }
        continue;
      }
      const rule = ruleFor(b.unit.characterId,b.unit.canon),
        repeat = b.unit.characterId === 'doc_le' && b.phase > 0;
      const second =
        (b.unit.characterId === 'trinh_nghiem' || b.unit.characterId === 'huyet_sat') &&
        b.phase === 1 &&
        b.unit.hpRatio <= 0.35;
      if (
        c.elapsed >= b.next &&
        !b.unit.stunned &&
        ((b.phase === 0 && b.unit.hpRatio <= rule.threshold) ||
          repeat ||
          second)
      ) {
        b.phase++;
        const targets = c.units
          .filter((u) => u.team === 'home' && u.alive)
          .sort((a, z) =>
            b.unit.characterId === 'doc_le'
              ? z.gridPosition.x - a.gridPosition.x || a.id.localeCompare(z.id)
              : a.hpRatio - z.hpRatio || a.id.localeCompare(z.id)
          )
          .slice(0, 2);
        b.tell = {
          until: c.elapsed + 3,
          name: second ? (b.unit.characterId === 'huyet_sat' ? 'Huyết Sát Cuồng Nộ' : 'Hắc phiến quét sân') : rule.name,
          counter: rule.counter,
          targets: targets.map((u) => u.id)
        };
        b.unit.bossCasting = true;
        c.brains.get(b.unit.id).action = null;
        c.emit({
          type: 'boss:tell',
          actorId: b.unit.id,
          name: b.tell.name,
          counter: rule.counter,
          targets: b.tell.targets,
          until: b.tell.until,
          phase: b.phase
        });
      }
    }
  }
  cancel(b, interrupted) {
    if (b.tell)
      this.combat.emit({
        type: interrupted ? 'boss:interrupt' : 'boss:cancel',
        actorId: b.unit.id,
        name: b.tell.name
      });
    b.tell = null;
    b.unit.bossCasting = false;
  }
  freeCell() {
    const c = this.combat;
    for (const x of ENEMY_COLUMNS)
      for (const y of ROW_ORDER) if (!c.grid.at({ x, y })) return { x, y };
    return null;
  }
  summon(b, seal = false) {
    const c = this.combat,
      cell = this.freeCell();
    if (
      !cell ||
      c.units.filter((u) => u.team === 'enemy' && u.alive).length >= c.enemyLimit
    )
      return null;
    const u = new Companion('companion_01', {
      id: 'boss_add_' + ++this.serial,
      team: 'enemy',
      level: b.unit.level
    });
    // Scale base-only defenses/speeds once. HP/attacks below inherit an already
    // scaled boss, so they must not receive another multiplier on addUnit.
    c.scaleEnemy(u);
    if (seal) {
      u.name = 'Ấn thu tô';
      u.isObject = true;
      u.sect = 'TuDo';
      u.role = 'Object';
      u.characterId = 'tax_seal';
      u.stats.maxHp = Math.max(100 * c.enemyStatMultiplier, b.unit.stats.maxHp * 0.18);
      u.portrait = 'assets/images/tax-seal.svg';
    } else {
      applyStoryIdentity(u, NPCS_BY_ID.tay_sai);
      u.name = 'Viện binh ' + this.serial;
      u.stats.maxHp = b.unit.stats.maxHp * 0.18;
      u.stats.physicalAtk = b.unit.stats.physicalAtk * 0.35;
      u.stats.magicalAtk = b.unit.stats.magicalAtk * 0.35;
    }
    u.stats.hp = u.stats.maxHp;
    u.stats.energy = 0;
    c.addUnit(u, cell);
    if (seal) b.sealId = u.id;
    return u;
  }
  resolve(b) {
    const tell=b.tell, origin={...b.unit.gridPosition};
    if(!tell)return;
    const c = this.combat,
      id = b.unit.characterId;
    const targets = b.tell.targets
      .map((id) => c.units.find((u) => u.id === id))
      .filter((u) => u?.alive);
    if (id === 'doi_truong') {
      this.summon(b);
      this.summon(b);
    }
    if (id === 'do_mau' && !this.summon(b, true)) b.retrySeal = true;
    if (id === 'doc_le')
      for (const target of targets)
        c.statuses.apply(target, {
          type: 'root',
          duration: 2.5,
          sourceId: b.unit.id
        });
    if (id === 'huyet_sat') {
      if (b.phase === 1) {
        c.statuses.apply(b.unit, { type: 'shield', amount: b.unit.stats.maxHp * 0.18, duration: 6, sourceId: b.unit.id });
        const guard = this.summon(b, false);
        if (guard) guard.name = 'Kỵ Binh Huyết Vệ';
      } else {
        c.statuses.apply(b.unit, { type: 'attack_up', ratio: 0.25, duration: 6, sourceId: b.unit.id });
        for (const target of targets) {
          c.dealDamage(b.unit, target, b.unit.stats.physicalAtk * 1.0, { damageType: 'physical' });
          c.statuses.apply(target, { type: 'bleed', duration: 4, sourceId: b.unit.id });
        }
      }
    }
    if (id === 'thiet_dien_quy') {
      c.statuses.apply(b.unit, { type: 'shield', amount: b.unit.stats.maxHp * 0.22, duration: 6, sourceId: b.unit.id });
      c.statuses.apply(b.unit, { type: 'melee_reflect', ratio: 0.25, duration: 5, sourceId: b.unit.id });
    }
    if (id === 'cao_le') {
      const guard = this.summon(b, false);
      if (guard) guard.name = 'Kỵ Binh Hộ Vệ';
      for (const ally of c.units.filter((u) => u.team === 'enemy' && u.alive)) {
        c.statuses.apply(ally, { type: 'haste', ratio: 0.2, duration: 4, sourceId: b.unit.id });
      }
    }
    if (id === 'huyen_co_tu') {
      for (const target of targets) {
        c.statuses.apply(target, { type: 'magical_defense_down', ratio: 0.2, duration: 4, sourceId: b.unit.id });
        c.statuses.apply(target, { type: 'internal_injury', ratio: 0.3, duration: 4, sourceId: b.unit.id });
      }
    }
    if (id === 'trinh_nghiem') {
      for (const target of targets) {
        c.statuses.apply(target, {
          type: 'internal_injury',
          ratio: 0.35,
          duration: 4,
          sourceId: b.unit.id
        });
        if (b.phase > 1)
          c.dealDamage(b.unit, target, b.unit.stats.magicalAtk * 0.9, {
            damageType: 'magical'
          });
        else
          c.statuses.apply(target, {
            type: 'accuracy_down',
            ratio: 0.2,
            duration: 3,
            sourceId: b.unit.id
          });
      }
    }
    c.emit({
      type: 'skill:cast',
      actorId: b.unit.id,
      ownerId: id,
      skillId: 'npc_' + id + '_ult',
      name: tell.name,
      ultimate: true,
      origin,
      targets: targets.map((u) => ({
        id: u.id,
        position: { ...u.gridPosition }
      }))
    });
    c.emit({
      type: 'boss:phase',
      actorId: b.unit.id,
      name: tell.name,
      phase: b.phase
    });
  }
  protection(target) {
    const b = this.bosses.find((b) => b.unit === target);
    return b?.sealId &&
      this.combat.units.some((u) => u.id === b.sealId && u.alive)
      ? 0.35
      : 1;
  }
  removeSeal(b) {
    const seal = this.combat.units.find((u) => u.id === b.sealId && u.alive);
    if (seal)
      this.combat.dealDamage(null, seal, seal.stats.hp, {
        damageType: 'true',
        ignoreShield: true
      });
    b.sealId = null;
  }
  onDeath(unit) {
    const b = this.bosses.find((b) => b.unit === unit);
    if (b) {
      this.cancel(b, false);
      this.removeSeal(b);
    }
  }
}
