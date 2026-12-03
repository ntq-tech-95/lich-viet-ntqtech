export type CoinLineValue = 6 | 7 | 8 | 9;

export interface IChingHexagram {
  number: number;
  name: string;
  hanViet: string;
  rating: 'dai-cat' | 'cat' | 'trung' | 'hung';
  judgment: string;
  advice: string;
}

export interface IChingCastResult {
  /** 6 hào từ dưới lên trên (index 0 = Hào 1, index 5 = Hào 6). 6=Lão Âm động, 7=Thiếu Dương, 8=Thiếu Âm, 9=Lão Dương động */
  lines: [CoinLineValue, CoinLineValue, CoinLineValue, CoinLineValue, CoinLineValue, CoinLineValue];
  primary: IChingHexagram;
  /** Quẻ Hỗ (Hỗ Quái): ghép Hào 2-3-4 làm Hạ Quái, Hào 3-4-5 làm Thượng Quái — biểu thị diễn biến ẩn bên trong */
  nuclear: IChingHexagram;
  changed: IChingHexagram | null;
  movingLineIndices: number[]; // 1..6
  upperTrigram: string;
  lowerTrigram: string;
  aspects: {
    career: string;
    wealth: string;
    love: string;
    travel: string;
  };
}

// Mã nhị phân 3 hào từ dưới lên trên (bit 0 = hào dưới, bit 1 = hào giữa, bit 2 = hào trên; 1 = Dương, 0 = Âm)
const TRIGRAM_NAMES: Record<number, string> = {
  7: 'Càn (Trời)',
  0: 'Khôn (Đất)',
  1: 'Chấn (Sấm)',
  2: 'Khảm (Nước)',
  4: 'Cấn (Núi)',
  6: 'Tốn (Gió)',
  5: 'Ly (Lửa)',
  3: 'Đoài (Đầm)',
};

