import { getYearCanChi } from './astrology';
import { CHI, NAP_AM_30, ZODIAC_ANIMALS } from './constants';
import type { CanChiPair } from './types';

export type Gender = 'male' | 'female';
export type NguHanh = 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ';

export interface BatTrachInfo {
  kuaNumber: number;
  cung: string;
  element: NguHanh;
  group: 'Đông Tứ Mệnh' | 'Tây Tứ Mệnh';
  goodDirections: {
    sinhKhi: string;
    thienY: string;
    dienNien: string;
    phucVi: string;
  };
  badDirections: {
    tuyetMenh: string;
    nguQuy: string;
    lucSat: string;
    hoaHai: string;
  };
}

export interface SaoChieuMenh {
  name: string;
  quality: 'dai-cat' | 'cat' | 'trung' | 'hung';
  summary: string;
  goodMonths: string;
  cautionMonths: string;
}

export interface TamTaiInfo {
  isTamTai: boolean;
  stage?: 'Năm đầu (Khởi)' | 'Năm giữa (Đỉnh)' | 'Năm cuối (Mãn)';
  tamTaiYearsLabel: string;
  note: string;
}

export interface KimLauInfo {
  isKimLau: boolean;
  kind?: string;
  note: string;
}

export interface HoangOcInfo {
  name: string;
  isGood: boolean;
  note: string;
}

export interface ChiRelationInfo {
  kind: 'truc' | 'luc-xung' | 'luc-hai' | 'tam-hop' | 'luc-hop' | 'binh';
  label: string;
  isGood: boolean;
  isBad: boolean;
}

export interface LyThuanPhongInfo {
  name: string;
  isGood: boolean;
  rating: 'rat-tot' | 'tot' | 'xau';
  meaning: string;
  bestDirection?: string;
}

export interface HoroscopeProfile {
  birthYear: number;
  gender: Gender;
  targetYear: number;
  lunarAge: number;
  birthCanChi: CanChiPair;
  targetCanChi: CanChiPair;
  zodiacAnimal: string;
  napAm: string;
  element: NguHanh;
  batTrach: BatTrachInfo;
  saoChieuMenh: SaoChieuMenh;
  tamTai: TamTaiInfo;
  kimLau: KimLauInfo;
  hoangOc: HoangOcInfo;
  yearRelation: ChiRelationInfo;
  compatibleAges: string[];
  conflictingAges: string[];
  overallSummary: string;
}

