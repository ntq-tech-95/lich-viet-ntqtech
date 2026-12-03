import {
  convertSolar2Lunar,
  getDayCanChi,
  getSolarTermIndex,
  getYearCanChi,
  jdFromDate,
} from '../lunar';
import { CAN, CHI, HOUR_RANGES } from '../lunar/constants';
import type { CanChiPair } from '../lunar/types';
import type { NguHanh } from '../lunar/horoscope';

export interface BaZiPillar {
  label: string;
  canChi: CanChiPair;
  canElement: NguHanh;
  chiElement: NguHanh;
}

export interface BaZiProfile {
  pillars: {
    year: BaZiPillar;
    month: BaZiPillar;
    day: BaZiPillar;
    hour: BaZiPillar;
  };
  dayMaster: {
    can: string;
    element: NguHanh;
    yinYang: 'Dương' | 'Âm';
    title: string;
    personality: string;
    career: string;
    love: string;
  };
  elementCounts: Record<NguHanh, number>;
  strongestElement: NguHanh;
  weakestElement: NguHanh;
  dungThanAdvice: string;
  boneWeight: {
    totalChi: number; // tính bằng chỉ (1 lượng = 10 chỉ)
    formatted: string; // vd: "4 lượng 2 chỉ"
    breakdown: {
      year: number;
      month: number;
      day: number;
      hour: number;
    };
    rating: 'thuong' | 'trung-kha' | 'trung' | 'can-no-luc';
    verse: string;
    meaning: string;
  };
}

// Ngũ Hành của 10 Thiên Can (0=Giáp .. 9=Quý)
const CAN_ELEMENTS: NguHanh[] = [
  'Mộc', 'Mộc', // Giáp, Ất
  'Hỏa', 'Hỏa', // Bính, Đinh
  'Thổ', 'Thổ', // Mậu, Kỷ
  'Kim', 'Kim', // Canh, Tân
  'Thủy', 'Thủy', // Nhâm, Quý
];

// Ngũ Hành của 12 Địa Chi (0=Tý .. 11=Hợi)
const CHI_ELEMENTS: NguHanh[] = [
  'Thủy', // Tý
  'Thổ',  // Sửu
  'Mộc',  // Dần
  'Mộc',  // Mão
  'Thổ',  // Thìn
  'Hỏa',  // Tỵ
  'Hỏa',  // Ngọ
  'Thổ',  // Mùi
  'Kim',  // Thân
  'Kim',  // Dậu
  'Thổ',  // Tuất
  'Thủy', // Hợi
];

const DAY_MASTER_INFO: Record<
  number,
  { title: string; personality: string; career: string; love: string }