// 64 Quẻ Chu Dịch theo thứ tự Chu Văn Vương (key = `${upper}-${lower}`)
const HEXAGRAMS: Record<string, IChingHexagram> = {
  '7-7': { number: 1, name: 'Thuần Càn', hanViet: 'Càn Vi Thiên', rating: 'dai-cat', judgment: 'Nguyên, hanh, lợi, trinh — khí thế mạnh mẽ, tự cường không ngừng.', advice: 'Thời cơ thuận lợi để dẫn dắt, khởi xướng việc lớn nhưng cần giữ đức khiêm nhường.' },
  '0-0': { number: 2, name: 'Thuần Khôn', hanViet: 'Khôn Vi Địa', rating: 'dai-cat', judgment: 'Đức dày chở vật, thuận theo lẽ phải thì hanh thông bền vững.', advice: 'Nên kiên nhẫn, lắng nghe và phối hợp nhịp nhàng thay vì nóng vội tranh tiên.' },
  '2-1': { number: 3, name: 'Thủy Lôi Truân', hanViet: 'Truân', rating: 'trung', judgment: 'Vạn sự khởi đầu nan — mầm non đang vươn lên giữa gian khó.', advice: 'Kiên trì gây dựng nền móng, tìm quý nhân hỗ trợ, chớ vội bỏ cuộc sớm.' },
  '4-2': { number: 4, name: 'Sơn Thủy Mông', hanViet: 'Mông', rating: 'trung', judgment: 'Chưa sáng tỏ hoàn toàn, cần học hỏi và lắng nghe người đi trước.', advice: 'Chịu khó tìm hiểu kỹ thông tin trước khi quyết định, tránh làm theo cảm tính.' },
  '2-7': { number: 5, name: 'Thủy Thiên Nhu', hanViet: 'Nhu', rating: 'cat', judgment: 'Chờ đợi thời cơ chín muồi, ăn uống vui vẻ nuôi dưỡng nội lực.', advice: 'Đừng nóng ruột; kiên nhẫn chuẩn bị kỹ lưỡng thì việc ắt thành.' },
  '7-2': { number: 6, name: 'Thiên Thủy Tụng', hanViet: 'Tụng', rating: 'hung', judgment: 'Dễ phát sinh tranh cãi, bất đồng hoặc kiện tụng.', advice: 'Lấy hòa làm quý, nhường một bước để tránh tổn hao công sức và tình cảm.' },
  '0-2': { number: 7, name: 'Địa Thủy Sư', hanViet: 'Sư', rating: 'trung', judgment: 'Cần kỷ luật chặt chẽ và sự đoàn kết tập thể để vượt thử thách.', advice: 'Hành động có kế hoạch, chính nghĩa và công minh thì sẽ thắng lợi.' },
  '2-0': { number: 8, name: 'Thủy Địa Tỷ', hanViet: 'Tỷ', rating: 'cat', judgment: 'Thân thiện, gắn kết, được nhiều người đồng lòng ủng hộ.', advice: 'Chủ động kết giao với người chính trực, hợp tác đôi bên cùng có lợi.' },
  '6-7': { number: 9, name: 'Phong Thiên Tiểu Súc', hanViet: 'Tiểu Súc', rating: 'trung', judgment: 'Tích lũy từng bước nhỏ, mây dày nhưng mưa chưa rơi.', advice: 'Làm việc nhỏ chắc chắn trước, tích góp nguồn lực chờ thời cơ lớn hơn.' },
  '7-3': { number: 10, name: 'Thiên Trạch Lý', hanViet: 'Lý', rating: 'cat', judgment: 'Bước đi cẩn trọng theo đúng lễ nghĩa thì dù gặp khó vẫn bình an.', advice: 'Giữ thái độ ôn hòa, tuân thủ nguyên tắc và ứng xử khéo léo.' },
  '0-7': { number: 11, name: 'Địa Thiên Thái', hanViet: 'Thái', rating: 'dai-cat', judgment: 'Trời đất giao hòa, vạn vật hanh thông, cát tường như ý.', advice: 'Thời vận đang rất đẹp — mạnh dạn triển khai dự định và chia sẻ phúc lộc.' },
  '7-0': { number: 12, name: 'Thiên Địa Bĩ', hanViet: 'Bĩ', rating: 'hung', judgment: 'Bế tắc tạm thời, giao tiếp chưa thông suốt.', advice: 'Thu mình giữ vững đạo đức, trau dồi năng lực chờ hết cơn bĩ cực sẽ tới thái lai.' },
  '7-5': { number: 13, name: 'Thiên Hỏa Đồng Nhân', hanViet: 'Đồng Nhân', rating: 'dai-cat', judgment: 'Đồng tâm hiệp lực, gặp người cùng chí hướng.', advice: 'Mở rộng hợp tác công tâm, gạt bỏ tư lợi sẽ đạt thành quả lớn.' },
  '5-7': { number: 14, name: 'Hỏa Thiên Đại Hữu', hanViet: 'Đại Hữu', rating: 'dai-cat', judgment: 'Tài lộc dồi dào, công danh rạng rỡ như mặt trời giữa trưa.', advice: 'Biết đủ, giữ đức khiêm cung và quản lý tài sản khôn ngoan để phúc bền lâu.' },
  '0-4': { number: 15, name: 'Địa Sơn Khiêm', hanViet: 'Khiêm', rating: 'dai-cat', judgment: 'Khiêm tốn là gốc của mọi điều cát lành, có thủy có chung.', advice: 'Càng thành công càng khiêm nhường, chắc chắn được quý nhân yêu mến.' },
  '1-0': { number: 16, name: 'Lôi Địa Dự', hanViet: 'Dự', rating: 'cat', judgment: 'Vui vẻ, phấn khởi, có sự chuẩn bị trước nên mọi việc trôi chảy.', advice: 'Nắm bắt hứng khởi để hành động, nhưng đừng quá chủ quan hay sa đà vui chơi.' },
  '3-1': { number: 17, name: 'Trạch Lôi Tùy', hanViet: 'Tùy', rating: 'cat', judgment: 'Linh hoạt thuận theo thời thế và lẽ phải thì hanh thông.', advice: 'Biết thích nghi với hoàn cảnh mới và chọn đúng người để đồng hành.' },
  '4-6': { number: 18, name: 'Sơn Phong Cổ', hanViet: 'Cổ', rating: 'trung', judgment: 'Đã đến lúc sửa chữa những sai sót cũ để làm mới lại.', advice: 'Thẳng thắn nhìn nhận vấn đề tồn đọng và cải tổ dứt điểm sẽ khởi sắc.' },
  '0-3': { number: 19, name: 'Địa Trạch Lâm', hanViet: 'Lâm', rating: 'dai-cat', judgment: 'Vận khí đang lên mạnh, có quý nhân nâng đỡ và cơ hội rộng mở.', advice: 'Tận dụng giai đoạn thuận lợi này để phát triển, đồng thời biết phòng xa.' },
  '6-0': { number: 20, name: 'Phong Địa Quan', hanViet: 'Quan', rating: 'trung', judgment: 'Quan sát kỹ lưỡng, soi xét bản thân và toàn cục trước khi tiến bước.', advice: 'Giữ tâm sáng, nhìn xa trông rộng để đưa ra quyết định chính xác.' },
  '5-1': { number: 21, name: 'Hỏa Lôi Phệ Hạp', hanViet: 'Phệ Hạp', rating: 'trung', judgment: 'Cần quyết đoán gỡ bỏ chướng ngại cản đường.', advice: 'Giải quyết dứt khoát vướng mắc bằng sự công minh và lý lẽ rõ ràng.' },
  '4-5': { number: 22, name: 'Sơn Hỏa Bí', hanViet: 'Bí', rating: 'cat', judgment: 'Vẻ đẹp văn nhã, thuận lợi cho việc nhỏ, nghệ thuật và giao tế.', advice: 'Chú trọng hình thức hài hòa nhưng đừng quên giữ giá trị cốt lõi chân thật.' },
  '4-0': { number: 23, name: 'Sơn Địa Bác', hanViet: 'Bác', rating: 'hung', judgment: 'Khí vận đang suy giảm tạm thời, dễ bị hao tổn nếu cố chấp tiến tới.', advice: 'Nên tạm dừng đầu tư mạo hiểm, bảo toàn lực lượng và chờ thời cơ mới.' },
  '0-1': { number: 24, name: 'Địa Lôi Phục', hanViet: 'Phục', rating: 'cat', judgment: 'Dương khí quay trở lại, cơ hội phục hồi và bắt đầu chu kỳ tốt đẹp.', advice: 'Khởi động lại từng bước nhẹ nhàng, kết giao với bạn tốt.' },
  '7-1': { number: 25, name: 'Thiên Lôi Vô Vọng', hanViet: 'Vô Vọng', rating: 'cat', judgment: 'Chân thành, không làm điều càn rỡ thì tự nhiên gặp may.', advice: 'Sống ngay thẳng, thuận tự nhiên, tránh mưu cầu phi thực tế.' },
  '4-7': { number: 26, name: 'Sơn Thiên Đại Súc', hanViet: 'Đại Súc', rating: 'dai-cat', judgment: 'Tích lũy dồi dào cả tài lực lẫn trí tuệ, đủ sức làm việc lớn.', advice: 'Học hỏi tinh hoa người xưa và tự tin bước ra sân chơi lớn.' },
  '4-1': { number: 27, name: 'Sơn Lôi Di', hanViet: 'Di', rating: 'cat', judgment: 'Nuôi dưỡng thân tâm, cẩn trọng lời ăn tiếng nói và chế độ sinh hoạt.', advice: 'Chăm sóc sức khỏe, nói lời thiện lành sẽ thu hút nhiều phúc khí.' },
  '3-6': { number: 28, name: 'Trạch Phong Đại Quá', hanViet: 'Đại Quá', rating: 'trung', judgment: 'Áp lực đè nặng quá mức, cần hành động phi thường để tháo gỡ.', advice: 'Giảm bớt gánh nặng không cần thiết, dám thay đổi phương pháp cũ.' },
  '2-2': { number: 29, name: 'Thuần Khảm', hanViet: 'Khảm Vi Thủy', rating: 'hung', judgment: 'Trùng trùng thử thách như nước chảy qua ghềnh thác.', advice: 'Giữ vững niềm tin và sự điềm tĩnh, từng bước vượt khó sẽ trưởng thành mạnh mẽ.' },
  '5-5': { number: 30, name: 'Thuần Ly', hanViet: 'Ly Vi Hỏa', rating: 'cat', judgment: 'Sáng suốt, rực rỡ nhưng cần có chỗ dựa vững chắc để tỏa sáng lâu dài.', advice: 'Phát huy trí tuệ, giữ tâm ôn hòa và gắn kết với tập thể đáng tin.' },
  '3-4': { number: 31, name: 'Trạch Sơn Hàm', hanViet: 'Hàm', rating: 'dai-cat', judgment: 'Cảm ứng chân thành, rất tốt cho tình duyên, hôn nhân và hợp tác.', advice: 'Mở lòng chân thành, lấy tình cảm thật để kết nối sẽ gặp duyên lành.' },
  '1-6': { number: 32, name: 'Lôi Phong Hằng', hanViet: 'Hằng', rating: 'cat', judgment: 'Bền bỉ, thủy chung, kiên định mục tiêu sẽ hái quả ngọt.', advice: 'Duy trì thói quen tốt và kế hoạch dài hạn thay vì thay đổi xoành xoạch.' },
  '7-4': { number: 33, name: 'Thiên Sơn Độn', hanViet: 'Độn', rating: 'trung', judgment: 'Biết lùi đúng lúc để bảo toàn thực lực là trí tuệ bậc cao.', advice: 'Tránh đối đầu vô ích, rút lui chiến lược để chuẩn bị cho bước tiến sau.' },
  '1-7': { number: 34, name: 'Lôi Thiên Đại Tráng', hanViet: 'Đại Tráng', rating: 'cat', judgment: 'Khí lực sung mãn, sự nghiệp đang đà mạnh mẽ.', advice: 'Dùng sức mạnh đúng chỗ, giữ lễ nghĩa, tránh nóng nảy húc đầu vào tường.' },
  '5-0': { number: 35, name: 'Hỏa Địa Tấn', hanViet: 'Tấn', rating: 'dai-cat', judgment: 'Mặt trời mọc trên mặt đất — thăng tiến nhanh chóng, được trọng dụng.', advice: 'Tự tin thể hiện tài năng, công việc và danh tiếng đều có bước tiến rõ rệt.' },
  '0-5': { number: 36, name: 'Địa Hỏa Minh Di', hanViet: 'Minh Di', rating: 'hung', judgment: 'Ánh sáng tạm bị che khuất, hoàn cảnh chưa thuận lợi để phô trương.', advice: 'Giữ kín tài năng, nhẫn nại bảo vệ mình chờ thời thế sáng sủa hơn.' },
  '6-5': { number: 37, name: 'Phong Hỏa Gia Nhân', hanViet: 'Gia Nhân', rating: 'cat', judgment: 'Gia đạo hòa thuận, trong ấm ngoài êm là nền tảng của thành công.', advice: 'Chăm lo cho gia đình, giữ chữ tín và lời nói chân thực.' },
  '5-3': { number: 38, name: 'Hỏa Trạch Khuê', hanViet: 'Khuê', rating: 'trung', judgment: 'Có sự khác biệt góc nhìn nhưng vẫn có thể tìm điểm chung trong việc nhỏ.', advice: 'Tôn trọng sự khác biệt, tránh đẩy mâu thuẫn nhỏ thành chuyện lớn.' },
  '2-4': { number: 39, name: 'Thủy Sơn Kiển', hanViet: 'Kiển', rating: 'hung', judgment: 'Trước mặt có trở ngại, cố đi thẳng dễ vấp ngã.', advice: 'Tạm dừng xem lại bản thân, tìm hướng đi vòng hoặc nhờ người am hiểu chỉ dẫn.' },
  '1-2': { number: 40, name: 'Lôi Thủy Giải', hanViet: 'Giải', rating: 'dai-cat', judgment: 'Mưa xuân tan băng — mọi khó khăn, hiểu lầm đang được tháo gỡ nhanh chóng.', advice: 'Bao dung bỏ qua chuyện cũ, nhanh chóng nắm bắt cơ hội mới.' },
  '4-3': { number: 41, name: 'Sơn Trạch Tổn', hanViet: 'Tổn', rating: 'trung', judgment: 'Bớt cái thừa để bồi đắp cái cốt lõi, tuy trước hơi thiệt nhưng sau lại lợi.', advice: 'Đơn giản hóa cuộc sống, đầu tư cho điều thực sự quan trọng.' },
  '6-1': { number: 42, name: 'Phong Lôi Ích', hanViet: 'Ích', rating: 'dai-cat', judgment: 'Tăng trưởng, thêm phúc thêm lộc, rất lợi để khởi sự hoặc đi xa.', advice: 'Mạnh dạn hành động và làm việc mang lại lợi ích cho nhiều người.' },
  '3-7': { number: 43, name: 'Trạch Thiên Quải', hanViet: 'Quải', rating: 'cat', judgment: 'Quyết đoán loại bỏ điều xấu một cách minh bạch và ôn hòa.', advice: 'Nói rõ chính kiến nhưng tránh dùng vũ lực hay lời lẽ quá gay gắt.' },
  '7-6': { number: 44, name: 'Thiên Phong Cấu', hanViet: 'Cấu', rating: 'trung', judgment: 'Cuộc gặp gỡ bất ngờ mang đến biến số mới.', advice: 'Giữ tỉnh táo trước cám dỗ nhất thời và đánh giá kỹ các mối quan hệ mới.' },
  '3-0': { number: 45, name: 'Trạch Địa Tụy', hanViet: 'Tụy', rating: 'cat', judgment: 'Tụ hội nhân tài, cộng đồng gắn kết, thuận lợi gặp gỡ và hợp tác.', advice: 'Quy tụ sức mạnh tập thể và đề phòng những rủi ro bất ngờ.' },
  '0-6': { number: 46, name: 'Địa Phong Thăng', hanViet: 'Thăng', rating: 'dai-cat', judgment: 'Cây vươn cao từ lòng đất — sự nghiệp đi lên vững chắc từng bước.', advice: 'Kiên trì tiến bước, gặp quý nhân nâng đỡ, rất tốt cho học hành và công danh.' },
  '3-2': { number: 47, name: 'Trạch Thủy Khốn', hanViet: 'Khốn', rating: 'hung', judgment: 'Giai đoạn thử thách ý chí, nói nhiều người chưa tin ngay.', advice: 'Giữ vững khí tiết và lạc quan, hành động thực tế thay vì giải thích dài dòng.' },
  '2-6': { number: 48, name: 'Thủy Phong Tỉnh', hanViet: 'Tỉnh', rating: 'cat', judgment: 'Giếng nước ngọt nuôi sống mọi người — giá trị bền vững nằm ở chiều sâu.', advice: 'Không ngừng trau dồi chuyên môn và chia sẻ giá trị thiết thực.' },
  '3-5': { number: 49, name: 'Trạch Hỏa Cách', hanViet: 'Cách', rating: 'cat', judgment: 'Đổi mới đúng thời điểm sẽ tạo ra bước ngoặt lớn.', advice: 'Dũng cảm thay đổi phương pháp lỗi thời khi điều kiện đã chín muồi.' },
  '5-6': { number: 50, name: 'Hỏa Phong Đỉnh', hanViet: 'Đỉnh', rating: 'dai-cat', judgment: 'Vững chãi, đổi mới thành công, nuôi dưỡng nhân tài và phúc lộc.', advice: 'Trân trọng người hiền tài, giữ sự điềm đạm để thành tựu bền vững.' },
  '1-1': { number: 51, name: 'Thuần Chấn', hanViet: 'Chấn Vi Lôi', rating: 'trung', judgment: 'Có biến động bất ngờ gây giật mình lúc đầu nhưng sau lại cười vui.', advice: 'Giữ bình tĩnh trước tin bất ngờ, xem đây là cú hích để tỉnh thức và tiến lên.' },
  '4-4': { number: 52, name: 'Thuần Cấn', hanViet: 'Cấn Vi Sơn', rating: 'trung', judgment: 'Biết dừng đúng lúc, giữ tâm tĩnh lặng vững vàng như núi.', advice: 'Không nên hấp tấp; tĩnh tâm suy xét và tập trung vào hiện tại.' },
  '6-4': { number: 53, name: 'Phong Sơn Tiệm', hanViet: 'Tiệm', rating: 'dai-cat', judgment: 'Tiến bộ từ từ nhưng chắc chắn, rất tốt cho hôn nhân và sự nghiệp dài hạn.', advice: 'Đi từng bước đúng trình tự, không đốt cháy giai đoạn.' },
  '1-3': { number: 54, name: 'Lôi Trạch Quy Muội', hanViet: 'Quy Muội', rating: 'hung', judgment: 'Hành động vội vàng theo cảm xúc dễ gặp chuyện không như ý.', advice: 'Cẩn trọng trong cam kết tình cảm và tài chính, nhìn xa hơn cái lợi trước mắt.' },
  '1-5': { number: 55, name: 'Lôi Hỏa Phong', hanViet: 'Phong', rating: 'dai-cat', judgment: 'Thịnh vượng rực rỡ, công danh tài lộc đạt độ viên mãn.', advice: 'Tận dụng lúc rực rỡ nhất để tạo giá trị lớn và chuẩn bị cho chu kỳ tiếp theo.' },
  '5-4': { number: 56, name: 'Hỏa Sơn Lữ', hanViet: 'Lữ', rating: 'trung', judgment: 'Trạng thái đi xa, thay đổi môi trường hoặc công tác.', advice: 'Khiêm tốn, giữ gìn cẩn thận giấy tờ tài sản khi đi xa.' },
  '6-6': { number: 57, name: 'Thuần Tốn', hanViet: 'Tốn Vi Phong', rating: 'cat', judgment: 'Mềm dẻo thấm sâu như gió, thuận lợi việc nhỏ và thuyết phục nhẹ nhàng.', advice: 'Kiên nhẫn, uyển chuyển nhưng có mục tiêu rõ ràng sẽ đạt ý nguyện.' },
  '3-3': { number: 58, name: 'Thuần Đoài', hanViet: 'Đoài Vi Trạch', rating: 'dai-cat', judgment: 'Niềm vui hòa nhã, giao tiếp thuận lợi, bạn bè quý mến.', advice: 'Lan tỏa sự chân thành, vui vẻ nhưng tránh lời nói phù phiếm.' },
  '6-2': { number: 59, name: 'Phong Thủy Hoán', hanViet: 'Hoán', rating: 'cat', judgment: 'Gió thổi tan băng — hóa giải bế tắc, kết nối lại sự chia rẽ.', advice: 'Mở lòng vị tha, vượt qua cái tôi để quy tụ lòng người.' },
  '2-3': { number: 60, name: 'Thủy Trạch Tiết', hanViet: 'Tiết', rating: 'cat', judgment: 'Tiết độ, có chừng mực thì an vui và bền lâu.', advice: 'Đặt giới hạn hợp lý trong chi tiêu và công việc, tránh quá khắt khe.' },
  '6-3': { number: 61, name: 'Phong Trạch Trung Phu', hanViet: 'Trung Phu', rating: 'dai-cat', judgment: 'Chí thành cảm động lòng người, làm việc gì cũng dễ được tin cậy.', advice: 'Giữ trọn chữ tín và sự chân thật từ trong tâm.' },
  '1-4': { number: 62, name: 'Lôi Sơn Tiểu Quá', hanViet: 'Tiểu Quá', rating: 'trung', judgment: 'Hợp làm việc nhỏ cẩn trọng, chưa nên làm việc quá tầm.', advice: 'Khiêm nhường, tiết kiệm và chú ý từng chi tiết nhỏ.' },
  '2-5': { number: 63, name: 'Thủy Hỏa Ký Tế', hanViet: 'Ký Tế', rating: 'cat', judgment: 'Việc đã hoàn thành tốt đẹp, mọi thứ vào đúng vị trí.', advice: 'Đừng ngủ quên trên chiến thắng — phòng ngừa sơ suất để giữ vững thành quả.' },
  '5-2': { number: 64, name: 'Hỏa Thủy Vị Tế', hanViet: 'Vị Tế', rating: 'trung', judgment: 'Chưa hoàn tất bước cuối, vẫn còn nhiều tiềm năng mở ra phía trước.', advice: 'Cẩn trọng ở giai đoạn nước rút để đưa kế hoạch về đích trọn vẹn.' },
};