const BAT_TRACH_TABLE: Record<number, BatTrachInfo> = {
  1: {
    kuaNumber: 1,
    cung: 'Khảm',
    element: 'Thủy',
    group: 'Đông Tứ Mệnh',
    goodDirections: {
      sinhKhi: 'Đông Nam',
      thienY: 'Chính Đông',
      dienNien: 'Chính Nam',
      phucVi: 'Chính Bắc',
    },
    badDirections: {
      tuyetMenh: 'Tây Nam',
      nguQuy: 'Đông Bắc',
      lucSat: 'Tây Bắc',
      hoaHai: 'Chính Tây',
    },
  },
  2: {
    kuaNumber: 2,
    cung: 'Khôn',
    element: 'Thổ',
    group: 'Tây Tứ Mệnh',
    goodDirections: {
      sinhKhi: 'Đông Bắc',
      thienY: 'Chính Tây',
      dienNien: 'Tây Bắc',
      phucVi: 'Tây Nam',
    },
    badDirections: {
      tuyetMenh: 'Chính Bắc',
      nguQuy: 'Đông Nam',
      lucSat: 'Chính Nam',
      hoaHai: 'Chính Đông',
    },
  },
  3: {
    kuaNumber: 3,
    cung: 'Chấn',
    element: 'Mộc',
    group: 'Đông Tứ Mệnh',
    goodDirections: {
      sinhKhi: 'Chính Nam',
      thienY: 'Chính Bắc',
      dienNien: 'Đông Nam',
      phucVi: 'Chính Đông',
    },
    badDirections: {
      tuyetMenh: 'Chính Tây',
      nguQuy: 'Tây Bắc',
      lucSat: 'Đông Bắc',
      hoaHai: 'Tây Nam',
    },
  },
  4: {
    kuaNumber: 4,
    cung: 'Tốn',
    element: 'Mộc',
    group: 'Đông Tứ Mệnh',
    goodDirections: {
      sinhKhi: 'Chính Bắc',
      thienY: 'Chính Nam',
      dienNien: 'Chính Đông',
      phucVi: 'Đông Nam',
    },
    badDirections: {
      tuyetMenh: 'Đông Bắc',
      nguQuy: 'Tây Nam',
      lucSat: 'Chính Tây',
      hoaHai: 'Tây Bắc',
    },
  },
  6: {
    kuaNumber: 6,
    cung: 'Càn',
    element: 'Kim',
    group: 'Tây Tứ Mệnh',
    goodDirections: {
      sinhKhi: 'Chính Tây',
      thienY: 'Đông Bắc',
      dienNien: 'Tây Nam',
      phucVi: 'Tây Bắc',
    },
    badDirections: {
      tuyetMenh: 'Chính Nam',
      nguQuy: 'Chính Đông',
      lucSat: 'Chính Bắc',
      hoaHai: 'Đông Nam',
    },
  },
  7: {
    kuaNumber: 7,
    cung: 'Đoài',
    element: 'Kim',
    group: 'Tây Tứ Mệnh',
    goodDirections: {
      sinhKhi: 'Tây Bắc',
      thienY: 'Tây Nam',
      dienNien: 'Đông Bắc',
      phucVi: 'Chính Tây',
    },
    badDirections: {
      tuyetMenh: 'Chính Đông',
      nguQuy: 'Chính Nam',
      lucSat: 'Đông Nam',
      hoaHai: 'Chính Bắc',
    },
  },
  8: {
    kuaNumber: 8,
    cung: 'Cấn',
    element: 'Thổ',
    group: 'Tây Tứ Mệnh',
    goodDirections: {
      sinhKhi: 'Tây Nam',
      thienY: 'Tây Bắc',
      dienNien: 'Chính Tây',
      phucVi: 'Đông Bắc',
    },
    badDirections: {
      tuyetMenh: 'Đông Nam',
      nguQuy: 'Chính Bắc',
      lucSat: 'Chính Đông',
      hoaHai: 'Chính Nam',
    },
  },
  9: {
    kuaNumber: 9,
    cung: 'Ly',
    element: 'Hỏa',
    group: 'Đông Tứ Mệnh',
    goodDirections: {
      sinhKhi: 'Chính Đông',
      thienY: 'Đông Nam',
      dienNien: 'Chính Bắc',
      phucVi: 'Chính Nam',
    },
    badDirections: {
      tuyetMenh: 'Tây Bắc',
      nguQuy: 'Chính Tây',
      lucSat: 'Tây Nam',
      hoaHai: 'Đông Bắc',
    },
  },
};

