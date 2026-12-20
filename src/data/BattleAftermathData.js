/**
 * V7.2 — Chuẩn hóa trình tự Nhân–Quả (Trước trận -> Chiến đấu -> Hậu trận) cho toàn bộ 24 chương.
 * Chấm dứt hoàn toàn lỗi đảo ngược thời gian (đẩy mở bài/lời giới thiệu xuống aftermath sau trận)
 * và lỗi lặp thoại trước/sau trận.
 */

export const BESPOKE_AFTERMATH = Object.freeze({
  // === CHƯƠNG 1 (8 trận) ===
  D01H04: [
    ['Người kể', 'Đám tuần đinh Vạn Lợi bị quầng lửa xanh cùng mũi kiếm lạnh băng của Kha Vân dọa cho lùi bước tán loạn. Vũng dầu dần tắt, nhưng những lời xì xào về "Đại Tiên tay không gọi lửa" đã bắt đầu lan nhanh khắp sân hội.'],
    ['Kha Vân', 'Thu cái vật kim loại kia lại ngay! Chuyện bệ đá vỡ và luồng khí lạ trên tay ngươi, Ngũ Viện sẽ không bỏ qua đâu.']
  ],
  D01H06: [
    ['Người kể', 'Tên hộ vệ Vạn Lợi lăn ra đất sau cú phản đòn gọn lỏn. Phong khẽ nhăn mặt ôm lấy mạng sườn bầm tím — chiếc bật lửa trong túi áo ngực đã móp hẳn một góc vì đỡ trọn cây gậy gỗ cho Bé Na.'],
    ['Kha Vân', 'Cước pháp kỳ quái, không có nội lực mà lực phát ra rất gọn. Ngươi học từ môn phái nào?'],
    ['Trần Phong', 'Môn phái... phòng tập quận Ba! Khụ, ăn trọn cây gậy hồi nãy hơi thốn thật, nhưng miễn Bé Na không sao là được.']
  ],
  D01H08: [
    ['Người kể', 'Hai bóng áo đen bị Kha Vân bức lui, vội phóng qua hàng rào mất hút vào màn sương đêm. Phong thở dốc nhìn vết Lôi Quang vừa tắt hẳn trên mu bàn tay, lòng lạnh toát trước lời cảnh báo về Hắc Ảnh Minh.'],
    ['Kha Vân', 'Hai tên này dùng khinh công Hắc Ảnh Minh, không phải tuần đinh Vạn Lợi thường. Đêm nay ta giữ ca gác ngoài mái hiên; sáng mai ngươi liệu mà nói hết sự thật.']
  ],
  D01H10: [
    ['Người kể', 'Toán côn đồ bảo kê bị đánh bật khỏi sân sau, không kịp chạm tới bếp lò. Trong bếp, ngọn củi khô cuối cùng cũng bén lửa hồng rực, mùi cơm cháy thơm lừng lan ra khắp chái sau.'],
    ['Quán chủ', 'Hừ, giữ được bếp lại biết nghe lời chẻ nhỏ củi. Đồ lạ không giữ được lửa cả đời đâu nhóc — ở đây cứ học cái gốc trước đã.'],
    ['Bé Na', 'Lửa lên đỏ rực rồi kìa! Đợi cơm cạn cháu phần huynh Trần Phong hẳn một miếng cháy giòn nhé.']
  ],
  D01H12: [
    ['Người kể', 'Bọn tay sai rình cướp bị đánh dạt ra khỏi ngõ vắng. Phong ôm chặt bó đinh sắt sửa mái bạt cùng chiếc bật lửa đã được Thợ Bảy nắn lại bản lề, bước nhanh về quán giữa ánh nhìn dịu hẳn đi của Kha Vân.'],
    ['Trần Phong', '(Thầm nhủ) Không có võ công phòng thân thì ngay cả kỷ vật của cha cũng chẳng giữ nổi. Lần sát hạch này nhất định phải vào được võ viện.']
  ],
  D01H14: [
    ['Người kể', 'Hà Lập thấy kiếm của Kha Vân sắc bén lại sợ kinh động trưởng lão Ngũ Viện nên đành nghiến răng dẫn thủ hạ rút khỏi sân quán. Tiếng xôn xao của dân làng hiếu kỳ bắt đầu dồn tới trước cửa quán Rồng Lửa.'],
    ['Kha Vân', 'Đám Vạn Lợi sẽ không dừng lại ở đây đâu. Giữ sức đi, chỉ còn ít ngày nữa là tới hạn trát triệu tập rồi.']
  ],
  D01H17: [
    ['Người kể', 'Hai tên thám tử áo đen bị đánh bật khỏi rặng tre trước khi kịp đo dấu linh khí. Phong thu thế, lần đầu cảm nhận hơi thở tụ nơi đan điền giúp nhịp tim ổn định lạ thường dù vừa qua giao tranh.'],
    ['Huyền Cơ Tử', 'Khà khà, nén khí gọn hơn hồi đầu tối rồi đấy. Giữ đúng nhịp thở đan điền này tới ngày sát hạch, tụi áo đen sẽ khó lần theo dấu của ngươi hơn nhiều.']
  ],
  D01H19: [
    ['Người kể', 'Vòng mai phục nơi hẻm đá vỡ tan, Hà Lập buộc phải tháo chạy giữa bụi đất mù mịt. Kha Vân thu kiếm về vỏ, gật đầu nhìn chàng trai áo vải giờ đã đứng vững bằng chính thực lực của mình — phía trước, tiếng trống khai hội Ngũ Viện đang vang lên giục giã.'],
    ['Kha Vân', 'Qua được cửa ải này rồi. Chỉnh lại vạt áo đi Trần Phong, năm vị Chưởng môn đang chờ trên sân lớn.']
  ],

  // === CHƯƠNG 2 (8 trận) ===
  D02H02: [
    ['Người kể', 'Trận thử lực khép lại, hai cánh tay Phong tê rần nhưng đôi chân trụ vẫn bám chắc không lùi khỏi vạch. Sơn Quân vuốt râu bật cười sảng khoái.'],
    ['Sơn Quân', 'Gân cốt chịu đòn tốt hơn ta tưởng đấy. Nhớ lấy cảm giác ghì gót chân hôm nay — bộ pháp vững rồi thì quyền mới có lực.']
  ],
  D02H04: [
    ['Người kể', 'Dừng lại sau lượt đối chiêu, Phong không còn nhảy cóc giữa các thế đánh nữa. Lá trúc khẽ rơi bên mũi kiếm gỗ, anh bắt đầu hiểu thế nào là mượn lực thay vì chỉ dùng sức trâu.'],
    ['Đạo Tĩnh', 'Nhịp thở cuối trận đã bớt gấp hơn lúc mới cầm kiếm gỗ rồi. Biết mượn lực thay vì gồng cứng là đã bước qua cửa đầu của Trúc Lâm.']
  ],
  D02H05: [
    ['Người kể', 'Vượt qua bẫy dây và góc chặn của hai đệ tử Vân Đồn, Phong chạm tay vào hòm gỗ cuối sân trong tiếng cười tán thưởng của Vân Khách.'],
    ['Vân Khách', 'Biết vòng cánh mở góc thay vì đâm đầu vào giữa — đầu óc cậu không chậm đâu.']
  ],
  D02H07: [
    ['Người kể', 'Hai tên đệ tử giả mạo thấy lộ sát khí liền vội tung khói mù bỏ chạy qua tường viện. Dưới mái điện thờ tổ, ánh sáng trên năm tấm bia Ngũ Hành dần dịu xuống, nhưng cảm giác nóng rực trên mu bàn tay Phong vẫn còn âm ỉ.'],
    ['Huyền Cơ Tử', 'Thấy chưa? Bọn Hắc Ảnh Minh đã mò tới tận sân hội rồi. Từ giờ tuyệt đối không được lơ là!']
  ],
  D02H11: [
    ['Người kể', 'Hồi trống dừng trận vang lên. Dù áo môn phái mới tinh đã lấm bụi đất, Phong đứng vững trước đòn quét cuối cùng của sư huynh khóa trên giữa tiếng vỗ tay của đám tân đệ tử.'],
    ['Kha Vân', 'Bước chân vẫn còn thô, nhưng đã bắt đầu biết giữ cự ly theo nhịp thở rồi. Tạm đạt cho trận khai môn.']
  ],
  D02H14: [
    ['Người kể', 'Đám hộ vệ Vạn Lợi bị đẩy lùi sát cổng sân tập. Đỗ Mậu vẫn giữ nụ cười lịch thiệp không chút nao núng, khẽ phất quạt thu quân nhưng ánh mắt lạnh lẽo còn nán lại thật lâu nơi điện thờ Ngũ Hành.'],
    ['Bạch Sơn', 'Đỗ quản sự quản thủ hạ chặt một chút, sân tập Ngũ Viện không phải nơi để thương hội tới thử gân cốt.']
  ],
  D02H16: [
    ['Người kể', 'Hai tên sát thủ bị bức lui, bỏ lại nguyên vẹn dấu khắc mờ và mảnh tro đỏ bên chân bệ đá. Huyền Cơ Tử bước tới nhặt nhúm tro lên ngửi, nụ cười bông đùa thường ngày tắt hẳn.'],
    ['Huyền Cơ Tử', 'Đúng là tàn tro Huyết Nguyệt Ma Công thật rồi. Lão giữ nhúm tro này lại đối chiếu sau — trước mắt ngươi cứ tập trung thi khảo hạch, đừng để Đỗ Mậu biết ta đã phát hiện.']
  ],
  D02H18: [
    ['Người kể', 'Cờ lệnh hạ xuống! Dưới sự chứng kiến của Chưởng môn Đạo Tĩnh, Phong phối hợp nhịp nhàng cùng Thanh Lan và Mộc An lùi về che sườn rồi phản công đoạt lại cờ giữa sân trong tiếng reo hò vang dội.'],
    ['Kha Vân', 'Tốt! Lần này biết đọc đội hình và giữ hậu tuyến thay vì đánh liều một mình. Các ngươi đã chính thức vượt qua kỳ khảo sát tuần đầu!'],
    ['Mộc An', 'Đã quá Phong ơi! Tối nay nhất định phải kéo nhau về quán Rồng Lửa ăn một bữa thật ra trò!']
  ]
});