function randomBit(): number {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] & 1;
  }
  return Math.random() < 0.5 ? 0 : 1;
}

/**
 * Gieo 3 đồng xu (Ngửa = 3, Sấp = 2) -> tổng 6, 7, 8, hoặc 9.
 */
function tossThreeCoins(): CoinLineValue {
  const sum = (randomBit() ? 3 : 2) + (randomBit() ? 3 : 2) + (randomBit() ? 3 : 2);
  return sum as CoinLineValue;
}

function trigramBits(l1: number, l2: number, l3: number): number {
  return (l1 ? 1 : 0) | ((l2 ? 1 : 0) << 1) | ((l3 ? 1 : 0) << 2);
}

function buildHexagramAspects(
  primary: IChingHexagram,
  changed: IChingHexagram | null,
): IChingCastResult['aspects'] {
  const trend = changed ? ` Sau có xu hướng chuyển sang ${changed.name}.` : '';
  if (primary.rating === 'dai-cat') {
    return {
      career: `Công danh thuận lợi, có quý nhân nâng đỡ, dễ đạt bước tiến rõ rệt.${trend}`,
      wealth: 'Tài lộc vượng, giao dịch ký kết hanh thông nhưng vẫn nên giữ đức khiêm nhường.',
      love: 'Tình cảm hòa hợp, chân thành, gia đạo êm ấm và có tin vui.',
      travel: 'Xuất hành thuận buồm xuôi gió, gặp người tốt giúp đỡ.',
    };
  }
  if (primary.rating === 'cat') {
    return {
      career: `Công việc tiến triển ổn định, kiên trì đúng lộ trình sẽ gặt hái kết quả tốt.${trend}`,
      wealth: 'Tài chính khởi sắc từ công sức thực tế; tránh đầu tư theo đám đông.',
      love: 'Quan hệ êm đẹp, giao tiếp cởi mở giúp tăng sự tin cậy.',
      travel: 'Đi lại bình an, nên chọn giờ Hoàng Đạo và chuẩn bị chu đáo.',
    };
  }
  if (primary.rating === 'trung') {
    return {
      career: `Giai đoạn tích lũy và điều chỉnh chiến lược; không nên nóng vội đốt cháy giai đoạn.${trend}`,
      wealth: 'Tiền bạc ở mức cân bằng, ưu tiên bảo toàn vốn và kiểm soát chi tiêu.',
      love: 'Cần lắng nghe nhiều hơn để tránh hiểu lầm nhỏ tích tụ.',
      travel: 'Đi xa bình thường nhưng cần kiểm tra kỹ lịch trình, giấy tờ.',
    };
  }
  return {
    career: `Trước mắt có thử thách cần bình tĩnh hóa giải; ưu tiên củng cố nội lực hơn là mở rộng ồ ạt.${trend}`,
    wealth: 'Cẩn trọng rủi ro tài chính, tránh cho vay mượn hoặc đầu tư mạo hiểm.',
    love: 'Giữ sự ôn hòa, tránh tranh cãi lúc nóng giận để bảo vệ hòa khí.',
    travel: 'Nếu không cấp thiết nên lùi lịch hoặc chọn ngày xuất hành Lý Thuần Phong tốt.',
  };
}