const SAO_INFO: Record<string, SaoChieuMenh> = {
  'La Hầu': {
    name: 'La Hầu',
    quality: 'hung',
    summary: 'Hung tinh (chủ về khẩu thiệt, thị phi, giấy tờ, sức khỏe mắt/tai). Nên giữ lời ăn tiếng nói và cẩn trọng tài chính.',
    goodMonths: 'Tháng 2, 11 ÂL',
    cautionMonths: 'Tháng 1, 7 ÂL',
  },
  'Thổ Tú': {
    name: 'Thổ Tú',
    quality: 'trung',
    summary: 'Trung tinh (dễ gặp tiểu nhân cản trở nhẹ, hay lo âu tâm lý). Đi xa hoặc hợp tác nên xem xét kỹ.',
    goodMonths: 'Tháng 6, 10 ÂL',
    cautionMonths: 'Tháng 4, 8 ÂL',
  },
  'Thủy Diệu': {
    name: 'Thủy Diệu',
    quality: 'cat',
    summary: 'Cát tinh mang tài lộc và tin vui bất ngờ, hợp làm ăn kinh doanh; tuy nhiên cần tránh tranh cãi và cẩn trọng sông nước.',
    goodMonths: 'Tháng 1, 9 ÂL',
    cautionMonths: 'Tháng 4, 8 ÂL',
  },
  'Thái Bạch': {
    name: 'Thái Bạch',
    quality: 'hung',
    summary: 'Hung tinh chủ về hao tốn tiền bạc, đầu tư dễ gặp rủi ro. Nên quản lý chi tiêu chặt chẽ, tránh bảo lãnh vay mượn.',
    goodMonths: 'Tháng 11, 12 ÂL',
    cautionMonths: 'Tháng 2, 5, 8 ÂL',
  },
  'Thái Dương': {
    name: 'Thái Dương',
    quality: 'dai-cat',
    summary: 'Đại cát tinh — công danh thăng tiến, kinh doanh phát đạt, quý nhân phù trợ, mọi việc hanh thông.',
    goodMonths: 'Tháng 6, 10 ÂL',
    cautionMonths: 'Không có tháng đại kỵ',
  },
  'Vân Hớn': {
    name: 'Vân Hớn',
    quality: 'trung',
    summary: 'Trung tinh (mọi việc ở mức bình ổn, cần kiềm chế nóng nảy để tránh va chạm giấy tờ, pháp lý).',
    goodMonths: 'Tháng 5, 11 ÂL',
    cautionMonths: 'Tháng 2, 8 ÂL',
  },
  'Kế Đô': {
    name: 'Kế Đô',
    quality: 'hung',
    summary: 'Hung tinh chủ về buồn phiền, dễ gặp hiểu lầm hoặc hao tài nhẹ. Nên giữ tâm an, tích phúc hành thiện.',
    goodMonths: 'Tháng 1, 6 ÂL',
    cautionMonths: 'Tháng 3, 9 ÂL',
  },
  'Thái Âm': {
    name: 'Thái Âm',
    quality: 'cat',
    summary: 'Cát tinh vượng về tài lộc, bất động sản và gia đạo hòa thuận; đặc biệt thuận lợi vào mùa thu.',
    goodMonths: 'Tháng 9 ÂL',
    cautionMonths: 'Tháng 11 ÂL (giữ gìn sức khỏe)',
  },
  'Mộc Đức': {
    name: 'Mộc Đức',
    quality: 'cat',
    summary: 'Cát tinh mang đến hôn sự, tin vui gia đạo và cơ hội thăng tiến công việc; chú ý bệnh về mắt.',
    goodMonths: 'Tháng 10, 12 ÂL',
    cautionMonths: 'Tháng 2, 5 ÂL (giữ sức khỏe)',
  },
};

// Cửu Diệu theo tuổi mụ (index = (lunarAge - 1) % 9)
const MALE_SAO_ORDER = [
  'La Hầu',
  'Thổ Tú',
  'Thủy Diệu',
  'Thái Bạch',
  'Thái Dương',
  'Vân Hớn',
  'Kế Đô',
  'Thái Âm',
  'Mộc Đức',
] as const;

const FEMALE_SAO_ORDER = [
  'Kế Đô',
  'Vân Hớn',
  'Mộc Đức',
  'Thái Âm',
  'Thổ Tú',
  'La Hầu',
  'Thái Dương',
  'Thái Bạch',
  'Thủy Diệu',
] as const;

const HOANG_OC_LIST: HoangOcInfo[] = [
  { name: 'Nhất Cát', isGood: true, note: 'Làm nhà an cư lạc nghiệp, mọi việc hanh thông' },
  { name: 'Nhì Nghi', isGood: true, note: 'Nhà cửa hưng vượng, giàu có và thuận hòa' },
  { name: 'Tam Địa Sát', isGood: false, note: 'Phạm Địa Sát — kỵ động thổ, dễ ảnh hưởng sức khỏe gia chủ' },
  { name: 'Tứ Tấn Tài', isGood: true, note: 'Phúc lộc dồi dào, làm nhà hoặc khởi sự đều tốt' },
  { name: 'Ngũ Thọ Tử', isGood: false, note: 'Phạm Thọ Tử — kỵ xây dựng nhà cửa trong năm nay' },
  { name: 'Lục Hoang Ốc', isGood: false, note: 'Phạm Hoang Ốc — dễ gặp trở ngại nếu tự đứng tên làm nhà' },
];

