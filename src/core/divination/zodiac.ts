export interface WesternZodiacSign {
  id: string;
  name: string;
  englishName: string;
  symbol: string;
  dateRange: string;
  element: 'Lửa' | 'Đất' | 'Khí' | 'Nước';
  rulingPlanet: string;
  traits: string[];
  compatibleSigns: string[];
  summary: string;
}

const SIGNS: WesternZodiacSign[] = [
  {
    id: 'aries',
    name: 'Bạch Dương',
    englishName: 'Aries',
    symbol: '♈',
    dateRange: '21/03 – 19/04',
    element: 'Lửa',
    rulingPlanet: 'Sao Hỏa',
    traits: ['Nhiệt huyết', 'Can đảm', 'Thẳng thắn', 'Tiên phong'],
    compatibleSigns: ['Sư Tử', 'Nhân Mã', 'Song Tử'],
    summary: 'Năng động, thích chinh phục thử thách mới và luôn truyền lửa tích cực cho người xung quanh.',
  },
  {
    id: 'taurus',
    name: 'Kim Ngưu',
    englishName: 'Taurus',
    symbol: '♉',
    dateRange: '20/04 – 20/05',
    element: 'Đất',
    rulingPlanet: 'Sao Kim',
    traits: ['Bền bỉ', 'Chung thủy', 'Thực tế', 'Tinh tế'],
    compatibleSigns: ['Xử Nữ', 'Ma Kết', 'Cự Giải'],
    summary: 'Vững vàng, đáng tin cậy, yêu cái đẹp và giỏi xây dựng cuộc sống ổn định, sung túc.',
  },
  {
    id: 'gemini',
    name: 'Song Tử',
    englishName: 'Gemini',
    symbol: '♊',
    dateRange: '21/05 – 20/06',
    element: 'Khí',
    rulingPlanet: 'Sao Thủy',
    traits: ['Thông minh', 'Linh hoạt', 'Hoạt ngôn', 'Tò mò'],
    compatibleSigns: ['Thiên Bình', 'Bảo Bình', 'Bạch Dương'],
    summary: 'Tư duy nhanh nhạy, giao tiếp cuốn hút và luôn sẵn sàng học hỏi những điều mới mẻ.',
  },
  {
    id: 'cancer',
    name: 'Cự Giải',
    englishName: 'Cancer',
    symbol: '♋',
    dateRange: '21/06 – 22/07',
    element: 'Nước',
    rulingPlanet: 'Mặt Trăng',
    traits: ['Ấm áp', 'Trực giác mạnh', 'Gia đình', 'Chân thành'],
    compatibleSigns: ['Bọ Cạp', 'Song Ngư', 'Kim Ngưu'],
    summary: 'Giàu tình cảm, luôn bảo vệ người thân yêu và sở hữu trực giác cực kỳ nhạy bén.',
  },
  {
    id: 'leo',
    name: 'Sư Tử',
    englishName: 'Leo',
    symbol: '♌',
    dateRange: '23/07 – 22/08',
    element: 'Lửa',
    rulingPlanet: 'Mặt Trời',
    traits: ['Tự tin', 'Hào phóng', 'Lãnh đạo', 'Nhiệt thành'],
    compatibleSigns: ['Bạch Dương', 'Nhân Mã', 'Thiên Bình'],
    summary: 'Bản lĩnh, rực rỡ và giàu lòng hào hiệp — dễ trở thành tâm điểm truyền cảm hứng.',
  },
  {
    id: 'virgo',
    name: 'Xử Nữ',
    englishName: 'Virgo',
    symbol: '♍',
    dateRange: '23/08 – 22/09',
    element: 'Đất',
    rulingPlanet: 'Sao Thủy',
    traits: ['Tỉ mỉ', 'Phân tích sắc bén', 'Tận tâm', 'Thực tế'],
    compatibleSigns: ['Kim Ngưu', 'Ma Kết', 'Cự Giải'],
    summary: 'Cẩn trọng, logic và luôn hướng đến sự hoàn hảo trong công việc lẫn cuộc sống.',
  },
  {
    id: 'libra',
    name: 'Thiên Bình',
    englishName: 'Libra',
    symbol: '♎',
    dateRange: '23/09 – 22/10',
    element: 'Khí',
    rulingPlanet: 'Sao Kim',
    traits: ['Công bằng', 'Duyên dáng', 'Ngoại giao', 'Hài hòa'],
    compatibleSigns: ['Song Tử', 'Bảo Bình', 'Sư Tử'],
    summary: 'Khéo léo, yêu hòa bình và có gu thẩm mỹ tinh tế, giỏi cân bằng các mối quan hệ.',
  },
  {
    id: 'scorpio',
    name: 'Bọ Cạp',
    englishName: 'Scorpio',
    symbol: '♏',
    dateRange: '23/10 – 21/11',
    element: 'Nước',
    rulingPlanet: 'Sao Diêm Vương',
    traits: ['Sâu sắc', 'Quyết liệt', 'Bí ẩn', 'Trung thành'],
    compatibleSigns: ['Cự Giải', 'Song Ngư', 'Ma Kết'],
    summary: 'Ý chí kiên cường, nhìn thấu bản chất vấn đề và hết lòng với mục tiêu lẫn người mình tin.',
  },
  {
    id: 'sagittarius',
    name: 'Nhân Mã',
    englishName: 'Sagittarius',
    symbol: '♐',
    dateRange: '22/11 – 21/12',
    element: 'Lửa',
    rulingPlanet: 'Sao Mộc',
    traits: ['Lạc quan', 'Tự do', 'Triết lý', 'Phóng khoáng'],
    compatibleSigns: ['Bạch Dương', 'Sư Tử', 'Bảo Bình'],
    summary: 'Yêu sự tự do, khám phá chân trời mới và luôn giữ tinh thần lạc quan rộng mở.',
  },
  {
    id: 'capricorn',
    name: 'Ma Kết',
    englishName: 'Capricorn',
    symbol: '♑',
    dateRange: '22/12 – 19/01',
    element: 'Đất',
    rulingPlanet: 'Sao Thổ',
    traits: ['Kỷ luật', 'Tham vọng', 'Bản lĩnh', 'Kiên trì'],
    compatibleSigns: ['Kim Ngưu', 'Xử Nữ', 'Bọ Cạp'],
    summary: 'Chín chắn, có trách nhiệm và khả năng chinh phục những đỉnh cao sự nghiệp dài hạn.',
  },
  {
    id: 'aquarius',
    name: 'Bảo Bình',
    englishName: 'Aquarius',
    symbol: '♒',
    dateRange: '20/01 – 18/02',
    element: 'Khí',
    rulingPlanet: 'Sao Thiên Vương',
    traits: ['Độc đáo', 'Sáng tạo', 'Nhân đạo', 'Tư duy mở'],
    compatibleSigns: ['Song Tử', 'Thiên Bình', 'Nhân Mã'],
    summary: 'Tư duy đi trước thời đại, yêu tự do trí tuệ và luôn hướng tới giá trị cộng đồng.',
  },
  {
    id: 'pisces',
    name: 'Song Ngư',
    englishName: 'Pisces',
    symbol: '♓',
    dateRange: '19/02 – 20/03',
    element: 'Nước',
    rulingPlanet: 'Sao Hải Vương',
    traits: ['Mộng mơ', 'Nhân hậu', 'Nghệ thuật', 'Thấu cảm'],
    compatibleSigns: ['Cự Giải', 'Bọ Cạp', 'Kim Ngưu'],
    summary: 'Tâm hồn giàu chất nghệ sĩ, bao dung và sở hữu khả năng cảm thụ sâu sắc.',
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