/**
 * Tra Quẻ Kinh Dịch từ 6 hào (từ dưới lên trên: index 0..5).
 */
export function resolveIChingFromLines(
  lines: [CoinLineValue, CoinLineValue, CoinLineValue, CoinLineValue, CoinLineValue, CoinLineValue],
): IChingCastResult {
  const primaryBits = lines.map((v) => (v === 7 || v === 9 ? 1 : 0));
  const lower = trigramBits(primaryBits[0], primaryBits[1], primaryBits[2]);
  const upper = trigramBits(primaryBits[3], primaryBits[4], primaryBits[5]);
  const primary = HEXAGRAMS[`${upper}-${lower}`];

  // Quẻ Hỗ (Hỗ Quái): Hào 2-3-4 (index 1,2,3) làm Hạ Quái, Hào 3-4-5 (index 2,3,4) làm Thượng Quái
  const nucLower = trigramBits(primaryBits[1], primaryBits[2], primaryBits[3]);
  const nucUpper = trigramBits(primaryBits[2], primaryBits[3], primaryBits[4]);
  const nuclear = HEXAGRAMS[`${nucUpper}-${nucLower}`];

  const movingLineIndices: number[] = [];
  const changedBits = lines.map((v, idx) => {
    if (v === 6) {
      movingLineIndices.push(idx + 1);
      return 1; // Lão Âm biến Dương
    }
    if (v === 9) {
      movingLineIndices.push(idx + 1);
      return 0; // Lão Dương biến Âm
    }
    return v === 7 ? 1 : 0;
  });

  let changed: IChingHexagram | null = null;
  if (movingLineIndices.length > 0) {
    const cLower = trigramBits(changedBits[0], changedBits[1], changedBits[2]);
    const cUpper = trigramBits(changedBits[3], changedBits[4], changedBits[5]);
    changed = HEXAGRAMS[`${cUpper}-${cLower}`];
  }

  return {
    lines,
    primary,
    nuclear,
    changed,
    movingLineIndices,
    upperTrigram: TRIGRAM_NAMES[upper],
    lowerTrigram: TRIGRAM_NAMES[lower],
    aspects: buildHexagramAspects(primary, changed),
  };
}

/**
 * Gieo quẻ Kinh Dịch Lục Hào ngẫu nhiên (6 lần gieo 3 đồng xu).
 */
export function castIChingHexagram(): IChingCastResult {
  const lines: [
    CoinLineValue,
    CoinLineValue,
    CoinLineValue,
    CoinLineValue,
    CoinLineValue,
    CoinLineValue,
  ] = [
    tossThreeCoins(),
    tossThreeCoins(),
    tossThreeCoins(),
    tossThreeCoins(),
    tossThreeCoins(),
    tossThreeCoins(),
  ];
  return resolveIChingFromLines(lines);
}

export function getAllHexagramsCount(): number {
  return Object.keys(HEXAGRAMS).length;
}