// Lục Hợp Địa Chi: Tý-Sửu, Dần-Hợi, Mão-Tuất, Thìn-Dậu, Tỵ-Thân, Ngọ-Mùi
const LUC_HOP_PAIR: Record<number, number> = {
  0: 1, 1: 0,
  2: 11, 11: 2,
  3: 10, 10: 3,
  4: 9, 9: 4,
  5: 8, 8: 5,
  6: 7, 7: 6,
};

// Lục Hại Địa Chi: Tý-Mùi, Sửu-Ngọ, Dần-Tỵ, Mão-Thìn, Thân-Hợi, Dậu-Tuất
const LUC_HAI_PAIR: Record<number, number> = {
  0: 7, 7: 0,
  1: 6, 6: 1,
  2: 5, 5: 2,
  3: 4, 4: 3,
  8: 11, 11: 8,
  9: 10, 10: 9,
};

// Ngũ Hành Tương Sinh: A sinh B
const NGU_HANH_SINH: Record<NguHanh, NguHanh> = {
  Kim: 'Thủy',
  Thủy: 'Mộc',
  Mộc: 'Hỏa',
  Hỏa: 'Thổ',
  Thổ: 'Kim',
};

// Ngũ Hành Tương Khắc: A khắc B
const NGU_HANH_KHAC: Record<NguHanh, NguHanh> = {
  Kim: 'Mộc',
  Mộc: 'Thổ',
  Thổ: 'Thủy',
  Thủy: 'Hỏa',
  Hỏa: 'Kim',
};

// 6 cung Xuất Hành Lý Thuần Phong: index = (lunarMonth + lunarDay - 2) % 6
const LY_THUAN_PHONG: LyThuanPhongInfo[] = [
  {
    name: 'Đại An',
    isGood: true,
    rating: 'tot',
    meaning: 'Mọi việc tốt lành, cầu tài đi hướng Tây Nam, nhà cửa yên ổn, xuất hành bình an.',
    bestDirection: 'Tây Nam',
  },
  {
    name: 'Lưu Niên',
    isGood: false,
    rating: 'xau',
    meaning: 'Nghiệp khó thành, cầu tài mờ mịt, kiện cáo nên hoãn, phòng chuyện khẩu thiệt.',
  },
  {
    name: 'Tốc Hỷ',
    isGood: true,
    rating: 'rat-tot',
    meaning: 'Tin vui sắp tới, cầu tài đi hướng Nam, đi buổi sáng rất tốt, gặp quý nhân.',
    bestDirection: 'Chính Nam',
  },
  {
    name: 'Xích Khẩu',
    isGood: false,
    rating: 'xau',
    meaning: 'Hay sinh cãi cọ, tranh chấp hoặc trắc trở đường xa; hạn chế xuất hành việc lớn.',
  },
  {
    name: 'Tiểu Cát',
    isGood: true,
    rating: 'rat-tot',
    meaning: 'Rất tốt lành, đi thường gặp may mắn, buôn bán có lời, người đi sắp về, mọi việc hòa hợp.',
    bestDirection: 'Tây Nam / Chính Nam',
  },
  {
    name: 'Không Vong',
    isGood: false,
    rating: 'xau',
    meaning: 'Việc khó thành, cầu tài không lợi, dễ hao tổn công sức; nên tránh xuất hành xa.',
  },
];

/**
 * Ngũ Hành Nạp Âm của năm Âm lịch (theo chu kỳ 60 Hoa Giáp, 1984 = Giáp Tý = index 0).
 */
export function getYearNapAm(lunarYear: number): { name: string; element: NguHanh } {
  const sexagenaryIdx = (((lunarYear - 4) % 60) + 60) % 60;
  return NAP_AM_30[Math.floor(sexagenaryIdx / 2)];
}