> = {
  0: {
    title: 'Giáp Mộc — Cây Đại Thụ',
    personality: 'Chính trực, có lý tưởng cao, bản lĩnh vươn lên và thích che chở người khác.',
    career: 'Phù hợp quản lý, giáo dục, kiến trúc, công nghệ hoặc lĩnh vực cần tầm nhìn dài hạn.',
    love: 'Chân thành, chung thủy nhưng đôi khi hơi thẳng tính và ít nói lời hoa mỹ.',
  },
  1: {
    title: 'Ất Mộc — Dây Leo & Hoa Cỏ',
    personality: 'Mềm mại, khéo léo, giàu thẩm mỹ, thích nghi nhanh và kiên cường âm thầm.',
    career: 'Rất hợp thiết kế, truyền thông, ngoại giao, tư vấn, y dược hoặc kinh doanh dịch vụ.',
    love: 'Dịu dàng, tinh tế, biết quan tâm sâu sắc nhưng dễ nhạy cảm khi bị lạnh nhạt.',
  },
  2: {
    title: 'Bính Hỏa — Ánh Mặt Trời',
    personality: 'Nhiệt huyết, hào phóng, lạc quan, sống hết mình và dễ lan tỏa năng lượng tích cực.',
    career: 'Tỏa sáng trong kinh doanh, marketing, đào tạo, giải trí, lãnh đạo đội nhóm.',
    love: 'Nồng nhiệt, chân thành, thích sự rõ ràng và rực rỡ trong tình cảm.',
  },
  3: {
    title: 'Đinh Hỏa — Ngọn Nến & Lửa Lò',
    personality: 'Sâu sắc, ấm áp, trực giác sắc bén, có chiều sâu trí tuệ và sức bền tinh thần.',
    career: 'Phù hợp nghiên cứu, tài chính, nghệ thuật, công nghệ, cố vấn chiến lược.',
    love: 'Sâu nặng, tinh tế, yêu hết lòng nhưng cần đối phương thực sự thấu hiểu.',
  },
  4: {
    title: 'Mậu Thổ — Núi Cao Vững Chãi',
    personality: 'Điềm đạm, giữ chữ tín, đáng tin cậy, chịu được áp lực lớn và ít dao động.',
    career: 'Rất hợp bất động sản, xây dựng, quản trị vận hành, ngân hàng, lãnh đạo ổn định.',
    love: 'Vững vàng, có trách nhiệm cao với gia đình nhưng đôi khi hơi chậm bày tỏ.',
  },
  5: {
    title: 'Kỷ Thổ — Đất Phù Sa Màu Mỡ',
    personality: 'Khiêm nhường, chu đáo, bao dung, giỏi chăm chút chi tiết và nuôi dưỡng tài năng.',
    career: 'Phù hợp kế toán, nhân sự, chăm sóc sức khỏe, nông nghiệp công nghệ cao, giáo dục.',
    love: 'Ấm áp, tận tâm, hay hy sinh cho người thân nên cần học cách chia sẻ áp lực.',
  },
  6: {
    title: 'Canh Kim — Thép Rèn & Kiếm Sắc',
    personality: 'Cương trực, quyết đoán, trọng nghĩa khí, dám đương đầu thử thách và nói là làm.',
    career: 'Hợp kỹ thuật, tài chính, pháp lý, quản trị dự án, quân đội/an ninh, kinh doanh lớn.',
    love: 'Thẳng thắn, bảo vệ người thương hết mình; nên mềm mỏng hơn khi tranh luận.',
  },
  7: {
    title: 'Tân Kim — Châu Báu & Ngọc Quý',
    personality: 'Tinh tế, trọng danh dự, có gu thẩm mỹ cao, nhạy cảm với chi tiết và chất lượng.',
    career: 'Rất hợp tài chính, thẩm mỹ, trang sức, luật, kiểm toán, truyền thông cao cấp.',
    love: 'Lãng mạn, kén chọn kỹ nhưng khi đã thương thì rất sâu sắc và tinh tế.',
  },
  8: {
    title: 'Nhâm Thủy — Sông Lớn & Biển Khơi',
    personality: 'Thông minh, tầm nhìn rộng, phóng khoáng, linh hoạt và có khả năng xoay chuyển tình thế.',
    career: 'Hợp thương mại quốc tế, công nghệ, đầu tư, logistics, truyền thông, sáng tạo.',
    love: 'Cuốn hút, tự do, cần người bạn đời đồng điệu trí tuệ và không gò bó.',
  },
  9: {
    title: 'Quý Thủy — Mưa Xuân & Sương Sớm',
    personality: 'Nhạy bén, khéo léo, giàu trực giác, uyển chuyển và dễ chạm tới lòng người.',
    career: 'Phù hợp tâm lý, nghệ thuật, nghiên cứu, viết lách, dịch vụ cao cấp, công nghệ.',
    love: 'Nhẹ nhàng, sâu lắng, tinh tế nhưng cần tránh suy diễn quá nhiều.',
  },
};

const DUNG_THAN_ADVICE: Record<NguHanh, string> = {
  Kim: 'Bát Tự thiếu/yếu hành Kim → Nên bổ trợ bằng màu trắng, bạc, ánh kim; hướng Tây/Tây Bắc; rèn sự quyết đoán và kỷ luật.',
  Mộc: 'Bát Tự thiếu/yếu hành Mộc → Nên bổ trợ bằng màu xanh lá, trồng cây xanh; hướng Đông/Đông Nam; chú trọng học hỏi và sáng tạo.',
  Thủy: 'Bát Tự thiếu/yếu hành Thủy → Nên bổ trợ bằng màu xanh dương, đen; hướng Bắc; giữ sự linh hoạt, uống đủ nước và giao tiếp mềm dẻo.',
  Hỏa: 'Bát Tự thiếu/yếu hành Hỏa → Nên bổ trợ bằng màu đỏ, cam, tím, ánh sáng tự nhiên; hướng Nam; chủ động kết nối và nuôi dưỡng nhiệt huyết.',
  Thổ: 'Bát Tự thiếu/yếu hành Thổ → Nên bổ trợ bằng màu vàng đất, nâu be; không gian ngăn nắp ổn định; chú trọng nền tảng và sức khỏe tiêu hóa.',
};

