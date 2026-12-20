import { deepFreeze } from '../DataUtils.js';

/**
 * Chương 26–28: Tuyến Đồng Hành Mở Rộng (30 hồi: D26H01–D28H10)
 * - Chương 26 · Hải Vân Linh Mạch (tuyến Đèo Hải Vân, Nga Mi y đạo & Thiên văn Võ Đang)
 * - Chương 27 · Vân Đồn Bát Quái (tuyến Đường Môn Vân Đồn, Thủy trận & Tình báo)
 * - Chương 28 · Tứ Hải Quy Tâm (tuyến Hoa Lư – Trúc Lâm – Cái Bang & Đại Hội Tân Kỷ Nguyên)
 */

const CHAPTER_DEFS = [
  {
    number: 26,
    title: 'Hải Vân Linh Mạch',
    goal: 'Cùng Nguyệt Linh, Ngô Sách, Bách Bộ và các y sư Nga Mi ổn định linh mạch đèo Hải Vân sau dư chấn Huyết Nguyệt.',
    summary: 'Dư chấn cổ trận Huyết Nguyệt khiến mạch nước nóng và sương đèo Hải Vân biến động bất thường, đe dọa mười hai trạm y quán. Trần Phong cùng nhóm trở lại Hải Vân phối hợp cùng Nga Mi và Võ Đang hóa giải hiểm họa.',
    scene: 'phong_nha',
    level: 26,
    episodes: [
      {
        ep: 1,
        title: 'Bức thư linh điệp từ đỉnh Hải Vân',
        location: 'Quán Rồng Lửa · Sân sáng Thăng Long',
        lines: [
          ['Người kể', 'Một đàn Linh Điệp ánh lam bất ngờ bay xuyên qua màn sương sớm Thăng Long, đậu xuống bàn trà của Trần Phong cùng lá thư gấp có dấu sáp của Nguyệt Linh và Tố Tâm Liên Sứ.'],
          ['Mai Tước', 'Nguyệt Linh báo mạch nước nóng dưới chân đèo Hải Vân đang sôi bất thường, sương đá vôi tràn xuống sát trạm y quán thứ tư rồi!'],
          ['Lôi Nam', 'Chắc chắn là dư chấn của cổ trận Huyết Nguyệt sau trận Chi Lăng! Đeo hành trang lên thôi Phong, anh em mình lên đường vào Hải Vân ngay!']
        ],
        objective: 'Nhận tin khẩn từ Hải Vân và xuất phát chi viện.'
      },
      {
        ep: 2,
        title: 'Mười hai trạm thuốc giữa màn sương trắng',
        location: 'Chân đèo Hải Vân · Trạm thuốc số bốn',
        lines: [
          ['Người kể', 'Vừa đặt chân tới chân đèo, cả nhóm thấy Sen Non, Trúc Yên và Thanh Lan đang tất bật di dời các hòm dược liệu lên cao, còn Tịnh Không Sư Thái giữ bình tĩnh trấn an người dân quanh vùng.'],
          ['Tịnh Không Sư Thái', 'Đa tạ các con tới kịp! Màn sương này không mang độc Hắc Ảnh Minh, nhưng hơi lưu huỳnh quá dày khiến người già khó thở.'],
          ['Trúc Yên Y Sư', 'Ta với Sen Non đã chia ca phát khăn thảo mộc cho dân làng, nhưng phải khóa được khe nứt linh mạch trên đỉnh đèo mới dứt điểm được!']
        ],
        objective: 'Nắm tình hình tại các trạm thuốc dưới chân đèo Hải Vân.'
      },
      {
        ep: 3,
        title: 'Đài thiên văn và cuộn đồ cổ Trường Sơn',
        location: 'Đài thiên văn Hải Vân',
        lines: [
          ['Người kể', 'Trên đài thiên văn lộng gió, Ngô Sách đang trải bản lịch quan sát cổ song song với Trường Sơn Kiếm Tôn và Huyền Cơ Tử, chỉ thẳng vào ba giao điểm đá ngầm dưới sườn núi.'],
          ['Ngô Sách', 'Dư chấn Huyết Nguyệt làm lệch ba phiến đá trấn mạch nằm sâu trong hang cổ. Nếu không đặt lại trước kỳ triều cường ngày mai, cả tuyến đèo sẽ ngập hơi nóng.'],
          ['Trường Sơn Kiếm Tôn', 'Trong hang cổ còn sót lại các cơ quan đá tự vận hành bảo vệ mạch suối — phải có người thông thuộc đường đèo và đủ bản lĩnh mở lối.']
        ],
        objective: 'Xác định ba điểm trấn mạch cần khôi phục cùng Ngô Sách.'
      },
      {
        ep: 4,
        title: 'Mở đường vách đá cùng Thần Cung Bách Bộ',
        location: 'Hẻm đá Hải Vân · Cửa hang cổ',
        battle: true,
        enemyId: 'tay_sai',
        lines: [
          ['Người kể', 'Bách Bộ dẫn đầu nhóm men theo vách đá dựng đứng, bất ngờ hàng loạt cơ quan đá cổ và bầy thú núi bị hơi nóng kích động lao ra chắn kín cửa hang!'],
          ['Bách Bộ', 'Đừng đánh trực diện vào cột đá kẻo sập trần hang! Để cung của ta bắn chốt hãm phía trên, Trần Phong và Lôi Nam dọn lối phía dưới!'],
          ['Trần Phong', 'Rõ rồi Bách Bộ! Giữ đội hình tiến vào cửa hang!']
        ],
        objective: 'Đánh mở lối qua cửa hang cổ bị cơ quan đá chắn ngang.'
      },
      {
        ep: 5,
        title: 'Bạch Liên Châm Sư và phép giải hơi lưu huỳnh',
        location: 'Hành lang hang đá Hải Vân',
        lines: [
          ['Người kể', 'Càng vào sâu, hơi nóng bốc lên càng gắt khiến nhịp thở mọi người nặng trĩu. Bạch Liên Châm Sư cùng Thanh Tâm lập tức bấm huyệt và trao từng ống thuốc thanh phế lạnh buốt.'],
          ['Bạch Liên Châm Sư', 'Hít sâu một hơi rồi nín ba nhịp — mũi châm thanh khí này giữ phổi các vị mát lạnh suốt nửa canh giờ.'],
          ['Thanh Tâm', 'Ta đã đánh dấu sẵn điểm rút lui bằng vôi trắng dọc vách hang. Ai thấy hoa mắt phải báo ngay, tuyệt đối không cố gồng!']
        ],
        objective: 'Ổn định hô hấp để tiến sâu vào lòng hang linh mạch.'
      },
      {
        ep: 6,
        title: 'Điểm trấn mạch đầu tiên và ánh sáng Linh Điệp',
        location: 'Động Linh Mạch · Tầng trên',
        lines: [
          ['Người kể', 'Nguyệt Linh giơ cao chiếc đèn Linh Điệp, hàng trăm đốm sáng xanh bay tỏa khắp vòm hang, soi rõ phiến đá trấn mạch đầu tiên đang nghiêng lệch giữa dòng suối sôi.'],
          ['Nguyệt Linh', 'Thấy mắt trận rồi! Nhưng sức nước dưới chân đá mạnh quá, cần người đủ nội lực giữ thăng bằng trong lúc ta xoay lại ấn ký cổ!'],
          ['Trần Phong', 'Để ta vận Phá Quân thu kình giữ trụ đá — Nguyệt Linh cứ tập trung định lại linh mạch đi!']
        ],
        objective: 'Hỗ trợ Nguyệt Linh khôi phục phiến đá trấn mạch thứ nhất.'
      },
      {
        ep: 7,
        title: 'Thiên Hương Thánh Nữ kết trận dược thảo',
        location: 'Động Linh Mạch · Hồ ngầm',
        lines: [
          ['Người kể', 'Khi phiến đá đầu tiên vừa khớp vị trí, dòng hơi nóng dồn sang hồ ngầm trung tâm. Thiên Hương Thánh Nữ cùng Tố Tâm Liên Sứ rải vòng hoa bạch liên xuống mặt hồ — làn nước sôi lập tức dịu lại thành làn khói trắng thơm ngát.'],
          ['Thiên Hương Thánh Nữ', 'Linh mạch thiên nhiên không phải kẻ thù — nó chỉ cần một lối dẫn êm ái để tỏa nhiệt về biển lớn.'],
          ['Tố Tâm Liên Sứ', 'Nhiệt độ nước đã hạ xuống mức an toàn! Giờ chỉ còn lõi cơ quan trấn thủy ở tầng sâu nhất thôi!']
        ],
        objective: 'Phối hợp cùng Thiên Hương Thánh Nữ làm dịu hồ ngầm linh mạch.'
      },
      {
        ep: 8,
        title: 'Khảo nghiệm lõi cổ trận Hải Vân',
        location: 'Mật thất Trấn Thủy · Đáy hang Hải Vân',
        battle: true,
        enemyId: 'mech_automaton',
        lines: [
          ['Người kể', 'Trước phiến đá trấn mạch cuối cùng, pho tượng đá hộ mạch cổ xưa bỗng bừng sáng văn tự, giơ song chùy chặn ngang đường như bài khảo nghiệm cuối cùng của cổ nhân!'],
          ['Huyền Cơ Tử', 'Đừng đập nát nó — chỉ cần đánh tan lớp khóa đồng trên ngực tượng là toàn bộ cổ trận sẽ tự quy vị!'],
          ['Trần Phong', 'Hiểu rồi tiền bối! Tập trung vào tâm khóa đồng — phá giải cổ trận!']
        ],
        objective: 'Đánh mở khóa đồng trên pho tượng hộ mạch để quy vị cổ trận.'
      },
      {
        ep: 9,
        title: 'Linh mạch hồi sinh trên đèo mây',
        location: 'Đỉnh đèo Hải Vân · Đài quan sát',
        lines: [
          ['Người kể', 'Khoảnh khắc phiến đá cuối cùng khớp vào rãnh cổ, mặt đất khẽ rung một nhịp êm dịu. Màn sương đục tan biến trong chớp mắt, trả lại bầu trời Hải Vân trong xanh lồng lộng gió biển.'],
          ['Nguyệt Linh', 'Mạch nước nóng đã chảy êm về phía vịnh rồi! Từ nay suối khoáng dưới chân đèo còn giúp các y quán Nga Mi chữa bệnh xương khớp cho bà con nữa!'],
          ['Sen Non Gánh Thuốc', 'Thật sao tỷ Nguyệt Linh?! Vậy là biến họa thành phúc cho cả vùng Hải Vân rồi!']
        ],
        objective: 'Chứng kiến đèo Hải Vân hồi sinh và ổn định vĩnh viễn.'
      },
      {
        ep: 10,
        title: 'Bức mật thư mới từ thương cảng Vân Đồn',
        location: 'Trạm thư Hải Vân · Hoàng hôn trên vịnh',
        lines: [
          ['Người kể', 'Vừa kịp nâng chén trà mừng cùng Ngô Sách, Bách Bộ và các y sư Nga Mi thì một chú chim hải âu mang ống tre dấu đỏ Đường Môn đáp xuống lan can đài thiên văn.'],
          ['Mai Tước', '(Đọc nhanh mảnh giấy rồi khẽ nhíu mày) Thư của Yên Vũ Thiên Cơ và Đường Thập Nhị từ Vân Đồn: một băng hải tặc lạ đang nhắm vào xưởng cơ quan và đoàn thuyền gạo mới của thương cảng!'],
          ['Trần Phong', 'Hải Vân đã yên — giờ đến lượt chúng ta về Vân Đồn sát cánh cùng Mai Tước và anh em Đường Môn!']
        ],
        objective: 'Rời Hải Vân tiến về thương cảng Vân Đồn.'
      }
    ]
  },
  {
    number: 27,
    title: 'Vân Đồn Bát Quái',
    goal: 'Cùng Mai Tước, Đường Môn và đội thủy thủ bến sông bảo vệ thương cảng Vân Đồn trước băng hải tặc cướp bản vẽ cơ quan.',
    summary: 'Băng hải tặc ngoài khơi cấu kết tàn dư thương hội cũ lén xâm nhập Vân Đồn hòng đánh cắp bản vẽ cơ quan thủy lợi và chặn tuyến thuyền gạo. Trần Phong cùng dàn cao thủ Đường Môn bày trận Bát Quái giữ trọn thương cảng.',
    scene: 'willow_ferry',
    level: 27,
    episodes: [
      {
        ep: 1,
        title: 'Sương muối phủ kín bến Vân Đồn',
        location: 'Thương cảng Vân Đồn · Cầu tàu gỗ',
        lines: [
          ['Người kể', 'Khi đoàn của Trần Phong cập bến Vân Đồn, màn sương muối dày đặc đang phủ trắng mặt vịnh. Yên Vũ Thiên Cơ và Đường Thập Nhị đã đứng đợi sẵn dưới ngọn đèn bão đầu cầu tàu.'],
          ['Yên Vũ Thiên Cơ', 'Mừng các vị tới nơi! Hai đêm liền có thuyền lạ không treo đèn lảng vảng ngoài cửa lạch, cố dò sơ đồ các trạm cơ quan và kho bản vẽ của Vân Đồn.'],
          ['Đường Thập Nhị', 'Chúng còn tìm cách mua chuộc người đánh xe ở chợ cảng, nhưng bị Tín Còi với Mận Chua phát hiện ngay từ đầu!']
        ],
        objective: 'Hội ngộ đội Đường Môn và nắm tình hình thương cảng Vân Đồn.'
      },
      {
        ep: 2,
        title: 'Mạng lưới tin tức chợ cảng',
        location: 'Chợ cá Vân Đồn · Quán nước đầu bến',
        lines: [
          ['Người kể', 'Tại khu chợ cảng nhộn nhịp, Mận Chua Tung Đá, Tín Còi Đưa Thư và Tiểu Sáo bày lên bàn ba mẩu dấu sáp thu được từ những kẻ lạ mặt hỏi mua bản đồ luồng lạch.'],
          ['Mận Chua Tung Đá', 'Gã cầm đầu nói giọng lơ lớ, đeo nhẫn sắt hình mỏ neo — ta tung hai viên sỏi làm rơi túi hắn mới thấy mảnh bản đồ vẽ vịnh Vân Đồn bên trong!'],
          ['Tiểu Sáo', 'Ta với Tín Còi đã lần theo dấu chân chúng tới tận bãi đá ngầm phía Đông rồi — chúng đang chờ thủy triều lên tối nay để áp sát kho cơ quan!']
        ],
        objective: 'Thu thập đầu mối hải tặc từ mạng lưới đưa thư chợ cảng.'
      },
      {
        ep: 3,
        title: 'Bẫy mây trên bờ và luồng lạch dưới nước',
        location: 'Bãi đá ngầm phía Đông Vân Đồn',
        lines: [
          ['Người kể', 'Không chờ giặc ra tay trước, Vân Rổ Đan Bẫy cùng Thiết Yến giăng lưới chuông dọc bờ đá, còn Thiên Âm Thánh Sứ, A Lụa và Bảy Cò Giữ Bến cắm cọc hướng dòng nước ngầm ngoài cửa vịnh.'],
          ['Vân Rổ Đan Bẫy', 'Bẫy mây của lão bà lần này có thêm phao gỗ nổi — thuyền dân biết lối cành trúc trắng thì lướt êm, còn thuyền hải tặc chui vào là mắc lưới ngay!'],
          ['A Lụa', 'Thủy triều đêm nay rút nhanh ở cửa Nam — chỉ cần ép chúng dạt về phía bãi cọc của chú Bảy Cò là khóa chặt đường chạy!']
        ],
        objective: 'Bố trí thủy trận và bẫy báo động bảo vệ cửa vịnh.'
      },
      {
        ep: 4,
        title: 'Đánh chặn toán hải tặc trinh sát',
        location: 'Cửa lạch phía Đông · Trong màn sương đêm',
        battle: true,
        enemyId: 'tay_sai',
        lines: [
          ['Người kể', 'Đúng giờ Tý, ba chiếc thuyền buồm đen lặng lẽ rẽ sương tiến vào cửa lạch — tiếng chuông bẫy của Vân Rổ lập tức rung vang, còn phi tiêu pháo sáng của Hải Âu vạch rực cả góc trời!'],
          ['Hải Âu Phi Tiêu', 'Gió biển đang thổi ngược vào bờ, chúng không chạy nổi đâu! Đánh chặn toán tiên phong ngay tại bãi đá!'],
          ['Mai Tước', 'Động tới quê nhà Vân Đồn là các ngươi tìm nhầm chỗ rồi! Xông lên!']
        ],
        objective: 'Đánh tan toán hải tặc trinh sát xâm nhập cửa lạch.'
      },
      {
        ep: 5,
        title: 'Độc phấn trên buồm đen và bàn tay giải độc',
        location: 'Bến cảng Vân Đồn · Kho vật chứng',
        lines: [
          ['Người kể', 'Kiểm tra chiến lợi phẩm thu từ thuyền trinh sát, Đỗ Quyên Huyền Châm, Thiềm Thừ Bà Bà và Lý Độc Thủ phát hiện những ống khói gây mê giấu dọc cột buồm.'],
          ['Đỗ Quyên Huyền Châm', 'Thứ bột này trộn từ nhựa cây biển — chúng định thả khói vào kho bản vẽ rồi lẻn vào khuân sạch cơ quan mẫu!'],
          ['Lý Độc Thủ', 'Gặp đúng ba lão quái dược độc ở đây thì coi như chúng xui tận mạng rồi! Ta pha ngay bình nước vôi thơm phát cho toàn đội gác cảng!']
        ],
        objective: 'Hóa giải độc khói của băng hải tặc trước trận đánh chính.'
      },
      {
        ep: 6,
        title: 'Phi Thiên Đạo Tặc đột nhập thuyền chỉ huy',
        location: 'Mũi đá cao · Nhìn ra chiến thuyền hải tặc',
        lines: [
          ['Người kể', 'Từ vách đá cao sát mặt nước, Phi Thiên Đạo Tặc tung móc sắt đu thẳng sang cột buồm thuyền chỉ huy địch giữa sương mù, lấy gọn lá cờ hiệu và bản đồ kế hoạch đổ bộ của chúng rồi phóng về bờ trong chớp mắt.'],
          ['Phi Thiên Đạo Tặc', 'Hắc hắc, trộm lại của bọn trộm mới thú vị chứ! Chúng tính chia hai mũi: một mũi đánh nghi binh cầu tàu, mũi chính vòng sau đồi đốt trạm thư!'],
          ['Trần Phong', 'Quá tuyệt Phi Thiên! Biết trước bài của chúng rồi thì đêm nay Đường Môn cho chúng nếm mùi Bát Quái Trận!']
        ],
        objective: 'Nắm trọn kế hoạch hai mũi đổ bộ của băng hải tặc.'
      },
      {
        ep: 7,
        title: 'Bát Quái Cơ Quan Trận trên cầu tàu',
        location: 'Xưởng cơ quan Vân Đồn',
        lines: [
          ['Người kể', 'Đường Thập Nhị, Thiết Yến và Yên Vũ Thiên Cơ lập tức kích hoạt hệ thống cầu xoay và nỏ dây không sát thương quanh xưởng cơ quan — chỉ cần giật một dây đồng, toàn bộ lối đi lập tức đổi hướng như mê cung.'],
          ['Đường Thập Nhị', 'Cơ quan của Đường Môn thời bình dùng để nâng hàng và giữ cảng, nhưng kẻ gian bước vào thì đừng hòng tìm thấy đường ra!'],
          ['Thiết Yến', 'Chốt trục gỗ đã kiểm kỹ hết rồi — cứ yên tâm mà đón khách không mời!']
        ],
        objective: 'Kích hoạt Bát Quái Cơ Quan Trận bảo vệ xưởng Vân Đồn.'
      },
      {
        ep: 8,
        title: 'Quyết chiến trên thương cảng Vân Đồn',
        location: 'Cầu tàu chính Vân Đồn · Dưới ánh pháo hiệu',
        battle: true,
        enemyId: 'tay_sai',
        lines: [
          ['Người kể', 'Cả hai mũi hải tặc đồng loạt đổ bộ đúng như dự đoán và lập tức sập bẫy mê cung cầu xoay! Tiếng chiêng, ánh pháo hiệu Hải Âu và đội hình Thiết Giáp Quân khép vòng vây kín mít.'],
          ['Bảy Cò Giữ Bến', 'Thuyền chở thóc của dân mà bọn cướp cũng dám nhòm ngó à? Qua tay chèo của Bảy Cò này trước đã!'],
          ['Trần Phong', 'Khóa chặt đường rút ra biển — bắt gọn toàn bộ băng hải tặc đêm nay!']
        ],
        objective: 'Đánh bại băng hải tặc và bảo vệ nguyên vẹn thương cảng Vân Đồn.'
      },
      {
        ep: 9,
        title: 'Thắp sáng ngọn hải đăng Vân Đồn',
        location: 'Đỉnh hải đăng mới · Vịnh Vân Đồn',
        lines: [
          ['Người kể', 'Sáng hôm sau, băng hải tặc đã bị áp giải về công đường. Mai Tước cùng toàn thể anh em Đường Môn và các chủ thuyền kéo ròng rọc thắp sáng ngọn hải đăng đồng mới rèn trên mỏm đá cao nhất vịnh.'],
          ['Mai Tước', 'Từ hôm nay ngọn đèn này sáng suốt bốn mùa — tàu buôn lương thiện đi trong sương không còn sợ đá ngầm, còn kẻ gian nhìn thấy ánh đèn Vân Đồn cũng phải chùn bước!'],
          ['Thiên Âm Thánh Sứ', 'Tuyến thủy thông suốt, lòng người đồng thuận — Vân Đồn thực sự bước sang trang mới rồi.']
        ],
        objective: 'Khánh thành ngọn hải đăng bảo vệ thương cảng Vân Đồn.'
      },
      {
        ep: 10,
        title: 'Thiệp mời Đại Hội Võ Lâm Tân Kỷ Nguyên',
        location: 'Cầu tàu Vân Đồn · Khởi hành về Thăng Long',
        lines: [
          ['Người kể', 'Ngay dưới chân ngọn hải đăng, Tín Còi chạy tới trao cho Trần Phong tấm thiệp đỏ in dấu Ngũ Đại Võ Viện — lời mời dự Đại Hội Võ Lâm Tân Kỷ Nguyên tại Thăng Long.'],
          ['Yên Vũ Thiên Cơ', 'Cả Hải Vân lẫn Vân Đồn đều đã vững như bàn thạch. Giờ toàn bộ anh em Đường Môn sẽ cùng các vị kéo cờ về kinh thành hội ngộ!'],
          ['Trần Phong', 'Đi thôi mọi người — hẹn gặp đủ cả sáu mươi mốt đồng hành tại Thăng Long!']
        ],
        objective: 'Lên đường trở về Thăng Long dự Đại Hội Tân Kỷ Nguyên.'
      }
    ]
  },
  {
    number: 28,
    title: 'Tứ Hải Quy Tâm',
    goal: 'Cùng 61 đồng hành tổ chức Đại Hội Võ Lâm Tân Kỷ Nguyên, lập Hiến Chương Ngũ Viện và viết nên khúc khải hoàn bất tận của Đại Việt.',
    summary: 'Một năm sau chiến thắng Chi Lăng, toàn bộ sáu mươi mốt đồng hành từ Hải Vân, Vân Đồn, Tây Bắc và Thăng Long hội tụ tại Đại Hội Võ Lâm Tân Kỷ Nguyên để lập Hiến Chương hộ dân và khép lại thiên anh hùng ca Đại Việt.',
    scene: 'hoa_lu',
    level: 28,
    episodes: [
      {
        ep: 1,
        title: 'Thăng Long đón quần hùng bốn phương',
        location: 'Cổng thành Thăng Long · Đường cờ ngũ sắc',
        lines: [
          ['Người kể', 'Kinh thành Thăng Long rợp bóng cờ ngũ sắc đón đoàn quân từ Hải Vân và Vân Đồn trở về. Vệ Thanh, Nguyệt Ảnh Kiếm Cơ và Kha Vân đích thân ra tận cổng thành tiếp đón trong tiếng trống hội rộn ràng.'],
          ['Vệ Thanh', 'Lần này không còn lệnh truy nã hay mật vụ rình rập nữa — cả kinh thành mở rộng cổng đón các anh hùng Đại Việt trở về!'],
          ['Nguyệt Ảnh Kiếm Cơ', 'Chú ta ở trên trời nhìn thấy Thăng Long bình yên và công bằng như hôm nay, chắc hẳn cũng mỉm cười an lòng rồi.']
        ],
        objective: 'Hội ngộ quần hùng bốn phương tại kinh thành Thăng Long.'
      },
      {
        ep: 2,
        title: 'Hiến Chương Ngũ Đại Võ Viện',
        location: 'Đại sảnh Ngũ Viện · Thăng Long',
        lines: [
          ['Người kể', 'Trước đông đủ đại diện năm viện và dân chúng, Huyền Đạo Trưởng, Minh Khuê Kiếm Sử, Liễu Thanh Kiếm Khách và Kha Vân công bố bản Hiến Chương Ngũ Viện mới: võ học để cứu dân, sổ sách luôn công khai và không một thương hội nào được phép độc quyền lương thảo.'],
          ['Minh Khuê Kiếm Sử', 'Mỗi điều khoản đều khắc lên bia đá trước cổng viện để đời sau soi vào — không ai đứng trên luật lệ, kể cả bậc chưởng môn hay đại hiệp!'],
          ['Hùng Côn Đại Hiệp', 'Một bản Hiến Chương viết bằng mồ hôi và bài học của tất cả chúng ta. Lão phu xin là người đầu tiên ký tên cam kết!']
        ],
        objective: 'Thông qua Hiến Chương Ngũ Đại Võ Viện thời bình.'
      },
      {
        ep: 3,
        title: 'Sân tập thế hệ trẻ của Kim Cang Thánh Mẫu',
        location: 'Sân võ Hoa Lư · Khu huấn luyện tân sinh',
        lines: [
          ['Người kể', 'Trên sân tập rợp nắng, Kim Cang Thánh Mẫu, Sơn Lâm Hộ Viện, Tùng Gầy Gác Cổng và Hạc Nâu Tĩnh Tọa đang hướng dẫn hàng trăm thanh thiếu niên tập những bài quyền cơ bản và nhịp thở điều tức.'],
          ['Kim Cang Thánh Mẫu', 'Nhìn kìa Trần Phong — không còn ai bị ép tập tới kiệt sức hay bị bỏ rơi khi chấn thương nữa. Đó mới là võ lâm đáng để chúng ta bảo vệ!'],
          ['Hạc Nâu Tĩnh Tọa', 'Nhịp thở của các em đều tăm tắp — lớp kế cận của Đại Việt thực sự rất đáng kỳ vọng!']
        ],
        objective: 'Thăm lớp võ sinh thế hệ mới tại sân Hoa Lư.'
      },
      {
        ep: 4,
        title: 'Bếp lửa hậu phương và gánh hát thái bình',
        location: 'Quảng trường Quán Rồng Lửa',
        lines: [
          ['Người kể', 'Ngoài quảng trường, Quán chủ, Vũ Bình, Bé Na, Đào Hồng Tửu Hiệp, Mộng Cô Bán Trà và Cúc Mộc Vá Áo mở dãy bàn trà cơm miễn phí cho khách thập phương, còn Cẩm Tú và Hoa Khôi Lầu Xanh dựng sân khấu kể chuyện Chi Lăng.'],
          ['Cẩm Tú', 'Vở diễn hôm nay không chỉ có tên tướng soái — ta viết đủ vai cho cả đội chiêng, người lái đò, cô vá áo và cậu bé đưa thư!'],
          ['Vũ Bình', 'Bé Na nhà ta hôm nay còn được làm người dẫn truyện mở màn nữa đấy Trần Phong!']
        ],
        objective: 'Chung vui không khí lễ hội dân sinh tại quảng trường.'
      },
      {
        ep: 5,
        title: 'Đài tỉ thí hữu nghị · Hoa Lư và Trúc Lâm',
        location: 'Võ đài trung tâm Đại Hội Tân Kỷ Nguyên',
        battle: true,
        enemyId: 'tay_sai',
        lines: [
          ['Người kể', 'Tiếng chuông Lôi Chấn Thiền Sư và khúc cầm Nguyệt Cầm Chưởng Môn hòa âm vang dội — Đại Lực Kim Cang, Quy Tức Lão Nhân, Thiết Đầu Công và Bất Khắc Kiếm Khách cùng bước lên đài mời Trần Phong giao lưu chiêu thức khai hội!'],
          ['Quy Tức Lão Nhân', 'Lên đài đi cậu nhóc! Cho thiên hạ thấy võ học Ngũ Viện sau chiến tranh đã dung hòa tinh túy đến mức nào!'],
          ['Trần Phong', 'Đa tạ các bậc tiền bối chỉ giáo — vãn bối xin tiếp chiêu!']
        ],
        objective: 'Tham gia trận tỉ thí hữu nghị khai mạc Đại Hội.'
      },
      {
        ep: 6,
        title: 'Khúc rượu tương phùng của Cái Bang',
        location: 'Hiên đình ven hồ Thăng Long',
        lines: [
          ['Người kể', 'Sau trận giao hữu đầy tiếng vỗ tay, Lôi Nam, Phong Trần Lãng Khách, Sáu Chén Túy Quyền, Chú Tễu Giữ Cầu, Bàu Rách Gõ Mõ và Truy Phong tụ họp bên hồ nâng chén rượu đào mừng ngày sum họp.'],
          ['Phong Trần Lãng Khách', 'Đi qua bao nhiêu đường đèo biên ải, hóa ra chén rượu ngon nhất vẫn là chén rượu uống cùng anh em lúc trời yên biển lặng!'],
          ['Truy Phong', 'Bản đồ Đại Việt của ta nay không còn một đường biên máu lửa nào nữa — chỉ toàn lối thông thương và đường về nhà!']
        ],
        objective: 'Nâng chén tương phùng cùng các hào kiệt Cái Bang và trinh sát.'
      },
      {
        ep: 7,
        title: 'Lò đan dược và xưởng rèn thời đại mới',
        location: 'Khu công tượng và dược viện Thăng Long',
        lines: [
          ['Người kể', 'Thợ Bảy, Phúc Đồng Thiết Chưởng và Luyện Đan Đồng Tử trưng bày những sáng chế mới nhất thời bình: máy guồng nước tự xoay theo mẫu cơ quan Vân Đồn và tủ thuốc cứu thương gọn nhẹ cho mọi thôn xã.'],
          ['Luyện Đan Đồng Tử', 'Mỗi lọ thuốc đều có sổ nguồn gốc rõ ràng, không bao giờ còn chuyện thuốc giả hại người nữa!'],
          ['Thợ Bảy', 'Binh khí tốt nhất không phải thanh đao sắc nhất, mà là thứ giúp người dân no ấm để chẳng ai phải cầm đao!']
        ],
        objective: 'Tham quan thành quả công tượng và dược viện thời bình.'
      },
      {
        ep: 8,
        title: 'Đỉnh cao luận võ cùng Ngũ Đại Huyền Thoại',
        location: 'Thiên Đài Đại Hội · Hoàng hôn vàng rực',
        battle: true,
        enemyId: 'tay_sai',
        lines: [
          ['Người kể', 'Dưới ráng chiều vàng rực, Lạc Hồng Long Đế, Trường Sơn Kiếm Tôn, Vô Cực Kiếm Thần, Tửu Tiên Vô Ảnh và Thiên Hương Thánh Nữ cùng bước lên Thiên Đài, mời Trần Phong đánh một trận luận võ biểu diễn khép lại Đại Hội!'],
          ['Vô Cực Kiếm Thần', 'Dùng toàn bộ sở học từ Tây Bắc tới Tản Viên đi Trần Phong — để thế hệ trẻ thấy thế nào là võ đạo hộ quốc chân chính!'],
          ['Trần Phong', 'Được luận võ cùng Ngũ Đại Huyền Thoại là vinh dự lớn nhất đời ta — xin mời các vị tiền bối!']
        ],
        objective: 'Hoàn thành trận luận võ biểu diễn khép lại Đại Hội Tân Kỷ Nguyên.'
      },
      {
        ep: 9,
        title: 'Bức họa sáu mươi mốt đồng hành',
        location: 'Sân lớn quán Rồng Lửa · Dưới ánh đèn hoa đăng',
        lines: [
          ['Người kể', 'Đêm khép lại Đại Hội, cả sáu mươi mốt đồng hành cùng đứng quây quần trước sân quán Rồng Lửa để người thợ vẽ kinh thành lưu lại bức đại họa lịch sử — từ Trần Phong, Mai Tước, Lôi Nam, Mộc An tới từng người giữ cầu, gác cổng, vá áo, đưa thư.'],
          ['Mộc An', 'Hồi còn chật vật ở Ngũ Viện, có nằm mơ ta cũng không ngờ chúng ta lại có ngày đứng chung một bức họa đông vui thế này!'],
          ['Lôi Nam', 'Nhớ giữ chỗ giữa cho Phong nhé — kẻ từ thế giới khác rơi xuống mà nối được lòng cả giang hồ Đại Việt!']
        ],
        objective: 'Lưu giữ khoảnh khắc đoàn tụ trọn vẹn của 61 đồng hành.'
      },
      {
        ep: 10,
        title: 'Tứ Hải Quy Tâm · Huyền thoại còn mãi',
        location: 'Đỉnh đồi Thăng Long · Bình minh vĩnh cửu',
        ending: true,
        lines: [
          ['Người kể', 'Bình minh rực rỡ bừng sáng khắp dải non sông từ Tây Bắc, Thăng Long, Vân Đồn tới tận đỉnh đèo Hải Vân. Chiếc bật lửa Zippo cũ trong túi Trần Phong giờ nằm yên bên tấm lệnh bài Thiết Giáp Quân như chứng nhân cho hai thế giới đã giao thoa kỳ diệu.'],
          ['Mai Tước', 'Sáu mươi mốt con người, suốt chặng đường dài từ Tây Bắc tới Chi Lăng, Hải Vân rồi Vân Đồn, không ai bị bỏ lại phía sau. Chặng đường tiếp theo của Đại Việt sẽ còn đẹp hơn nữa phải không huynh?'],
          ['Trần Phong', '(Mỉm cười nhìn xuống kinh thành rộn ràng tiếng nói cười) Đúng vậy! Chừng nào chúng ta còn đi cùng nhau, câu chuyện Đại Việt Kỳ Hiệp sẽ không bao giờ khép lại!']
        ],
        objective: 'Hoàn tất đại kết cục Tứ Hải Quy Tâm của Đại Việt Kỳ Hiệp Truyện.'
      }
    ]
  }
];