/**
 * Cung Phi Bát Trạch theo Năm sinh Âm lịch & Giới tính (đúng cho mọi thế kỷ).
 */
export function getBatTrachKua(birthYear: number, gender: Gender): BatTrachInfo {
  const r = ((birthYear % 9) + 9) % 9 || 9;
  let kua: number;
  if (gender === 'male') {
    kua = (11 - r) % 9 || 9;
    if (kua === 5) kua = 2; // Nam cung 5 quy về Khôn (2)
  } else {
    kua = (r + 4) % 9 || 9;
    if (kua === 5) kua = 8; // Nữ cung 5 quy về Cấn (8)
  }
  return BAT_TRACH_TABLE[kua];
}

/**
 * Sao Chiếu Mệnh (Cửu Diệu) theo Tuổi Mụ & Giới tính.
 */
export function getSaoChieuMenh(lunarAge: number, gender: Gender): SaoChieuMenh {
  const safeAge = Math.max(1, lunarAge);
  const idx = (safeAge - 1) % 9;
  const name = gender === 'male' ? MALE_SAO_ORDER[idx] : FEMALE_SAO_ORDER[idx];
  return SAO_INFO[name];
}

/**
 * Hạn Tam Tai theo nhóm Tam Hợp Địa Chi của năm sinh.
 */
export function getTamTai(birthChiIndex: number, targetChiIndex: number): TamTaiInfo {
  let tamTaiChis: [number, number, number];
  if ([8, 0, 4].includes(birthChiIndex)) {
    // Thân - Tý - Thìn -> Dần, Mão, Thìn
    tamTaiChis = [2, 3, 4];
  } else if ([2, 6, 10].includes(birthChiIndex)) {
    // Dần - Ngọ - Tuất -> Thân, Dậu, Tuất
    tamTaiChis = [8, 9, 10];
  } else if ([5, 9, 1].includes(birthChiIndex)) {
    // Tỵ - Dậu - Sửu -> Hợi, Tý, Sửu
    tamTaiChis = [11, 0, 1];
  } else {
    // Hợi - Mão - Mùi -> Tỵ, Ngọ, Mùi
    tamTaiChis = [5, 6, 7];
  }

  const tamTaiYearsLabel = tamTaiChis.map((c) => CHI[c]).join(', ');
  const pos = tamTaiChis.indexOf(targetChiIndex);
  if (pos === -1) {
    return {
      isTamTai: false,
      tamTaiYearsLabel,
      note: `Không phạm Tam Tai (tuổi này gặp Tam Tai vào các năm ${tamTaiYearsLabel}).`,
    };
  }

  const stages: Array<'Năm đầu (Khởi)' | 'Năm giữa (Đỉnh)' | 'Năm cuối (Mãn)'> = [
    'Năm đầu (Khởi)',
    'Năm giữa (Đỉnh)',
    'Năm cuối (Mãn)',
  ];
  const stageNotes = [
    'Năm đầu Tam Tai: không nên khởi sự việc quá lớn, ưu tiên giữ ổn định.',
    'Năm giữa Tam Tai: nên cẩn trọng cao nhất trong đầu tư, đi lại và sức khỏe.',
    'Năm cuối Tam Tai: vận khí dần hồi phục, tránh bỏ dở kế hoạch đang làm tốt.',
  ];
  return {
    isTamTai: true,
    stage: stages[pos],
    tamTaiYearsLabel,
    note: stageNotes[pos],
  };
}

/**
 * Hạn Kim Lâu theo Tuổi Mụ (dư 1: Thân, 3: Thê, 6: Tử, 8: Lục Súc).
 */