// Cân Xương Tính Số Viên Thiên Cương (đơn vị: chỉ; 1 lượng = 10 chỉ)
// 60 Hoa Giáp (index 0 = Giáp Tý .. 59 = Quý Hợi) chuẩn cổ thư
const BONE_YEAR_60: readonly number[] = [
  12, 9, 6, 7, 12, 5, 9, 8, 7, 8,     // Giáp Tý .. Quý Dậu
  15, 9, 16, 8, 8, 19, 12, 6, 8, 7,   // Giáp Tuất .. Quý Mùi
  5, 14, 14, 9, 7, 7, 9, 12, 8, 7,    // Giáp Thân .. Quý Tỵ
  13, 5, 14, 5, 9, 17, 5, 7, 12, 8,   // Giáp Ngọ .. Quý Mão
  8, 6, 19, 6, 8, 7, 10, 16, 10, 7,   // Giáp Thìn .. Quý Sửu
  12, 9, 12, 7, 15, 6, 8, 7, 5, 7,    // Giáp Dần .. Quý Hợi
];

// Tháng Âm lịch 1..12 (đơn vị: chỉ)
const BONE_MONTH_12: readonly number[] = [
  6, 7, 18, 9, 5, 16, 9, 15, 18, 8, 9, 5,
];

// Ngày Âm lịch 1..30 (đơn vị: chỉ)
const BONE_DAY_30: readonly number[] = [
  5, 10, 8, 15, 16, 15, 8, 16, 8, 16,
  9, 17, 8, 17, 10, 8, 9, 18, 5, 15,
  10, 9, 8, 9, 15, 18, 7, 8, 16, 6,
];

// Giờ sinh Tý (0) .. Hợi (11) (đơn vị: chỉ)
const BONE_HOUR_12: readonly number[] = [
  16, 6, 7, 10, 9, 16, 10, 8, 8, 9, 6, 6,
];

function interpretBoneWeight(totalChi: number): {
  rating: 'thuong' | 'trung-kha' | 'trung' | 'can-no-luc';
  verse: string;
  meaning: string;
} {
  if (totalChi >= 54) {
    return {
      rating: 'thuong',
      verse: 'Phúc lộc song toàn, danh thành lợi toại, hậu vận hiển vinh.',
      meaning: 'Số mệnh thượng cách: có quý nhân phù trợ mạnh, càng lớn tuổi càng vững vàng tài lộc, công danh và gia đạo viên mãn.',
    };
  }
  if (totalChi >= 42) {
    return {
      rating: 'trung-kha',
      verse: 'Tiền vận nỗ lực lập thân, trung vận trở đi tài lộc vượng phát.',
      meaning: 'Số mệnh khá tốt: tự lực cánh sinh tạo dựng sự nghiệp bền chắc, có năng lực quản lý tài chính và hậu vận sung túc, an nhàn.',
    };
  }
  if (totalChi >= 33) {
    return {
      rating: 'trung',
      verse: 'Bình ổn tự lập, chăm chỉ tích đức ắt gặp thời cơ chuyển mình.',
      meaning: 'Số mệnh trung bình khá: tuổi trẻ có thể trải qua vài lần đổi hướng để tích lũy kinh nghiệm; biết kiên trì và chọn đúng cộng sự thì trung niên ổn định.',
    };
  }
  return {
    rating: 'can-no-luc',
    verse: 'Đầu đời vất vả rèn chí lớn, bền tâm hành thiện chuyển hung hóa cát.',
    meaning: 'Số mệnh cần nhiều nghị lực tự thân: không nên trông chờ may rủi, tập trung rèn chuyên môn sâu và tích phúc thiện sẽ cải vận rõ rệt về hậu vận.',
  };
}

function makeCanChi(canIndex: number, chiIndex: number): CanChiPair {
  const safeCan = ((canIndex % 10) + 10) % 10;
  const safeChi = ((chiIndex % 12) + 12) % 12;
  return {
    canIndex: safeCan,
    chiIndex: safeChi,
    can: CAN[safeCan],
    chi: CHI[safeChi],
    label: `${CAN[safeCan]} ${CHI[safeChi]}`,
  };
}

/**
 * Lập lá số Tứ Trụ (Bát Tự) theo Tiết Khí + tính Cân Xương Viên Thiên Cương.
 * @param hourChiIndex 0=Tý .. 11=Hợi
 */
