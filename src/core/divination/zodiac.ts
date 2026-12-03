export interface WesternZodiacSign {
  id: string;
  name: string;
  englishName: string;
  symbol: string;
  dateRange: string;
  element: 'Lửa' | 'Đất' | 'Khí' | 'Nước';
  modality: 'Thống lĩnh (Cardinal)' | 'Kiên định (Fixed)' | 'Linh hoạt (Mutable)';
  rulingPlanet: string;
  luckyNumbers: string;
  luckyColors: string;
  traits: string[];
  compatibleSigns: string[];
  summary: string;
  loveDetail: string;
  careerDetail: string;
  watchOut: string;
}

const SIGNS: WesternZodiacSign[] = [
  {
    id: 'aries',
    name: 'Bạch Dương',
    englishName: 'Aries',
    symbol: '♈',
    dateRange: '21/03 – 19/04',
    element: 'Lửa',
    modality: 'Thống lĩnh (Cardinal)',
    rulingPlanet: 'Sao Hỏa',
    luckyNumbers: '1, 8, 17',
    luckyColors: 'Đỏ tươi, Cam',
    traits: ['Nhiệt huyết', 'Can đảm', 'Thẳng thắn', 'Tiên phong'],
    compatibleSigns: ['Sư Tử', 'Nhân Mã', 'Song Tử'],
    summary: 'Năng động, thích chinh phục thử thách mới và luôn truyền lửa tích cực cho người xung quanh.',
    loveDetail: 'Yêu nồng nhiệt, chủ động bày tỏ và thích sự chân thành rõ ràng; ghét sự mập mờ.',
    careerDetail: 'Tỏa sáng ở vai trò tiên phong, khởi nghiệp, kinh doanh, thể thao hoặc quản lý dự án.',
    watchOut: 'Dễ nóng vội, thiếu kiên nhẫn với các công việc lặp đi lặp lại kéo dài.',
  },
  {
    id: 'taurus',
    name: 'Kim Ngưu',
    englishName: 'Taurus',
    symbol: '♉',
    dateRange: '20/04 – 20/05',
    element: 'Đất',
    modality: 'Kiên định (Fixed)',
    rulingPlanet: 'Sao Kim',
    luckyNumbers: '2, 6, 15',
    luckyColors: 'Xanh lá, Hồng phấn, Nâu đất',
    traits: ['Bền bỉ', 'Chung thủy', 'Thực tế', 'Tinh tế'],
    compatibleSigns: ['Xử Nữ', 'Ma Kết', 'Cự Giải'],
    summary: 'Vững vàng, đáng tin cậy, yêu cái đẹp và giỏi xây dựng cuộc sống ổn định, sung túc.',
    loveDetail: 'Chậm mà chắc, cực kỳ chung thủy, thể hiện tình cảm qua hành động chăm sóc thiết thực.',
    careerDetail: 'Rất mạnh về tài chính, bất động sản, ẩm thực, thẩm mỹ, quản trị nguồn lực.',
    watchOut: 'Đôi khi quá cố chấp với thói quen cũ và ngại thay đổi đột ngột.',
  },
  {
    id: 'gemini',
    name: 'Song Tử',
    englishName: 'Gemini',
    symbol: '♊',
    dateRange: '21/05 – 20/06',
    element: 'Khí',
    modality: 'Linh hoạt (Mutable)',
    rulingPlanet: 'Sao Thủy',
    luckyNumbers: '5, 7, 14',
    luckyColors: 'Vàng nhạt, Xanh trời',
    traits: ['Thông minh', 'Linh hoạt', 'Hoạt ngôn', 'Tò mò'],
    compatibleSigns: ['Thiên Bình', 'Bảo Bình', 'Bạch Dương'],
    summary: 'Tư duy nhanh nhạy, giao tiếp cuốn hút và luôn sẵn sàng học hỏi những điều mới mẻ.',
    loveDetail: 'Bị thu hút bởi trí tuệ và những cuộc trò chuyện thú vị; cần không gian tự do vừa đủ.',
    careerDetail: 'Xuất sắc trong truyền thông, báo chí, marketing, công nghệ, ngoại giao và giảng dạy.',
    watchOut: 'Dễ phân tâm vì ôm quá nhiều ý tưởng cùng lúc, cần rèn độ bền hoàn tất.',
  },
  {
    id: 'cancer',
    name: 'Cự Giải',
    englishName: 'Cancer',
    symbol: '♋',
    dateRange: '21/06 – 22/07',
    element: 'Nước',
    modality: 'Thống lĩnh (Cardinal)',
    rulingPlanet: 'Mặt Trăng',
    luckyNumbers: '2, 7, 11',
    luckyColors: 'Trắng bạc, Xanh biển nhạt',
    traits: ['Ấm áp', 'Trực giác mạnh', 'Gia đình', 'Chân thành'],
    compatibleSigns: ['Bọ Cạp', 'Song Ngư', 'Kim Ngưu'],
    summary: 'Giàu tình cảm, luôn bảo vệ người thân yêu và sở hữu trực giác cực kỳ nhạy bén.',
    loveDetail: 'Sâu nặng, chu đáo, đặt gia đình lên hàng đầu; cần cảm giác an toàn và được trân trọng.',
    careerDetail: 'Phù hợp y tế, giáo dục, nhân sự, bất động sản, quản trị tài sản và dịch vụ.',
    watchOut: 'Dễ giữ nỗi buồn trong lòng và nhạy cảm quá mức với lời nói vô tình.',
  },
  {
    id: 'leo',
    name: 'Sư Tử',
    englishName: 'Leo',
    symbol: '♌',
    dateRange: '23/07 – 22/08',
    element: 'Lửa',
    modality: 'Kiên định (Fixed)',
    rulingPlanet: 'Mặt Trời',
    luckyNumbers: '1, 4, 19',
    luckyColors: 'Vàng kim, Cam rực',
    traits: ['Tự tin', 'Hào phóng', 'Lãnh đạo', 'Nhiệt thành'],
    compatibleSigns: ['Bạch Dương', 'Nhân Mã', 'Thiên Bình'],
    summary: 'Bản lĩnh, rực rỡ và giàu lòng hào hiệp — dễ trở thành tâm điểm truyền cảm hứng.',
    loveDetail: 'Lãng mạn, rộng lượng, hết lòng che chở người thương và trân trọng sự tôn trọng lẫn nhau.',
    careerDetail: 'Hợp lãnh đạo, quản trị thương hiệu, nghệ thuật, tổ chức sự kiện và kinh doanh.',
    watchOut: 'Cái tôi cao, đôi khi khó chấp nhận góp ý thẳng thừng trước đám đông.',
  },
  {
    id: 'virgo',
    name: 'Xử Nữ',
    englishName: 'Virgo',
    symbol: '♍',
    dateRange: '23/08 – 22/09',
    element: 'Đất',
    modality: 'Linh hoạt (Mutable)',
    rulingPlanet: 'Sao Thủy',
    luckyNumbers: '5, 14, 23',
    luckyColors: 'Xanh rêu, Kem, Nâu nhạt',
    traits: ['Tỉ mỉ', 'Phân tích sắc bén', 'Tận tâm', 'Thực tế'],
    compatibleSigns: ['Kim Ngưu', 'Ma Kết', 'Cự Giải'],
    summary: 'Cẩn trọng, logic và luôn hướng đến sự hoàn hảo trong công việc lẫn cuộc sống.',
    loveDetail: 'Yêu chân thành, tinh tế qua từng chi tiết nhỏ; không ưa phô trương nhưng rất bền bỉ.',
    careerDetail: 'Rất giỏi kiểm toán, y dược, kỹ thuật, phân tích dữ liệu, biên tập và tối ưu quy trình.',
    watchOut: 'Hay tự tạo áp lực bởi tính cầu toàn và lo lắng quá nhiều cho chi tiết nhỏ.',
  },
  {
    id: 'libra',
    name: 'Thiên Bình',
    englishName: 'Libra',
    symbol: '♎',
    dateRange: '23/09 – 22/10',
    element: 'Khí',
    modality: 'Thống lĩnh (Cardinal)',
    rulingPlanet: 'Sao Kim',
    luckyNumbers: '6, 15, 24',
    luckyColors: 'Xanh pastel, Hồng nhạt, Trắng',
    traits: ['Công bằng', 'Duyên dáng', 'Ngoại giao', 'Hài hòa'],
    compatibleSigns: ['Song Tử', 'Bảo Bình', 'Sư Tử'],
    summary: 'Khéo léo, yêu hòa bình và có gu thẩm mỹ tinh tế, giỏi cân bằng các mối quan hệ.',
    loveDetail: 'Lãng mạn, lịch thiệp, luôn tìm kiếm sự đồng điệu và đối thoại văn minh trong tình yêu.',
    careerDetail: 'Phù hợp luật, đối ngoại, thiết kế, nghệ thuật, nhân sự và tư vấn khách hàng.',
    watchOut: 'Hay phân vân khi đứng trước nhiều lựa chọn và dễ chiều lòng người khác quá mức.',
  },
  {
    id: 'scorpio',
    name: 'Bọ Cạp',
    englishName: 'Scorpio',
    symbol: '♏',
    dateRange: '23/10 – 21/11',
    element: 'Nước',
    modality: 'Kiên định (Fixed)',
    rulingPlanet: 'Sao Diêm Vương',
    luckyNumbers: '8, 11, 18',
    luckyColors: 'Đỏ đô, Đen, Tím đậm',
    traits: ['Sâu sắc', 'Quyết liệt', 'Bí ẩn', 'Trung thành'],
    compatibleSigns: ['Cự Giải', 'Song Ngư', 'Ma Kết'],
    summary: 'Ý chí kiên cường, nhìn thấu bản chất vấn đề và hết lòng với mục tiêu lẫn người mình tin.',
    loveDetail: 'Yêu mãnh liệt, tuyệt đối trung thành nhưng rất đề cao sự minh bạch và tin tưởng.',
    careerDetail: 'Xuất sắc về tài chính đầu tư, nghiên cứu, tâm lý học, bảo mật, chiến lược và y khoa.',
    watchOut: 'Dễ giữ nghi ngờ trong lòng; học cách tin tưởng và buông bỏ giúp tâm nhẹ nhàng hơn.',
  },
  {
    id: 'sagittarius',
    name: 'Nhân Mã',
    englishName: 'Sagittarius',
    symbol: '♐',
    dateRange: '22/11 – 21/12',
    element: 'Lửa',
    modality: 'Linh hoạt (Mutable)',
    rulingPlanet: 'Sao Mộc',
    luckyNumbers: '3, 9, 21',
    luckyColors: 'Tím, Xanh lam đậm',
    traits: ['Lạc quan', 'Tự do', 'Triết lý', 'Phóng khoáng'],
    compatibleSigns: ['Bạch Dương', 'Sư Tử', 'Bảo Bình'],
    summary: 'Yêu sự tự do, khám phá chân trời mới và luôn giữ tinh thần lạc quan rộng mở.',
    loveDetail: 'Chân thành, vui vẻ, thích người bạn đời vừa là tri kỷ vừa cùng nhau trải nghiệm thế giới.',
    careerDetail: 'Hợp giáo dục, xuất nhập khẩu, du lịch, truyền thông quốc tế, nghiên cứu và khởi nghiệp.',
    watchOut: 'Đôi khi quá thẳng thắn và ngại ràng buộc bởi các quy trình quá chặt chẽ.',
  },
  {
    id: 'capricorn',
    name: 'Ma Kết',
    englishName: 'Capricorn',
    symbol: '♑',
    dateRange: '22/12 – 19/01',
    element: 'Đất',
    modality: 'Thống lĩnh (Cardinal)',
    rulingPlanet: 'Sao Thổ',
    luckyNumbers: '4, 8, 13',
    luckyColors: 'Nâu trầm, Xám than, Xanh đậm',
    traits: ['Kỷ luật', 'Tham vọng', 'Bản lĩnh', 'Kiên trì'],
    compatibleSigns: ['Kim Ngưu', 'Xử Nữ', 'Bọ Cạp'],
    summary: 'Chín chắn, có trách nhiệm và khả năng chinh phục những đỉnh cao sự nghiệp dài hạn.',
    loveDetail: 'Nghiêm túc, bền vững, xem trọng lời hứa và trách nhiệm xây dựng tương lai lâu dài.',
    careerDetail: 'Rất mạnh về quản trị cấp cao, tài chính, kiến trúc, kỹ thuật, luật và xây dựng hệ thống.',
    watchOut: 'Dễ bị cuốn vào công việc mà quên dành thời gian thư giãn và chia sẻ cảm xúc.',
  },
  {
    id: 'aquarius',
    name: 'Bảo Bình',
    englishName: 'Aquarius',
    symbol: '♒',
    dateRange: '20/01 – 18/02',
    element: 'Khí',
    modality: 'Kiên định (Fixed)',
    rulingPlanet: 'Sao Thiên Vương',
    luckyNumbers: '4, 7, 22',
    luckyColors: 'Xanh ngọc, Bạc, Xanh điện',
    traits: ['Độc đáo', 'Sáng tạo', 'Nhân đạo', 'Tư duy mở'],
    compatibleSigns: ['Song Tử', 'Thiên Bình', 'Nhân Mã'],
    summary: 'Tư duy đi trước thời đại, yêu tự do trí tuệ và luôn hướng tới giá trị cộng đồng.',
    loveDetail: 'Đề cao tình bạn nền tảng trong tình yêu, trân trọng sự độc lập và tư duy cởi mở.',
    careerDetail: 'Tỏa sáng trong công nghệ, khoa học, đổi mới sáng tạo, thiết kế và hoạt động xã hội.',
    watchOut: 'Đôi khi quá lý trí nên tạo cảm giác hơi xa cách về mặt cảm xúc.',
  },
  {
    id: 'pisces',
    name: 'Song Ngư',
    englishName: 'Pisces',
    symbol: '♓',
    dateRange: '19/02 – 20/03',
    element: 'Nước',
    modality: 'Linh hoạt (Mutable)',
    rulingPlanet: 'Sao Hải Vương',
    luckyNumbers: '3, 7, 12',
    luckyColors: 'Tím oải hương, Xanh biển',
    traits: ['Mộng mơ', 'Nhân hậu', 'Nghệ thuật', 'Thấu cảm'],
    compatibleSigns: ['Cự Giải', 'Bọ Cạp', 'Kim Ngưu'],
    summary: 'Tâm hồn giàu chất nghệ sĩ, bao dung và sở hữu khả năng cảm thụ sâu sắc.',
    loveDetail: 'Lãng mạn, vị tha, luôn sẵn sàng thấu hiểu và đồng hành cùng cảm xúc của đối phương.',
    careerDetail: 'Phù hợp nghệ thuật, âm nhạc, thiết kế, tâm lý, chăm sóc sức khỏe và sáng tạo nội dung.',
    watchOut: 'Dễ cả tin hoặc bị cảm xúc chi phối; nên rèn tính thực tế khi quyết định tài chính.',
  },
];

