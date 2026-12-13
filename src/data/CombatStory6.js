import { battleSetupLines } from './BattleStoryScripts.js';
import {storyRecruitAt7} from './Recruitment7.js';
import { EXPANSION_CAST } from "./ExpansionCast.js";
/** Additional battle slots keep full 265-encounter & save compatibility while preserving the full authored dialogue. */
const plans = [
  `2:D01H02|4:D01H04|5:D01H05|8:D01H08|12:D01H12|13:D01H13|15:D01H15|18:D01H18`,
  `6:D02H06|7:D02H07|8:D02H08|9:D02H09|12:D02H12|14:D02H14|16:D02H16|19:D02H19`,
  `3:D03H03|4:D03H04|8:D03H08|9:D03H09|10:D03H10|11:D03H11|16:D03H16|19:D03H19`,
  `2:D04H02|5:D04H05|7:D04H07|8:D04H08|10:D04H10|12:D04H12|16:D04H16|18:D04H18`,
  `2:D05H02|3:D05H03|5:D05H05|7:D05H07|9:D05H09|11:D05H11|14:D05H14|16:D05H16`,
  `2:D06H02|3:D06H03|5:D06H05|7:D06H07|8:D06H08|9:D06H09|11:D06H11|14:D06H14`,
  `2:D07H02|4:D07H04|6:D07H06|7:D07H07|9:D07H09|11:D07H11|13:D07H13|16:D07H16`,
  `2:D08H02|3:D08H03|6:D08H06|7:D08H07|8:D08H08|9:D08H09|10:D08H10|16:D08H16`,
  `2:D09H02|5:D09H05|7:D09H07|8:D09H08|10:D09H10|11:D09H11|13:D09H13|16:D09H16`,
  `2:D10H02|3:D10H03|5:D10H05|6:D10H06|8:D10H08|10:D10H10|13:D10H13|18:D10H18`,
  `2:D11H02|3:D11H03|5:D11H05|6:D11H06|7:D11H07|11:D11H11|13:D11H13|18:D11H18`,
  `2:D12H02|5:D12H05|6:D12H06|7:D12H07|8:D12H08|11:D12H11|13:D12H13|16:D12H16`,
  `2:D13H02|3:D13H03|5:D13H05|7:D13H07|8:D13H08|10:D13H10|12:D13H12|16:D13H16`,
  `2:D14H02|3:D14H03|5:D14H05|7:D14H07|9:D14H09|11:D14H11|14:D14H14|19:D14H19`,
  `2:D15H02|3:D15H03|5:D15H05|7:D15H07|8:D15H08|10:D15H10|12:D15H12|18:D15H18`,
  `2:D16H02|3:D16H03|5:D16H05|7:D16H07|8:D16H08|10:D16H10|15:D16H15|18:D16H18`,
  `2:D17H02|3:D17H03|5:D17H05|7:D17H07|8:D17H08|10:D17H10|13:D17H13|16:D17H16`,
  `2:D18H02|5:D18H05|6:D18H06|7:D18H07|8:D18H08|10:D18H10|11:D18H11|18:D18H18`,
  `2:D19H02|3:D19H03|5:D19H05|7:D19H07|9:D19H09|11:D19H11|14:D19H14|17:D19H17`,
  `2:D20H02|4:D20H04|6:D20H06|8:D20H08|10:D20H10|12:D20H12|16:D20H16|18:D20H18`,
];
const byId = Object.fromEntries(
  plans.flatMap((text, c) =>
    text.split("|").map((row) => {
      const [e, tag] = row.split(":");
      return [`D${String(c + 1).padStart(2, "0")}H${e.padStart(2, "0")}`, tag];
    }),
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