function normalizeText(s = '') {
  return String(s).toLowerCase().replace(/[^a-z0-9à-ỹ]+/g, ' ').trim();
}

function isRedundantLine(line, existing) {
  const txt = normalizeText(line?.[1] ?? '');
  if (!txt) return true;
  for (const prev of existing) {
    const ptxt = normalizeText(prev?.[1] ?? '');
    if (!ptxt) continue;
    if (ptxt === txt || ptxt.includes(txt) || txt.includes(ptxt)) return true;
    // Check high word overlap (> 65%) to avoid repeating the same scene narration or taunt
    const a = new Set(txt.split(' ').filter((w) => w.length > 2));
    const b = new Set(ptxt.split(' ').filter((w) => w.length > 2));
    if (a.size >= 6 && b.size >= 6) {
      let common = 0;
      for (const w of a) if (b.has(w)) common++;
      if (common / Math.min(a.size, b.size) >= 0.48) return true;
    }
  }
  return false;
}

/**
 * Ghép thoại TRƯỚC TRẬN và SAU TRẬN theo đúng trình tự Nhân -> Quả thuận chiều thời gian:
 * - Trước trận (lines): giữ diễn biến gốc của hồi trước, nối thêm nhịp leo thang vào trận (lọc trùng).
 * - Sau trận (aftermath): kết quả chiến thắng thực sự, TUYỆT ĐỐI KHÔNG đẩy mở bài gốc xuống sau trận.
 */
