import { deepFreeze } from '../DataUtils.js';

/**
 * Chương 25 · Quần Hùng Tái Khởi (10 hồi)
 * Mở rộng chính truyện vượt mốc 24 chương, khép lại trọn vẹn hành trình tái thiết Ngũ Đại Võ Viện
 * và kỷ nguyên hòa bình của 61 đồng hành Đại Việt.
 */
const CHAPTER_NUMBER = 25;
const CHAPTER_TITLE = 'Quần Hùng Tái Khởi';
const CHAPTER_GOAL = 'Cùng sáu mươi mốt đồng hành tái thiết Ngũ Đại Võ Viện, lập ước hòa bình và mở ra kỷ nguyên mới cho Đại Việt.';
const CHAPTER_SUMMARY = 'Sau ngày bình minh đầu tiên thời bình, Trần Phong cùng toàn thể sáu mươi mốt đồng hành bắt tay dựng lại Ngũ Đại Võ Viện, mở mạng lưới y quán – đường thư dân sinh và viết nên chương kết rộng mở cho Đại Việt.';

const EPISODES = [
  {
    ep: 1,
    title: 'Hồi chuông tái thiết Ngũ Đại Võ Viện',
    location: 'Sân lớn Ngũ Đại Võ Viện · Ngày khai sơn mới',
    battle: false,
    lines: [
      ['Người kể', 'Một tháng sau ngày khải hoàn, tiếng đại hồng chung của Lôi Chấn Thiền Sư lại ngân vang trên sân lớn Ngũ Đại Võ Viện — không còn là hồi chuông báo giặc mà là tiếng gọi khai sơn dựng lại năm viện sau chiến tranh.'],
      ['Lôi Chấn Thiền Sư', 'Hôm nay năm cổng viện cùng mở. Không phân biệt xuất thân, kẻ có tâm hộ quốc và giữ chữ tín đều có thể bước vào học đạo!'],
      ['Trần Phong', 'Nhìn sân viện đông kín từ các bậc tiền bối tới mấy đứa nhỏ mới lớn, ta thấy công sức của năm vị Chưởng môn năm xưa thực sự đã đơm hoa kết trái rồi.']
    ],
    objective: 'Dự lễ khai sơn tái thiết Ngũ Đại Võ Viện cùng các đồng hành.'
  },
  {
    ep: 2,
    title: 'Trường kiếm mới trên sân Trúc Lâm',
    location: 'Viện Trúc Lâm · Hiến đường võ học',
    battle: false,
    lines: [
      ['Người kể', 'Tại viện Trúc Lâm, Huyền Đạo Trưởng, Nguyệt Cầm Chưởng Môn và Bất Khắc Kiếm Khách đang cùng Lam Nhi sắp xếp lại giáo trình kiếm đạo căn bản, đặt nguyên tắc bảo vệ đồng đội lên trang đầu tiên.'],
      ['Huyền Đạo Trưởng', 'Xưa nay người học kiếm hay hỏi chiêu nào sắc nhất. Từ khóa này trở đi, câu hỏi đầu tiên ở Trúc Lâm sẽ là: đứng ở đâu để không bỏ lại người đi cùng.'],
      ['Lam Nhi Học Kiếm', 'Ta đã chép sẵn ba chục bản sổ tập bộ pháp không sai nhịp rồi! Trần Phong xem thử xem có thiếu bí quyết nào của huynh không?'],
      ['Trần Phong', 'Đủ cả rồi Lam Nhi — thậm chí còn bài bản hơn hồi ta mới nhập môn gấp chục lần!']
    ],
    objective: 'Hoàn thiện giáo trình kiếm đạo mới tại viện Trúc Lâm.'
  },
  {
    ep: 3,
    title: 'Lò rèn dân sinh và cánh đồng Tây Bắc',
    location: 'Xưởng rèn Thợ Bảy · Cầu gỗ Tây Bắc',
    battle: false,
    lines: [
      ['Người kể', 'Bên xưởng rèn mới, Thợ Bảy, Thiết Yến và Phúc Đồng Thiết Chưởng đang đúc nốt lô lưỡi cày thép và đinh cầu gửi lên Tây Bắc cho Chú Tễu Giữ Cầu cùng Bàu Rách Gõ Mõ mở rộng tuyến đường nông sản.'],
      ['Phúc Đồng Thiết Chưởng', 'Mười bộ đinh cầu này ta tự tay thử chưởng rồi — xe lúa chở nặng gấp đôi chạy qua cũng êm ru!'],
      ['Chú Tễu Giữ Cầu', 'Haha, cảm ơn xưởng Thợ Bảy! Từ nay bà con Tây Bắc không còn cảnh mưa lớn là đứt đường qua suối nữa rồi!']
    ],
    objective: 'Bàn giao nông cụ và vật liệu dựng cầu cho tuyến Tây Bắc.'
  },
  {
    ep: 4,
    title: 'Mười hai trạm thuốc nối liền non sông',
    location: 'Y quán Thất Sơn · Tuyến Thăng Long – Hải Vân',
    battle: false,
    lines: [
      ['Người kể', 'Thiên Hương Thánh Nữ cùng Tịnh Không Sư Thái, Tố Tâm Liên Sứ, Bạch Liên Châm Sư, Trúc Yên và Sen Non trải tấm bản đồ mười hai y quán nối thẳng từ biên ải phía Bắc tới đèo Hải Vân.'],
      ['Thiên Hương Thánh Nữ', 'Mỗi trạm đều có sổ tên thuốc rõ ràng, lịch đổi ca nghỉ cho y sư và nguồn dược liệu sạch do Luyện Đan Đồng Tử cùng Lý Độc Thủ kiểm định.'],
      ['Sen Non Gánh Thuốc', 'Không còn ai phải đi bộ ba ngày đường mới tìm được thầy thuốc nữa rồi!'],
      ['Trần Phong', 'Đây chính là thành lũy bền vững nhất của Đại Việt thời bình.']
    ],
    objective: 'Khánh thành mạng lưới mười hai trạm y quán dân sinh.'
  },
  {
    ep: 5,
    title: 'Tuyến thuyền Vân Đồn và đường thư không đứt nhịp',
    location: 'Bến Chương Dương · Trạm thư Thăng Long',
    battle: false,
    lines: [
      ['Người kể', 'Tại bến Chương Dương, Mai Tước cùng Thiên Âm Thánh Sứ, A Lụa và Bảy Cò Giữ Bến hạ thủy đoàn thuyền chở gạo sạch đầu tiên; trên bờ, Yên Vũ Thiên Cơ, Đường Thập Nhị, Tiểu Sáo và Tín Còi nối xong đường thư liên tỉnh.'],
      ['Mai Tước', 'Không còn độc quyền Vạn Lợi, không còn sổ sách mập mờ! Mỗi chuyến thuyền xuất bến đều niêm yết công khai giá thóc ngay đầu cầu!'],
      ['Yên Vũ Thiên Cơ', 'Đường thư Đường Môn nay chạy cả trong sương dày — tin bình an của dân buôn từ Vân Đồn về Thăng Long chỉ mất nửa ngày.']
    ],
    objective: 'Mở tuyến giao thương minh bạch và trạm thư liên tỉnh.'
  },
  {
    ep: 6,
    title: 'Buổi diễn tập hữu nghị trên sân Hoa Lư',
    location: 'Sân lớn viện Hoa Lư · Đài tỉ thí hữu nghị',
    battle: true,
    enemyId: 'tay_sai',
    lines: [
      ['Người kể', 'Để giữ tinh thần cảnh giác mà không gây áp lực chiến tranh, Đại Lực Kim Cang, Sơn Lâm Hộ Viện, Thiết Đầu Công và Quy Tức Lão Nhân mời Trần Phong lên đài giao hữu mở màn khóa đệ tử mới.'],
      ['Đại Lực Kim Cang', 'Lên đài đi Trần Phong! Cho đám trẻ thấy quyền pháp hộ quốc mạnh mẽ nhưng vẫn biết thu lực đúng lúc là như thế nào!'],
      ['Trần Phong', 'Hân hạnh tiếp chiêu! Mọi người giữ đúng nhịp giao hữu — bắt đầu thôi!']
    ],
    objective: 'Thực hiện trận giao hữu khai khóa trên sân viện Hoa Lư.'
  },
  {
    ep: 7,
    title: 'Bộ chính sử của những con người bình dị',
    location: 'Công đường Thăng Long · Thư viện mới',
    battle: false,
    lines: [
      ['Người kể', 'Trong thư viện công đường Thăng Long, Kha Vân, Ngô Sách, Minh Khuê Kiếm Sử và Liễu Thanh Kiếm Khách đặt trang trọng bộ chính sử dày dặn lên án gỗ lim — bên trong ghi đủ tên cả sáu mươi mốt đồng hành lẫn những bác phu xe, cô bán trà năm nào.'],
      ['Minh Khuê Kiếm Sử', 'Không chỉ chép tên tướng lĩnh — trang nào cũng có tên Mộng Cô, Sáu Chén, Mận Chua, Cúc Mộc, Tùng Gầy và những người giữ từng nhịp cầu, từng chuyến đò.'],
      ['Ngô Sách', 'Thiên văn chuyển vần, sử sách lưu danh. Quãng đường này xứng đáng được truyền lại nguyên vẹn cho trăm năm sau.']
    ],
    objective: 'Lưu giữ bộ chính sử Đại Việt tại thư viện Thăng Long.'
  },
  {
    ep: 8,
    title: 'Đêm hội đèn lồng quán Rồng Lửa',
    location: 'Quán Rồng Lửa · Quảng trường Thăng Long',
    battle: false,
    lines: [
      ['Người kể', 'Đêm xuống, cả con phố quanh quán Rồng Lửa rực sáng ánh đèn lồng. Gánh hát Cẩm Tú cùng Hoa Khôi Lầu Xanh cất tiếng đàn ca, trong khi Quán chủ, Đào Hồng, Sáu Chén và Bé Na bưng ra những mâm cơm nóng nghi ngút khói.'],
      ['Lôi Nam', 'Nhớ hồi đầu quán này suýt đóng cửa vì nợ thóc không Phong? Giờ nhìn xem — sáu mươi mốt anh em ngồi chật kín cả hai dãy bàn!'],
      ['Bé Na', 'Anh Phong ơi, em vừa viết xong bức thư dài nhất từ trước tới giờ kể về mọi người đó!']
    ],
    objective: 'Chung vui đêm hội đèn lồng đoàn tụ tại quán Rồng Lửa.'
  },
  {
    ep: 9,
    title: 'Lời hẹn của Ngũ Đại Huyền Thoại',
    location: 'Đỉnh dốc Tây Bắc · Dưới ánh trăng thanh',
    battle: false,
    lines: [
      ['Người kể', 'Rời bữa tiệc ra hiên gió mát, Trần Phong bắt gặp Lạc Hồng Long Đế, Trường Sơn Kiếm Tôn, Vô Cực Kiếm Thần và Tửu Tiên Vô Ảnh đang đứng nâng chén trà dưới ánh trăng trong vắt.'],
      ['Lạc Hồng Long Đế', 'Sơn hà yên ổn, thế hệ trẻ đã đủ sức gánh vác. Từ nay giang hồ Đại Việt thuộc về các cậu rồi, Trần Phong.'],
      ['Tửu Tiên Vô Ảnh', 'Haha, lúc nào rảnh thì lên núi uống với mấy lão già này một chén nhé! Đừng để công việc làm quên mất nụ cười hồi mới tới Tây Bắc đấy!'],
      ['Trần Phong', 'Vãn bối nhất định sẽ giữ trọn lời hẹn với các vị tiền bối!']
    ],
    objective: 'Chào tiễn Ngũ Đại Huyền Thoại và đón nhận sứ mệnh thời bình.'
  },
  {
    ep: 10,
    title: 'Đại Việt Kỳ Hiệp · Chương kết rộng mở',
    location: 'Đỉnh đồi Thăng Long · Bình minh kỷ nguyên mới',
    battle: false,
    ending: true,
    lines: [
      ['Người kể', 'Ánh bình minh vàng rực trải dài từ dãy Tản Viên xuống dòng Sông Hồng lấp lánh. Phía sau Trần Phong là Mai Tước, Lôi Nam, Mộc An và toàn bộ sáu mươi mốt đồng hành đã cùng anh đi qua từng cơn bão lửa để chạm tới ngày hôm nay.'],
      ['Mai Tước', 'Hành trình xuyên không của huynh bắt đầu bằng một tia sét bất ngờ, nhưng đoạn kết này là do chính tay chúng ta cùng nhau viết nên.'],
      ['Trần Phong', '(Mỉm cười nhìn về chân trời rộng mở) Không phải đoạn kết đâu — đây mới chỉ là khởi đầu cho một Đại Việt bình yên và rực rỡ hơn nữa. Đi thôi mọi người!']
    ],
    objective: 'Khép lại hành trình chính truyện Đại Việt Kỳ Hiệp Truyện.'
  }
];