export function getWesternZodiac(day: number, month: number): WesternZodiacSign {
  const md = month * 100 + day;
  if (md >= 321 && md <= 419) return SIGNS[0];
  if (md >= 420 && md <= 520) return SIGNS[1];
  if (md >= 521 && md <= 620) return SIGNS[2];
  if (md >= 621 && md <= 722) return SIGNS[3];
  if (md >= 723 && md <= 822) return SIGNS[4];
  if (md >= 823 && md <= 922) return SIGNS[5];
  if (md >= 923 && md <= 1022) return SIGNS[6];
  if (md >= 1023 && md <= 1121) return SIGNS[7];
  if (md >= 1122 && md <= 1221) return SIGNS[8];
  if (md >= 1222 || md <= 119) return SIGNS[9];
  if (md >= 120 && md <= 218) return SIGNS[10];
  return SIGNS[11];
}

export interface DailyZodiacForecast {
  loveScore: number; // 60..98
  careerScore: number;
  wealthScore: number;
  healthScore: number;
  dailyMessage: string;
}

const DAILY_MESSAGES: readonly string[] = [
  'Năng lượng hôm nay rất sáng — thích hợp để chủ động kết nối, trình bày ý tưởng mới và hoàn tất việc quan trọng.',
  'Hãy giữ nhịp độ điềm tĩnh, tập trung vào từng việc nhỏ chắc chắn thay vì ôm đồm quá nhiều mục tiêu cùng lúc.',
  'Một cuộc trò chuyện chân thành hôm nay sẽ mở ra góc nhìn mới và giúp bạn tháo gỡ điều đang băn khoăn.',
  'Vận tài lộc và công việc có tín hiệu khởi sắc; chú ý kiểm tra kỹ chi tiết giấy tờ trước khi chốt thỏa thuận.',
  'Dành thêm thời gian chăm sóc bản thân và người thân yêu sẽ giúp bạn nạp lại năng lượng tích cực rất nhanh.',
  'Trực giác hôm nay nhạy bén bất ngờ — hãy lắng nghe cảm nhận bên trong khi đứng trước lựa chọn quan trọng.',
  'Ngày thuận lợi để học kỹ năng mới, sắp xếp lại kế hoạch tuần và chuẩn bị cho bước tiến dài hạn.',
  'Giữ tâm thế cởi mở và linh hoạt trước thay đổi nhỏ trong lịch trình, bạn sẽ gặp được niềm vui bất ngờ cuối ngày.',
];

/**
 * Dự báo 12 Cung Hoàng Đạo hàng ngày (ổn định theo ngày & cung, đổi mới mỗi ngày).
 */
export function getDailyZodiacForecast(
  signId: string,
  day: number,
  month: number,
  year: number,
): DailyZodiacForecast {
  const signIdx = Math.max(0, SIGNS.findIndex((s) => s.id === signId));
  const seed = year * 372 + month * 31 + day + signIdx * 17;
  const score = (offset: number) => 65 + ((seed * (offset + 3) + offset * 13) % 33);

  return {
    loveScore: score(1),
    careerScore: score(2),
    wealthScore: score(3),
    healthScore: score(4),
    dailyMessage: DAILY_MESSAGES[seed % DAILY_MESSAGES.length],
  };
}