export function composeBattleFlow(q, setupLines, extraAfter = null) {
  const raw = Array.isArray(q.lines) ? q.lines.map((l) => [...l]) : [];
  const pre = [...raw];

  if (Array.isArray(setupLines) && setupLines.length) {
    // Only append genuinely new escalation/battle-entry lines without repeating the raw scene setup
    for (const line of setupLines) {
      if (!isRedundantLine(line, pre)) {
        pre.push([...line]);
      }
    }
  }

  let aftermath;
  if (BESPOKE_AFTERMATH[q.id]) {
    aftermath = BESPOKE_AFTERMATH[q.id].map((l) => [...l]);
  } else if (extraAfter) {
    aftermath = [['Người kể', extraAfter]];
  } else {
    const obj = String(q.objectiveText ?? '').replace(/\.$/, '').trim();
    const resultText = obj
      ? `Trận giao tranh khép lại. Nhóm Trần Phong giữ vững thế trận, hoàn thành mục tiêu: ${obj.charAt(0).toLowerCase() + obj.slice(1)}.`
      : 'Trận giao tranh khép lại, đối thủ bị đẩy lùi và nhóm Trần Phong tiếp tục tiến bước.';
    aftermath = [['Người kể', resultText]];
  }

  return { lines: pre, aftermath };
}