export const CHAPTER_25_QUESTS = deepFreeze(
  EPISODES.map((e, idx) => {
    const id = `D25H${String(e.ep).padStart(2, '0')}`;
    const q = {
      id,
      canon: 'dai-viet',
      chapter: CHAPTER_NUMBER,
      episode: e.ep,
      chapterTitle: CHAPTER_TITLE,
      chapterGoal: CHAPTER_GOAL,
      chapterSummary: CHAPTER_SUMMARY,
      act: 5,
      title: e.title,
      location: e.location,
      level: 25,
      xp: e.ending ? 0 : e.battle ? 320 : 180,
      silver: e.ending ? 0 : e.battle ? 90 : 50,
      kind: e.ending ? 'ending' : e.battle ? 'battle' : 'story',
      boss: false,
      ending: Boolean(e.ending),
      objectiveText: e.objective,
      previous: idx === 0
        ? 'Trần Phong và các đồng hành đã bước qua ngày bình yên đầu tiên sau chiến tranh.'
        : EPISODES[idx - 1].lines[0][1],
      lines: e.lines,
      fullLines: e.lines,
      scene: e.ep === 8 ? 'jianghu-village' : e.ep === 5 ? 'willow_ferry' : 'hoa_lu',
      choices: e.ending
        ? []
        : [{ id: 'continue', text: e.battle ? 'Vào trận giao hữu' : 'Tiếp tục câu chuyện.', karma: 0 }],
      spotlights: []
    };
    if (e.battle) {
      q.encounter = `dai_viet_25_${e.ep}`;
      q.enemyId = e.enemyId || 'tay_sai';
      q.combatType = 'drill';
    }
    if (e.ep === 10) {
      q.flags = { STORY_CHAPTER_25: true };
    }
    return q;
  })
);
