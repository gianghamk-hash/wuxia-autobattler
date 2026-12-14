import { deepFreeze } from './DataUtils.js';

/**
 * Authored emotional & tactical branching choices across all 25 chapters (Ch 1–24 + Ch 21.5).
 * Option 1 always retains `id: 'continue'` so existing saves remain 100% compatible.
 * Tactical choices (`tactic_flank`, `tactic_guard`) also grant a real pre-battle bonus in CombatEngine.
 */
export const STORY_BRANCH_CHOICES = deepFreeze({
  // Ch 1
  D01H07: [
    { id: 'continue', text: 'Nhận bát cơm và hứa làm đủ ba buổi công trả nợ mái bạt.', karma: 2 },
    { id: 'heart_wit', text: 'Cười trừ xin ghi sổ nợ, hứa diễn một bài võ hiện đại phụ quán hút khách.', karma: 1 }
  ],
  D01H19: [
    { id: 'continue', text: 'Giữ chặt cửa kho chính diện, không để Hà Lập kéo bao thóc nào đi.', karma: 2 },
    { id: 'tactic_guard', text: 'Lập thế thủ bảo vệ Kha Vân và dân quán trước, chờ địch sơ hở mới phản công.', karma: 2 },
    { id: 'tactic_flank', text: 'Vòng qua hẻm kho đánh úp kẻ cầm đầu để bẻ gãy đội hình chặn đường.', karma: 1 }
  ],
  // Ch 2
  D02H10: [
    { id: 'continue', text: 'Thẳng thắn ghi lại mọi điểm yếu của bản thân để xin các viện chủ chỉ dạy.', karma: 2 },
    { id: 'heart_wit', text: 'Đem bài tập thể lực hiện đại ra so sánh với nội công cổ truyền.', karma: 1 }
  ],
  D02H19: [
    { id: 'continue', text: 'Đấu đối luyện đúng quy củ, giữ chừng mực với đồng môn.', karma: 2 },
    { id: 'tactic_flank', text: 'Dùng nhịp chân MMA bất ngờ áp sát phá thế thủ đối thủ.', karma: 1 }
  ],
  // Ch 3
  D03H06: [
    { id: 'continue', text: 'Thành khẩn xin lỗi Mộc An, tự tay băng bó và sửa lại toàn bộ giáo án tập.', karma: 3 },
    { id: 'heart_cautious', text: 'Im lặng nhận lỗi trước sư phụ và gánh thay phần việc nặng cho Mộc An.', karma: 2 }
  ],
  D03H19: [
    { id: 'continue', text: 'Đứng mũi chịu sào bảo vệ trục xe lương giữa đường đèo.', karma: 2 },
    { id: 'tactic_guard', text: 'Bố trí đội hình vòng cung giữ chặt sổ sách và thương binh.', karma: 2 }
  ],
  // Ch 4
  D04H11: [
    { id: 'continue', text: 'Nhờ Thợ Bảy cân lại cán vũ khí cho đầm tay trước vòng thi cuối.', karma: 1 },
    { id: 'heart_wit', text: 'Hỏi Thợ Bảy bí quyết giữ lưỡi thép không mẻ khi đụng giáp nặng.', karma: 1 }
  ],
  D04H19: [
    { id: 'continue', text: 'Giữ vững vị trí bảo vệ người phía sau đúng đề bài khảo hạch.', karma: 2 },
    { id: 'tactic_guard', text: 'Dựng khiên khí chặn mũi xung kích, chấp nhận thắng chậm mà an toàn tuyệt đối.', karma: 2 }
  ],
  // Ch 5
  D05H12: [
    { id: 'continue', text: 'Lắng nghe Mai Tước kể món nợ gia đình và hứa không bỏ mặc cô giữa Thăng Long.', karma: 2 },
    { id: 'heart_cautious', text: 'Đề nghị chia rõ phần việc: giữ vật chứng trước, tính sổ nợ Vạn Lợi sau.', karma: 1 }
  ],
  D05H19: [
    { id: 'continue', text: 'Xông thẳng mở đường máu đưa nhân chứng bán dầu thoát khỏi kho.', karma: 2 },
    { id: 'tactic_flank', text: 'Để Mai Tước dẫn lối mái ngói đánh bọc hậu, cắt đường truy đuổi.', karma: 2 }
  ],
  // Ch 6
  D06H10: [
    { id: 'continue', text: 'Chắp tay hứa với gia đình Lục Thư sẽ truy tới cùng kẻ đứng sau vụ án.', karma: 3 },
    { id: 'heart_cautious', text: 'Chỉ hứa những gì chứng cứ cho phép, không nói lời an ủi suông.', karma: 2 }
  ],
  D06H19: [
    { id: 'continue', text: 'Đánh trực diện giữ sống quản trạm trước khi sát thủ kịp bịt miệng.', karma: 2 },
    { id: 'tactic_guard', text: 'Khóa kín hai cửa kho giấy, ưu tiên dập lửa và bảo vệ nhân chứng.', karma: 2 }
  ],
  // Ch 7
  D07H08: [
    { id: 'continue', text: 'Tự tay đắp thuốc lên vai Lôi Nam và nghe anh kể về người em đã khuất.', karma: 2 },
    { id: 'heart_cautious', text: 'Đặt bản lệnh bắt giả xuống bàn để Lôi Nam tự đối chiếu dấu triện.', karma: 1 }
  ],
  D07H19: [
    { id: 'continue', text: 'Cùng Lôi Nam và Mai Tước giữ đầu cầu cho dân bến đò qua an toàn.', karma: 3 },
    { id: 'tactic_flank', text: 'Đánh úp toán phóng hỏa bên mạn thuyền để dập lửa ngay từ gốc.', karma: 2 }
  ],
  // Ch 8
  D08H13: [
    { id: 'continue', text: 'Thú nhận thật lòng mình đến từ một thế giới khác và tôn trọng quyền từ chối của bạn bè.', karma: 3 },
    { id: 'heart_wit', text: 'Bật chiếc Zippo cũ làm tin, nói đùa rằng mình chỉ là "diễn viên đóng thế đi lạc".', karma: 2 }
  ],
  D08H19: [
    { id: 'continue', text: 'Trực tiếp hộ tống thợ khóa và chứng từ rời quán Rồng Lửa.', karma: 2 },
    { id: 'tactic_guard', text: 'Cài đội hình hai lớp chặn đuôi đám mật thám Vạn Lợi.', karma: 2 }
  ],
  // Ch 9
  D09H11: [
    { id: 'continue', text: 'Giữ nguyên tắc công bằng: đối chiếu sổ sách Vũ Bình như mọi người khác.', karma: 2 },
    { id: 'heart_cautious', text: 'Cho Vũ Bình cơ hội tự giao nộp phiếu gốc trước khi công bố trước dân.', karma: 2 }
  ],
  D09H19: [
    { id: 'continue', text: 'Chặn thẳng cửa kho lương, buộc người ký sổ kép phải lộ diện.', karma: 2 },
    { id: 'tactic_flank', text: 'Tách mũi nhẹ vòng ra bến sau chặn hòm chứng từ bị tẩu tán.', karma: 2 }
  ],
  // Ch 10
  D10H17: [
    { id: 'continue', text: 'Thú nhận với Mai Tước rằng mình đã thực sự thấy sợ trước sát khí của Cao Lệ.', karma: 2 },
    { id: 'heart_resolve', text: 'Siết chặt chiếc Zippo đã sửa bản lề, thề sẽ không để Cao Lệ chạm tới đồng đội.', karma: 2 }
  ],
  D10H19: [
    { id: 'continue', text: 'Đánh trực diện giữ cửa lạch sông Hồng để Mộc An đưa bản sao sổ sắt đi.', karma: 2 },
    { id: 'tactic_guard', text: 'Lập trận thủ chặt trên boong thuyền sắt, cản bước áp sát của Cao Lệ.', karma: 2 }
  ],
  // Ch 11
  D11H11: [
    { id: 'continue', text: 'Bỏ kế hoạch dự đoán thời tiết cũ, cúi đầu lắng nghe kinh nghiệm người lái đò.', karma: 2 },
    { id: 'heart_cautious', text: 'Vừa vá mái chèo vừa tính sẵn hai bến neo dự phòng phòng khi địch khóa sông.', karma: 2 }
  ],
  D11H19: [
    { id: 'continue', text: 'Đột phá vòng vây sông Hồng, đối đầu trực diện Thiết Diện Quỷ.', karma: 2 },
    { id: 'tactic_flank', text: 'Dùng thuyền nhẹ đánh tạt sườn vào thuyền cờ lệnh để phá đội hình chặn sông.', karma: 2 }
  ],
  // Ch 12
  D12H12: [
    { id: 'continue', text: 'Ngồi ngắm biển Hải Vân cùng Bách Bộ, chấp nhận chờ chu kỳ thiên văn thay vì nóng vội.', karma: 2 },
    { id: 'heart_resolve', text: 'Tập trung rèn bắn cung căn bản với Bách Bộ để không còn phụ thuộc cận chiến.', karma: 2 }
  ],
  D12H19: [
    { id: 'continue', text: 'Đứng mũi giữ đài lửa hiệu trước áp lực của Huyết Sát Tôn Giả.', karma: 2 },
    { id: 'tactic_guard', text: 'Dựng tuyến phòng ngự quanh trạm tin, câu giờ cho lửa hiệu báo về kinh thành.', karma: 2 }
  ],
  // Ch 13
  D13H05: [
    { id: 'continue', text: 'Phản bác thẳng mặt Trịnh Nghiêm: trật tự xây trên nỗi sợ không bao giờ là chính nghĩa.', karma: 3 },
    { id: 'heart_cautious', text: 'Giữ giọng điềm tĩnh hỏi ngược Trịnh Nghiêm về những gia đình mất người vì sổ kép.', karma: 2 }
  ],
  D13H19: [
    { id: 'continue', text: 'Hộ tống 12 nhân chứng phá rào tiến thẳng vào cổng Đại Hội Võ Lâm.', karma: 2 },
    { id: 'tactic_flank', text: 'Đánh dập toán phục kích độc châm trước khi chúng kịp áp sát đoàn nhân chứng.', karma: 2 }
  ],
  // Ch 14
  D14H12: [
    { id: 'continue', text: 'Cảm ơn Kha Vân đã luôn giữ kỷ luật nghiêm khắc và yêu cầu cơ chế kiểm tra minh bạch.', karma: 2 },
    { id: 'heart_resolve', text: 'Cam kết dùng cờ ủy thác tạm thời để mở kho cứu dân, xong việc lập tức hoàn trả.', karma: 3 }
  ],
  D14H19: [
    { id: 'continue', text: 'Lên lôi đài tranh cờ đường hoàng trước toàn thể Ngũ Viện.', karma: 2 },
    { id: 'tactic_guard', text: 'Đánh chậm chắc, hóa giải từng chiêu hiểm của phe Trịnh Nghiêm.', karma: 2 }
  ],
  // Ch 15
  D15H12: [
    { id: 'continue', text: 'Lắng nghe Ngô Sách gạch đỏ bản đồ và lập tức sửa lại đường tiếp tế.', karma: 2 },
    { id: 'heart_cautious', text: 'Kiểm đếm lại quân số thật trước khi ký bất kỳ mệnh lệnh xuất quân nào.', karma: 2 }
  ],
  D15H19: [
    { id: 'continue', text: 'Xông ra giữ đường thư liên lạc năm viện giữa vòng vây biên ải.', karma: 2 },
    { id: 'tactic_flank', text: 'Phái mũi cơ động đánh vào cánh tiếp vận địch để giảm áp lực cửa chính.', karma: 2 }
  ],
  // Ch 16
  D16H13: [
    { id: 'continue', text: 'Công khai nhận phần sai của mình trước toàn trại, không tìm cớ biện minh.', karma: 3 },
    { id: 'heart_cautious', text: 'Lặng lẽ ngồi bên bếp cháo chăm thương binh cùng Nguyệt Linh và Lôi Nam.', karma: 2 }
  ],
  D16H19: [
    { id: 'continue', text: 'Chặn hậu đường cáng thương, quyết không bỏ lại một thương binh nào.', karma: 3 },
    { id: 'tactic_guard', text: 'Dựng hàng rào khiên bảo vệ tuyến rút về trại tạm.', karma: 2 }
  ],
  // Ch 17
  D17H11: [
    { id: 'continue', text: 'Ngồi ăn cơm tối cùng tân binh, dạy họ cách giữ nhịp thở và tin vào người bên cạnh.', karma: 2 },
    { id: 'heart_resolve', text: 'Giao quyền kiểm kho giống cho từng tổ trưởng để trại không phụ thuộc một mình mình.', karma: 2 }
  ],
  D17H19: [
    { id: 'continue', text: 'Dẫn Thiết Giáp Quân đón đánh đợt công trại đầu tiên của Thiết Diện Quỷ.', karma: 2 },
    { id: 'tactic_guard', text: 'Dùng công sự mới dựng giữ vững cổng trại, tiêu hao sức địch trước khi phản công.', karma: 2 }
  ],
  // Ch 18
  D18H10: [
    { id: 'continue', text: 'Cúi đầu cảm tạ Nguyệt Linh đã phá giới cứu cả đội và hứa tự mình gánh phần nợ môn phái.', karma: 3 },
    { id: 'heart_cautious', text: 'Thừa nhận thua về mưu kế trước Cao Lệ, lập tức đổi sang chiến thuật du kích đêm.', karma: 2 }
  ],
  D18H19: [
    { id: 'continue', text: 'Phá vây thẳng qua cửa hẹp Hẻm Núi Đỏ, giữ nguyên đội hình tiên phong.', karma: 2 },
    { id: 'tactic_flank', text: 'Nương theo luồng gió bạc của Nguyệt Linh đánh tạt sườn hàng cung Cao Lệ.', karma: 2 }
  ],
  // Ch 19
  D19H13: [
    { id: 'continue', text: 'Đọc thư nhà trong ca nghỉ đêm, nhắc cả đội lý do thực sự họ đang chiến đấu.', karma: 2 },
    { id: 'heart_cautious', text: 'Kiểm lại đường rút cho đội đánh chiêng của Cẩm Tú trước khi phát lệnh.', karma: 2 }
  ],
  D19H14: [
    { id: 'continue', text: 'Đột kích thẳng vào Huyết Đàn tiền phương của Huyết Sát Tôn Giả.', karma: 2 },
    { id: 'tactic_flank', text: 'Dùng tiếng chiêng nghi binh kéo hộ vệ ra xa rồi đánh nhanh rút gọn.', karma: 2 }
  ],
  // Ch 20
  D20H05: [
    { id: 'continue', text: 'Chắp tay nhận trọng trách chủ tướng từ Huyền Cơ Tử, hứa đưa anh em trở về.', karma: 2 },
    { id: 'heart_resolve', text: 'Mời Huyền Cơ Tử ngồi lại hậu phương dưỡng thương để yên tâm nhìn lớp trẻ gánh vác.', karma: 3 }
  ],
  D20H19: [
    { id: 'continue', text: 'Tổng lực nhổ pháo đài tiền đồn cuối cùng trước cửa ải Chi Lăng.', karma: 2 },
    { id: 'tactic_flank', text: 'Phối hợp đội dân quân Mộc An đánh kẹp hai gọng kìm phá kho thuốc địch.', karma: 2 }
  ],
  // Ch 21
  D21H12: [
    { id: 'continue', text: 'Trao lá thư đối chiếu chứng cứ vụ Lục Thư để công lý không bị quên lãng giữa chiến tranh.', karma: 3 },
    { id: 'heart_resolve', text: 'Tin tưởng giao toàn quyền mũi thủy cho Mai Tước và mũi bộ cho Lôi Nam.', karma: 2 }
  ],
  D21H14: [
    { id: 'continue', text: 'Đánh trực diện giữ chân Huyết Sát Tôn Giả tại trạm trung lộ.', karma: 2 },
    { id: 'tactic_flank', text: 'Chờ tín hiệu ba mũi hội quân rồi tung đòn bọc hậu phá vỡ huyết trận.', karma: 2 }
  ],
  // Ch 21.5 (Thỉnh Võ Phá Thiên)
  D21BH04: [
    { id: 'continue', text: 'Thành tâm đáp lời Cổ Sư: học Phá Quân không vì hận thù mà để giữ mạng đồng đội và bách tính.', karma: 3 },
    { id: 'heart_resolve', text: 'Chắp tay xin lĩnh giáo ba mươi hiệp khảo lực ngay lập tức để chứng minh tâm cảnh.', karma: 2 }
  ],
  D21BH07: [
    { id: 'continue', text: 'Vận toàn bộ công lực thử nghiệm Phá Quân Bàn Nhược Chưởng phá tan ải cuối.', karma: 2 },
    { id: 'tactic_guard', text: 'Giữ tâm tĩnh như nước, hóa giải cơ quan trước rồi mới phát kình phá khiên.', karma: 2 }
  ],
  // Ch 22
  D22H13: [
    { id: 'continue', text: 'Hội quân cùng Mai Tước và Bách Bộ, giữ trọn lời hứa không bỏ lại ai trên thành ải.', karma: 3 },
    { id: 'tactic_flank', text: 'Để Bách Bộ chiếm điểm cao khóa cung, còn mình lao thẳng xuống ngăn kho Hắc Lôi.', karma: 2 }
  ],
  D22H16: [
    { id: 'continue', text: 'Bộc phát Phá Quân Bàn Nhược Chưởng phá tan Kim Cang Bất Hoại của Cao Lệ!', karma: 2 },
    { id: 'tactic_guard', text: 'Chấp nhận phản phệ Mật Ấn, dựng hộ thuẫn đón đòn đầu rồi tung chưởng quyết định.', karma: 2 }
  ],
  // Ch 23 (giữ nguyên D23H12 và D23H18 gốc, bổ sung thêm 2 điểm rẽ cảm xúc/chiến thuật)
  D23H05: [
    { id: 'continue', text: 'Trấn áp tàn dư Vạn Lợi bằng thái độ công minh, đưa toàn bộ hồ sơ ra xét công khai.', karma: 2 },
    { id: 'tactic_guard', text: 'Ưu tiên bảo vệ dân làng và người làm chứng, không để nổ ra đổ máu vô ích.', karma: 3 }
  ],
  D23H14: [
    { id: 'continue', text: 'Đứng mũi chắn đường lên đỉnh Yên Tử, giữ bình yên cho đêm Huyết Nguyệt.', karma: 2 },
    { id: 'tactic_flank', text: 'Dùng tốc độ phá vỡ vòng vây từ bên sườn trước khi địch kịp gọi tiếp viện.', karma: 2 }
  ],
  // Ch 24
  D24H02: [
    { id: 'continue', text: 'Cùng dân làng giữ từng bao thóc giống mùa xuân bằng sức của cộng đồng.', karma: 3 },
    { id: 'tactic_guard', text: 'Đứng chắn phía trước không để bất kỳ người dân nào bị thương trong trận bảo vệ kho.', karma: 2 }
  ],
  D24H14: [
    { id: 'continue', text: 'Khảo hạch truyền thừa bằng tất cả tâm huyết dành cho thế hệ đệ tử mới.', karma: 2 },
    { id: 'heart_wit', text: 'Cười vui nhường lớp trẻ ra chiêu trước, chỉ điểm từng nhịp chân như thuở mới nhập môn.', karma: 2 }
  ]
});
