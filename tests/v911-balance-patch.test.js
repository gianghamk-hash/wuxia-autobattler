import test from "node:test";
import assert from "node:assert/strict";
import { Campaign, createCampaign } from "../src/core/Campaign.js";
import { DAI_VIET_QUESTS } from "../src/data/DaiVietStoryData.js";
import { PLOT_UNLOCKS } from "../src/data/DaiVietCast.js";
import { NEW_GEAR } from "../src/data/GearCatalog.js";
import {
  createHeroBuild,
  allocateAttribute,
  allocateSkill,
  equipItem,
} from "../src/entities/HeroBuild.js";
import { SKILL_TREES } from "../src/data/SkillTreeData.js";

const FORM_SLOTS = [[2,1],[2,2],[1,0],[1,3],[0,1],[0,2]];
const ROSTER = ["companion_05", "companion_49", "companion_50", "companion_14", "companion_20"];

function buildAt(questId, sect = "VoDang") {
  const idx = DAI_VIET_QUESTS.findIndex((q) => q.id === questId);
  const q = DAI_VIET_QUESTS[idx];
  const s = createCampaign({ story: "dai-viet", sect, name: "Khảo Trận" });
  const done = DAI_VIET_QUESTS.slice(0, idx);
  s.storyProgress.completedQuests = done.map((pq) => pq.id);
  const doneSet = new Set(s.storyProgress.completedQuests);
  s.storyProgress.decisions = Object.fromEntries(
    done
      .filter((pq) => (pq.choices?.length ?? 0) > 0)
      .map((pq) => [pq.id, pq.id === "D23H18" ? "stay" : pq.choices[0].id]),
  );
  Object.assign(s.storyProgress, {
    activeQuestId: q.id,
    currentChapter: q.chapter,
    currentEpisode: q.episode ?? 1,
    currentAct: q.act ?? 1,
  });

  const unlocked = [...ROSTER];
  for (const [compId, reqQuestId] of Object.entries(PLOT_UNLOCKS)) {
    if (doneSet.has(reqQuestId)) {
      if (!unlocked.includes(compId)) unlocked.push(compId);
      const recId = "recruit_" + compId.slice(-2);
      if (!s.storyProgress.completedQuests.includes(recId)) {
        s.storyProgress.completedQuests.push(recId);
      }
    }
  }
  s.party.unlocked = unlocked;
  s.party.active = ROSTER;
  const formation = { hero: { x: FORM_SLOTS[0][0], y: FORM_SLOTS[0][1] } };
  ROSTER.forEach((cid, i) => {
    formation[cid] = { x: FORM_SLOTS[i + 1][0], y: FORM_SLOTS[i + 1][1] };
  });
  s.party.formation = formation;

  const setId = ["VoDang", "NgaMi"].includes(sect) ? "thanh_tam" : "phong_hanh";
  const gear = NEW_GEAR.filter((e) => e.setId === setId && e.rarity === "exceptional");
  s.inventory.find((i) => i.itemId === "silver").quantity = 500000;
  s.inventory.push(...gear.map((e) => ({ itemId: e.id, quantity: 1 })));

  let h = createHeroBuild({ sect, level: 20, name: s.hero.name });
  while (h.freeAttributePoints > 0) {
    h = allocateAttribute(h, ["VoDang", "NgaMi"].includes(sect) ? "khiHai" : "kinhLuc", s.inventory);
  }
  for (const branch of ["attack", "guard", "balanced"]) {
    for (const n of SKILL_TREES[sect].filter((n) => n.branch === branch)) {
      try { h = allocateSkill(h, n.id, s.inventory); } catch {}
    }
  }
  for (const e of gear) {
    try { h = equipItem(h, e.slot, e.id, s.inventory); } catch {}
  }
  s.hero = h;

  const c = new Campaign();
  c.load(s);
  return { c, q };
}

function runBattle(c) {
  for (let i = 0; i < 24000 && c.running; i++) c.update(1 / 60);
  return c.lastResult;
}

test("v9.1.1: D22H16 1v1 solo duel exempt from campaign multiplier and winnable by all 5 sects", () => {
  for (const sect of ["ThieuLam", "VoDang", "CaiBang", "NgaMi", "DuongMon"]) {
    const { c, q } = buildAt("D22H16", sect);
    c.chooseMain(q.choices?.[0]?.id ?? "continue");
    assert.equal(c.battle.enemyStatMultiplier, 1, `${sect} D22H16 enemyStatMultiplier must be 1`);
    const res = runBattle(c);
    assert.equal(res?.winner, "home", `${sect} must win D22H16 1v1 duel`);
  }
});

test("v9.1.1: D21BH07 and D23H14 endgame boss checkpoints are winnable at Lv20", () => {
  for (const qid of ["D21BH07", "D23H14"]) {
    const { c, q } = buildAt(qid, "VoDang");
    c.chooseMain(q.choices?.[0]?.id ?? "continue");
    const res = runBattle(c);
    assert.equal(res?.winner, "home", `${qid} must be winnable at Lv20`);
  }
});

test("v9.1.1: Weekly Boss preserves elemental boss name and is winnable at Lv20", () => {
  const { c } = buildAt("D24H14", "VoDang");
  c.startWeeklyBoss();
  const lead = c.battle.units.find((u) => u.team === "enemy" && u.isBoss);
  assert.ok(lead, "Weekly Boss lead unit should exist");
  assert.ok(
    !lead.name.includes("Đội trưởng chặn hội"),
    `Weekly Boss must not fall back to Ch1 title, got: ${lead.name}`,
  );
  const res = runBattle(c);
  assert.equal(res?.winner, "home", "Weekly Boss must be winnable by Lv20 Exceptional party");
});