export function getKimLau(lunarAge: number): KimLauInfo {
  const safeAge = Math.max(1, lunarAge);
  const rem = safeAge % 9;
  if (rem === 1) {
    return { isKimLau: true, kind: 'Kim Lâu Thân', note: 'Phạm Kim Lâu Thân — kỵ tự đứng tên làm nhà, cưới hỏi.' };
  }
  if (rem === 3) {
    return { isKimLau: true, kind: 'Kim Lâu Thê', note: 'Phạm Kim Lâu Thê — nên cân nhắc khi cưới hỏi, xây nhà.' };
  }
  if (rem === 6) {
    return { isKimLau: true, kind: 'Kim Lâu Tử', note: 'Phạm Kim Lâu Tử — kỵ xây dựng nhà cửa trong năm nay.' };
  }
  if (rem === 8) {
    return { isKimLau: true, kind: 'Kim Lâu Lục Súc', note: 'Phạm Kim Lâu Lục Súc — kỵ đầu tư chăn nuôi, mở rộng lớn.' };
  }
  return { isKimLau: false, note: 'Không phạm Kim Lâu — thuận lợi cho cưới hỏi, xây dựng.' };
}

/**
 * Hạn Hoang Ốc (6 cung) theo Tuổi Mụ.
 */
export function getHoangOc(lunarAge: number): HoangOcInfo {
  const safeAge = Math.max(1, lunarAge);
  if (safeAge < 10) {
    return HOANG_OC_LIST[(safeAge - 1) % 6];
  }
  const tens = Math.floor(safeAge / 10);
  const units = safeAge % 10;
  const idx = ((tens - 1 + units) % 6 + 6) % 6;
  return HOANG_OC_LIST[idx];
}

/**
 * Quan hệ Địa Chi giữa tuổi (birthChi) và năm/ngày (otherChi).
 */
export function getChiRelation(
  birthChiIndex: number,
  otherChiIndex: number,
): ChiRelationInfo {
  const b = ((birthChiIndex % 12) + 12) % 12;
  const o = ((otherChiIndex % 12) + 12) % 12;

  if (b === o) {
    return { kind: 'truc', label: 'Trùng tuổi (Trực Thái Tuế)', isGood: false, isBad: false };
  }
  if ((b + 6) % 12 === o) {
    return { kind: 'luc-xung', label: 'Lục Xung (Xung khắc)', isGood: false, isBad: true };
  }
  if (LUC_HAI_PAIR[b] === o) {
    return { kind: 'luc-hai', label: 'Lục Hại', isGood: false, isBad: true };
  }
  if (LUC_HOP_PAIR[b] === o) {
    return { kind: 'luc-hop', label: 'Lục Hợp (Quý nhân)', isGood: true, isBad: false };
  }
  const diff = (o - b + 12) % 12;
  if (diff === 4 || diff === 8) {
    return { kind: 'tam-hop', label: 'Tam Hợp (Rất hợp)', isGood: true, isBad: false };
  }
  return { kind: 'binh', label: 'Bình hòa', isGood: false, isBad: false };
}

/**
 * Quan hệ Ngũ Hành giữa ngày và Bản Mệnh của người xem.
 */
export function getNguHanhRelation(
  dayElement: NguHanh,
  birthElement: NguHanh,
): { kind: 'sinh-menh' | 'binh-hoa' | 'menh-sinh' | 'menh-khac' | 'khac-menh'; label: string } {
  if (NGU_HANH_SINH[dayElement] === birthElement) {
    return { kind: 'sinh-menh', label: `Ngũ hành ${dayElement} tương sinh mệnh ${birthElement}` };
  }
  if (dayElement === birthElement) {
    return { kind: 'binh-hoa', label: `Ngũ hành ${dayElement} bình hòa mệnh ${birthElement}` };
  }
  if (NGU_HANH_SINH[birthElement] === dayElement) {
    return { kind: 'menh-sinh', label: `Mệnh ${birthElement} sinh ngày ${dayElement}` };
  }
  if (NGU_HANH_KHAC[dayElement] === birthElement) {
    return { kind: 'khac-menh', label: `Ngày ${dayElement} khắc mệnh ${birthElement}` };
  }
  return { kind: 'menh-khac', label: `Mệnh ${birthElement} chế khắc ngày ${dayElement}` };
}

/**
 * Cung Xuất Hành Lý Thuần Phong theo tháng & ngày Âm lịch.
 */
export function getLyThuanPhongDeparture(
  lunarMonth: number,
  lunarDay: number,
): LyThuanPhongInfo {
  const idx = (((lunarMonth + lunarDay - 2) % 6) + 6) % 6;
  return LY_THUAN_PHONG[idx];
}