export const CHAPTERS_26_TO_28_QUESTS = deepFreeze(
  CHAPTER_DEFS.flatMap((ch) =>
    ch.episodes.map((e, idx) => {
      const id = `D${String(ch.number).padStart(2, '0')}H${String(e.ep).padStart(2, '0')}`;
      const q = {
        id,
        canon: 'dai-viet',
        chapter: ch.number,
        episode: e.ep,
        chapterTitle: ch.title,
        chapterGoal: ch.goal,
        chapterSummary: ch.summary,
        act: 5,
        title: e.title,
        location: e.location,
        level: ch.level,
        xp: e.ending ? 0 : e.battle ? 360 : 200,
        silver: e.ending ? 0 : e.battle ? 110 : 60,
        kind: e.ending ? 'ending' : e.battle ? 'battle' : 'story',
        boss: false,
        ending: Boolean(e.ending),
        objectiveText: e.objective,
        previous: idx === 0
          ? `Kết thúc hành trình Chương ${ch.number - 1}, Trần Phong cùng các đồng hành bước sang chặng đường mới.`
          : ch.episodes[idx - 1].lines[0][1],
        lines: e.lines,
        fullLines: e.lines,
        scene: ch.scene,
        choices: e.ending
          ? []
          : [{ id: 'continue', text: e.battle ? 'Vào trận' : 'Tiếp tục câu chuyện.', karma: 0 }],
        spotlights: []
      };
      if (e.battle) {
        q.encounter = `dai_viet_${ch.number}_${e.ep}`;
        q.enemyId = e.enemyId || 'tay_sai';
        q.combatType = ch.number === 28 ? 'drill' : 'ambush';
      }
      if (e.ep === 10) {
        q.flags = { [`STORY_CHAPTER_${ch.number}`]: true };
      }
      return q;
    })
  )
);
