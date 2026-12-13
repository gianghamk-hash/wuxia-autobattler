import { battleSetupLines } from './BattleStoryScripts.js';
import { storyRecruitAt7 } from './Recruitment7.js';
import { EXPANSION_CAST } from "./ExpansionCast.js";

/**
 * 13-Point Story Pacing Standardization (Criteria 1, 3, 5):
 * Trimmed redundant filler fights so every chapter sits at 6–7 causally justified battles,
 * with ZERO streaks of 3+ consecutive battles (maxStreak <= 2) and mandatory breathing
 * rooms after every mid-chapter climax and chapter boss.
 */
const plans = [
  `4:D01H04`,
  `14:D02H14|19:D02H19`,
  `3:D03H03|19:D03H19`,
  ``,
  `2:D05H02`,
  `9:D06H09`,
  ``,
  `16:D08H16`,
  ``,
  ``,
  `6:D11H06`,
  `16:D12H16`,
  `16:D13H16`,
  `19:D14H19`,
  ``,
  ``,
  ``,
  ``,
  `2:D19H02|5:D19H05|7:D19H07|11:D19H11|14:D19H14|17:D19H17`,
  `2:D20H02|6:D20H06|10:D20H10|12:D20H12|16:D20H16|18:D20H18`,
];

const byId = Object.fromEntries(
  plans.flatMap((text, c) =>
    text
      ? text.split("|").map((row) => {
          const [e, tag] = row.split(":");
          return [`D${String(c + 1).padStart(2, "0")}H${e.padStart(2, "0")}`, tag];
        })
      : [],
  ),
);

export function combatFocused(q) {
  const extra = byId[q.id];
  if (extra && !q.encounter) {
    const tag = q.chapter <= 4 ? "Bài tập thực chiến" : q.chapter >= 19 ? "Khảo trận giao hữu" : "Đụng độ trên đường";
    const lead =
      q.lines.find((l) =>
        EXPANSION_CAST.some((p) => p.meet === q.id && p.name === l[0]) || storyRecruitAt7(q.id)?.name === l[0],
      ) ??
      q.lines.find((l) => l[0] !== "Người kể") ??
      ["Trần Phong", q.chapter >= 19 ? "Giao hữu hết mình nhưng giữ an toàn nhé mọi người!" : "Giữ vững đội hình, mở lối tiến lên!"];
    q = {
      ...q,
      kind: "battle",
      encounter: `dai_viet_${q.chapter}_${q.episode}`,
      enemyId: "tay_sai",
      combatType: q.chapter <= 4 || q.chapter >= 19 ? "drill" : "ambush",
      guide: q.chapter <= 4 ? "kha_van" : null,
      aftermath: q.lines,
      lines: battleSetupLines(q) ?? [
        ["Người kể", `${q.title} (${tag}) — ${q.objectiveText}`],
        lead,
      ],
      choices: [
        {
          id: "continue",
          text: q.chapter >= 19 ? "Bắt đầu khảo trận" : "Vào trận",
          karma: 0,
        },
      ],
    };
  }
  q.boss = Boolean(
    q.encounter &&
      q.episode ===
        [
          19, 19, 19, 19, 17, 18, 19, 18, 19, 19, 19, 19, 19, 19, 19, 19, 19,
          19, 17, 18,
        ][q.chapter - 1],
  );
  q.fullLines = q.lines;
  q.fullAftermath = q.aftermath;
  return q;
}
