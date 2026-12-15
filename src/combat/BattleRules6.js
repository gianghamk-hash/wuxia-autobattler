import { Companion } from "../entities/Companion.js";
import { pickEnemyArchetypeId, applyEnemyArchetype, ELITE_AFFIXES } from "../data/EnemyArchetypes.js";
export { ENEMY_SPAWN_CELLS as ENEMY_CELLS } from './BoardGeometry.js';
export const DIFFICULTY = { power: 1.375, hp: 1.25, attack: 1.10 };
export const BOSS_TITLES = [
  "Đội trưởng chặn hội",
  "Chủ khảo năm viện",
  "Trưởng đội khảo lực",
  "Giám khảo xuống núi",
  "Đầu lĩnh giữ kho",
  "Đội trưởng truy chứng",
  "Trấn bến Chương Dương",
  "Chủ trận kết nghĩa",
  "Quản vệ Vạn Lợi",
  "Chỉ huy khóa sông",
  "Trấn giữ đài hiệu",
  "Chủ trận giữ cờ",
  "Tiên phong Cao Lệ",
  "Chỉ huy truy kích",
  "Chủ trận giữ trại",
  "Trấn thủ đường lương",
  "Chỉ huy ba ngả",
  "Cao Lệ · Tổng soái",
  "Khảo trận bàn giao",
  "Trận cuối giữ lời",
  "Thiết Diện Quỷ · Tái Xuất",
  "Cao Lệ · Tổng Công Thành",
  "Huyền Cơ Tử · Bát Quái Trận",
  "Huyết Sát Tôn Giả · Tuyệt Chiến",
];
export const TROOP_SKINS = [
  "troop_spear",
  "troop_saber",
  "troop_archer",
  "troop_medic",
  "troop_raider",
  "troop_duelist",
  "troop_heavy",
  "troop_shadow",
];
export function strengthenEnemy(
  unit,
  { chapter = 1, drill = false, index = 0, dungeonId = null, elite = false } = {},
) {
  const ch = Math.max(1, Math.floor(Number(chapter) || 1));
  const storyBossBonus = (chapter >= 13 && unit.isBoss) ? 1.15 : 1.0;
  unit.stats.maxHp = Math.round(unit.stats.maxHp * DIFFICULTY.hp * storyBossBonus);
  unit.stats.hp = unit.stats.maxHp;
  unit.stats.physicalAtk *= DIFFICULTY.attack;
  unit.stats.magicalAtk *= DIFFICULTY.attack;
  if (unit.characterId === "tay_sai" || !unit.characterId) {
    const archId = pickEnemyArchetypeId({ chapter: ch, index, drill, dungeonId });
    const eliteAffix = (!drill && (elite || (ch >= 15 && index === 0)))
      ? ELITE_AFFIXES[(ch + index) % ELITE_AFFIXES.length]
      : null;
    applyEnemyArchetype(unit, archId, { keepName: archId.startsWith('troop_'), eliteAffix });
  } else if (TROOP_SKINS.includes(unit.characterId)) {
    const eliteAffix = (!drill && elite)
      ? ELITE_AFFIXES[(ch + index) % ELITE_AFFIXES.length]
      : null;
    applyEnemyArchetype(unit, unit.characterId, { keepName: true, eliteAffix });
  }
  return unit;
}
export function bossSkin(chapter) {
  chapter = Math.max(1, Math.floor(Number(chapter) || 1));
  if (chapter === 21) return "thiet_dien_quy";
  if (chapter === 22) return "cao_le";
  if (chapter === 23) return "huyen_co_tu";
  if (chapter >= 24) return "huyet_sat";
  return chapter === 18
    ? "doc_le"
    : chapter <= 4 || chapter === 8 || chapter >= 19
      ? "boss_examiner"
      : chapter === 7 || chapter === 10
        ? "boss_river"
        : chapter >= 13
          ? "boss_marshal"
          : "boss_captain";
}
/** Each new phase is a new hostile squad; surviving heroes retain HP, energy and status effects. */
export function bossSequence(
  enemies,
  rawChapter,
  {
    title = BOSS_TITLES[Math.max(1, Math.floor(Number(rawChapter) || 1)) - 1],
    skin = bossSkin(rawChapter),
    training = (Math.floor(Number(rawChapter) || 1) >= 2 && Math.floor(Number(rawChapter) || 1) <= 4) || Math.floor(Number(rawChapter) || 1) === 8 || Math.floor(Number(rawChapter) || 1) >= 19,
    waveCounts = null,
    normalizeWaveSize = false,
  } = {},
) {
  const chapter = Math.max(1, Math.floor(Number(rawChapter) || 1));
  const seeds = enemies.map((u) => ({
    template: u.templateId,
    sect: u.sect,
    element: u.element,
    stats: structuredClone(u.stats),
    skills: structuredClone(u.skills),
    passive: structuredClone(u.passive),
    name: u.name,
    characterId: u.characterId,
    canon: u.canon,
    storyActorId: u.storyActorId,
  }));
  // Cao Lệ is authored at the tail of the encounter. Keep his real kit for phase 3;
  // earlier guards must not secretly cast the final general's signature.
  const authoredLeader=seeds.find(s=>s.storyActorId==='cao_le');
  const minionSeeds=authoredLeader?seeds.filter(s=>s!==authoredLeader):seeds;
  const decorate = (u, phase, index) => {
    if(normalizeWaveSize&&waveCounts&&phase>1){
      const ratio=waveCounts[0]/waveCounts[phase-1];
      u.stats.maxHp=Math.round(u.stats.maxHp*ratio);u.stats.hp=u.stats.maxHp;
      u.stats.physicalAtk*=ratio;u.stats.magicalAtk*=ratio;
    }
    if (index === 0) {
      u.name = (phase < 3 ? `Mini boss ${phase} · ` : "Boss cuối · ") + title;
      u.characterId =
        phase === 3 ? skin : phase === 1 ? "boss_captain" : "boss_river";
      u.storyActorId=u.characterId==='doc_le'?'cao_le':'boss';
      const endgameBossHpBonus = chapter >= 13 ? 1.15 : 1.0;
      u.stats.maxHp = Math.round(u.stats.maxHp * (phase === 3 ? 1.50 : 1.10) * endgameBossHpBonus);
      u.stats.hp = u.stats.maxHp;
      u.stats.physicalAtk *= phase === 3 ? 1.12 : 1.03;
      u.stats.magicalAtk *= phase === 3 ? 1.12 : 1.03;
    } else {
      const archId = (!training && chapter >= 13 && index === 2)
        ? pickEnemyArchetypeId({ chapter: chapter + phase, index: 1, drill: false })
        : TROOP_SKINS[(chapter + index) % TROOP_SKINS.length];
      u.name = (training ? "Bạn tập" : "Hộ vệ") + " " + (index + 1);
      applyEnemyArchetype(u, archId, { keepName: archId.startsWith('troop_') });
      u.storyActorId = archId.startsWith('mech_') ? archId : "troop";
    }
    u.portrait =
      !/^(boss_|troop_|mech_)/.test(u.characterId)
        ? "assets/images/npcs/" + u.characterId + ".webp"
        : "assets/images/enemies/" + u.characterId + ".webp";
    return u;
  };
  enemies.forEach((u, i) => {
    if(authoredLeader&&u.storyActorId==='cao_le'){
      const s=minionSeeds[i%minionSeeds.length];
      Object.assign(u,{...s,templateId:s.template,stats:structuredClone(s.stats),skills:structuredClone(s.skills),passive:structuredClone(s.passive)});
    }
    decorate(u, 1, i);
  });
  return (phase) =>
    Array.from(
      {
        length:
          waveCounts?.[phase - 1] ?? (phase === 3 ? Math.min(8, 6 + Math.floor((chapter - 1) / 8)) : 4),
      },
      (_, i) => {
        const s = phase===3&&i===0&&authoredLeader?authoredLeader:minionSeeds[i % minionSeeds.length],
          u = new Companion(s.template, {
            id: `phase_${phase}_enemy_${i}`,
            team: "enemy",
            level: enemies[i % enemies.length].level,
          });
        Object.assign(u, {
          ...s,
          stats: structuredClone(s.stats),
          skills: structuredClone(s.skills),
          passive: structuredClone(s.passive),
        });
        return decorate(u, phase, i);
      },
    );
}