/**
 * Tổng hợp hồ sơ Tử Vi & Vận Hạn chuẩn theo Năm sinh, Giới tính và Năm xem.
 */
export function getHoroscopeProfile(
  birthYear: number,
  gender: Gender,
  targetYear: number,
): HoroscopeProfile {
  const birthCanChi = getYearCanChi(birthYear);
  const targetCanChi = getYearCanChi(targetYear);
  const lunarAge = Math.max(1, targetYear - birthYear + 1);
  const napAmInfo = getYearNapAm(birthYear);
  const batTrach = getBatTrachKua(birthYear, gender);
  const saoChieuMenh = getSaoChieuMenh(lunarAge, gender);
  const tamTai = getTamTai(birthCanChi.chiIndex, targetCanChi.chiIndex);
  const kimLau = getKimLau(lunarAge);
  const hoangOc = getHoangOc(lunarAge);
  const yearRelation = getChiRelation(birthCanChi.chiIndex, targetCanChi.chiIndex);

  const tamHop1 = (birthCanChi.chiIndex + 4) % 12;
  const tamHop2 = (birthCanChi.chiIndex + 8) % 12;
  const lucHop = LUC_HOP_PAIR[birthCanChi.chiIndex];
  const lucXung = (birthCanChi.chiIndex + 6) % 12;
  const lucHai = LUC_HAI_PAIR[birthCanChi.chiIndex];

  const compatibleAges = Array.from(new Set([CHI[tamHop1], CHI[tamHop2], CHI[lucHop]]));
  const conflictingAges = Array.from(new Set([CHI[lucXung], CHI[lucHai]]));

  const badFlags = [
    tamTai.isTamTai,
    kimLau.isKimLau,
    !hoangOc.isGood,
    saoChieuMenh.quality === 'hung',
    yearRelation.isBad,
  ].filter(Boolean).length;

  let overallSummary: string;
  if (badFlags === 0 && (saoChieuMenh.quality === 'dai-cat' || saoChieuMenh.quality === 'cat')) {
    overallSummary = `Năm ${targetYear} (${targetCanChi.label}) là năm rất đẹp với tuổi ${birthCanChi.label}: không phạm Tam Tai, Kim Lâu, Hoang Ốc lại được cát tinh ${saoChieuMenh.name} chiếu mệnh — thuận lợi khởi sự, xây dựng và mở rộng công việc.`;
  } else if (badFlags <= 1) {
    overallSummary = `Năm ${targetYear} (${targetCanChi.label}) nhìn chung khá ổn định và thuận lợi cho tuổi ${birthCanChi.label}. Chỉ cần lưu ý nhẹ các tháng kỵ của sao ${saoChieuMenh.name} và chọn ngày giờ Hoàng Đạo hợp tuổi khi làm việc lớn.`;
  } else if (badFlags === 2) {
    overallSummary = `Năm ${targetYear} (${targetCanChi.label}) có đan xen cát hung với tuổi ${birthCanChi.label}. Nên ưu tiên làm chắc từng bước, chọn ngày tốt hợp tuổi và tránh quyết định tài chính vội vàng.`;
  } else {
    overallSummary = `Năm ${targetYear} (${targetCanChi.label}) tuổi ${birthCanChi.label} gặp nhiều hạn cần lưu tâm. Nên giữ sự bình tĩnh, ưu tiên sức khỏe và gia đạo; nếu làm việc đại sự nên mượn tuổi hoặc chọn ngày giờ thật tốt.`;
  }

  return {
    birthYear,
    gender,
    targetYear,
    lunarAge,
    birthCanChi,
    targetCanChi,
    zodiacAnimal: ZODIAC_ANIMALS[birthCanChi.chiIndex],
    napAm: napAmInfo.name,
    element: napAmInfo.element,
    batTrach,
    saoChieuMenh,
    tamTai,
    kimLau,
    hoangOc,
    yearRelation,
    compatibleAges,
    conflictingAges,
    overallSummary,
  };
}