export function calculateBaZiProfile(
  solarDay: number,
  solarMonth: number,
  solarYear: number,
  hourChiIndex: number,
): BaZiProfile {
  const jd = jdFromDate(solarDay, solarMonth, solarYear);
  const lunar = convertSolar2Lunar(solarDay, solarMonth, solarYear);

  // Xác định năm & tháng theo Tiết Khí (Lập Xuân = index 21 trong SOLAR_TERMS_24)
  // Trong SOLAR_TERMS_24: 21=Lập Xuân (Dần), 23=Kinh Trập (Mão), 1=Thanh Minh (Thìn)...
  const solarTerm = getSolarTermIndex(jd);
  const solarMonthBranch = (Math.floor(((solarTerm.index + 3) % 24) / 2) + 2) % 12;

  // Năm Bát Tự đổi tại Lập Xuân (khoảng 4/2 Dương lịch)
  const baziYear =
    solarMonth === 1 || (solarMonth === 2 && solarTerm.index < 21)
      ? solarYear - 1
      : solarYear;

  const yearCanChi = getYearCanChi(baziYear);

  // Ngũ Hổ Độn: tính Can tháng từ Can năm & Chi tháng (Dần = 1, Mão = 2 .. Sửu = 12)
  const solarMonthOrd = ((solarMonthBranch - 2 + 12) % 12) + 1;
  const monthCanIdx = ((yearCanChi.canIndex % 5) * 2 + 2 + (solarMonthOrd - 1)) % 10;
  const monthCanChi = makeCanChi(monthCanIdx, solarMonthBranch);

  // Trụ Ngày (Nhật Chủ)
  const dayCanChi = getDayCanChi(jd);

  // Trụ Giờ (Ngũ Thử Độn: Giáp/Kỷ -> Giáp Tý, Ất/Canh -> Bính Tý...)
  const safeHourChi = ((hourChiIndex % 12) + 12) % 12;
  const hourCanIdx = ((dayCanChi.canIndex % 5) * 2 + safeHourChi) % 10;
  const hourCanChi = makeCanChi(hourCanIdx, safeHourChi);

  const buildPillar = (label: string, cc: CanChiPair): BaZiPillar => ({
    label,
    canChi: cc,
    canElement: CAN_ELEMENTS[cc.canIndex],
    chiElement: CHI_ELEMENTS[cc.chiIndex],
  });

  const pillars = {
    year: buildPillar('Trụ Năm', yearCanChi),
    month: buildPillar('Trụ Tháng', monthCanChi),
    day: buildPillar('Trụ Ngày (Nhật Chủ)', dayCanChi),
    hour: buildPillar(`Trụ Giờ (${HOUR_RANGES[safeHourChi]})`, hourCanChi),
  };

  // Thống kê 8 chữ Ngũ Hành (4 Thiên Can + 4 Địa Chi)
  const elementCounts: Record<NguHanh, number> = {
    Kim: 0,
    Mộc: 0,
    Thủy: 0,
    Hỏa: 0,
    Thổ: 0,
  };
  for (const p of Object.values(pillars)) {
    elementCounts[p.canElement] += 1;
    elementCounts[p.chiElement] += 1;
  }

  const elementsOrder: NguHanh[] = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'];
  let strongestElement: NguHanh = elementsOrder[0];
  let weakestElement: NguHanh = elementsOrder[0];
  for (const el of elementsOrder) {
    if (elementCounts[el] > elementCounts[strongestElement]) strongestElement = el;
    if (elementCounts[el] < elementCounts[weakestElement]) weakestElement = el;
  }

  // Cân Xương Tính Số (theo Năm, Tháng, Ngày Âm lịch & Giờ sinh)
  const yearSexagenary = (((lunar.year - 4) % 60) + 60) % 60;
  const yBone = BONE_YEAR_60[yearSexagenary];
  const mBone = BONE_MONTH_12[(lunar.month - 1) % 12];
  const dBone = BONE_DAY_30[Math.min(29, Math.max(0, lunar.day - 1))];
  const hBone = BONE_HOUR_12[safeHourChi];
  const totalChi = yBone + mBone + dBone + hBone;
  const luong = Math.floor(totalChi / 10);
  const chi = totalChi % 10;
  const boneInterp = interpretBoneWeight(totalChi);

  const dmMeta = DAY_MASTER_INFO[dayCanChi.canIndex];

  return {
    pillars,
    dayMaster: {
      can: dayCanChi.can,
      element: CAN_ELEMENTS[dayCanChi.canIndex],
      yinYang: dayCanChi.canIndex % 2 === 0 ? 'Dương' : 'Âm',
      ...dmMeta,
    },
    elementCounts,
    strongestElement,
    weakestElement,
    dungThanAdvice: DUNG_THAN_ADVICE[weakestElement],
    boneWeight: {
      totalChi,
      formatted: `${luong} lượng ${chi} chỉ`,
      breakdown: {
        year: yBone,
        month: mBone,
        day: dBone,
        hour: hBone,
      },
      ...boneInterp,
    },
  };
}
