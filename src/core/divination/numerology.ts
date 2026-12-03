export interface NumerologyMeaning {
  number: number;
  title: string;
  keywords: string[];
  strengths: string;
  challenges: string;
  advice: string;
}

export interface BirthChartArrow {
  id: string;
  numbers: [number, number, number];
  name: string;
  meaning: string;
}

export interface NumerologyProfile {
  lifePath: NumerologyMeaning;
  expression: NumerologyMeaning | null;
  soulUrge: NumerologyMeaning | null;
  personality: NumerologyMeaning | null;
  personalYear: {
    year: number;
    number: number;
    theme: string;
    advice: string;
  };
  birthChartCounts: Record<number, number>;
  arrows: BirthChartArrow[];
}

const PYTHAGOREAN_MAP: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

const STRICT_VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

const MEANINGS: Record<number, NumerologyMeaning> = {
  1: {
    number: 1,
    title: 'Người Tiên Phong & Lãnh Đạo',
    keywords: ['Độc lập', 'Quyết đoán', 'Sáng tạo', 'Tiên phong'],
    strengths: 'Tự chủ cao, dám nghĩ dám làm, có tố chất dẫn dắt và mở lối đi riêng.',
    challenges: 'Đôi khi hơi bảo thủ, cái tôi cao hoặc khó nhờ người khác hỗ trợ.',
    advice: 'Lắng nghe đội ngũ nhiều hơn để phát huy tối đa sức mạnh lãnh đạo.',
  },
  2: {
    number: 2,
    title: 'Người Hòa Giải & Trực Giác',
    keywords: ['Tinh tế', 'Hòa hợp', 'Thấu cảm', 'Kiên nhẫn'],
    strengths: 'Giỏi kết nối, trực giác nhạy bén, là chỗ dựa cảm xúc tin cậy cho mọi người.',
    challenges: 'Dễ nhạy cảm quá mức, hay do dự khi phải tự ra quyết định lớn.',
    advice: 'Tin vào trực giác của mình và học cách đặt ranh giới rõ ràng.',
  },
  3: {
    number: 3,
    title: 'Người Truyền Cảm Hứng & Sáng Tạo',
    keywords: ['Hoạt ngôn', 'Lạc quan', 'Nghệ thuật', 'Kết nối'],
    strengths: 'Giàu năng lượng tích cực, giao tiếp duyên dáng, tư duy sáng tạo nổi bật.',
    challenges: 'Dễ phân tán năng lượng vào nhiều việc cùng lúc, dễ nản khi thiếu hứng thú.',
    advice: 'Rèn kỷ luật hoàn thành từng mục tiêu nhỏ để tài năng nở rộ bền vững.',
  },
  4: {
    number: 4,
    title: 'Người Xây Dựng & Kỷ Luật',
    keywords: ['Thực tế', 'Bền bỉ', 'Hệ thống', 'Đáng tin'],
    strengths: 'Làm việc chắc chắn, trung thực, có khả năng xây dựng nền móng vững vàng.',
    challenges: 'Đôi khi quá nguyên tắc, ngại thay đổi hoặc tự tạo áp lực quá lớn.',
    advice: 'Giữ sự linh hoạt trước cái mới và dành thời gian nghỉ ngơi cân bằng.',
  },
  5: {
    number: 5,
    title: 'Người Tự Do & Trải Nghiệm',
    keywords: ['Linh hoạt', 'Phiêu lưu', 'Thích nghi', 'Đổi mới'],
    strengths: 'Nhạy bén với xu hướng, giao tiếp tốt, thích nghi cực nhanh trong mọi hoàn cảnh.',
    challenges: 'Dễ cả thèm chóng chán, thiếu kiên định nếu bị gò bó quá lâu.',
    advice: 'Biến sự tự do thành mục tiêu có định hướng rõ ràng để gặt hái thành tựu lớn.',
  },
  6: {
    number: 6,
    title: 'Người Chăm Sóc & Trách Nhiệm',
    keywords: ['Yêu thương', 'Gia đình', 'Thẩm mỹ', 'Tận tâm'],
    strengths: 'Giàu lòng trắc ẩn, sống có trách nhiệm, có gu thẩm mỹ và năng lực chữa lành.',
    challenges: 'Hay ôm đồm việc của người khác, dễ kỳ vọng quá cao vào bản thân và người thân.',
    advice: 'Yêu thương bản thân trước khi chăm lo cho thế giới xung quanh.',
  },
  7: {
    number: 7,
    title: 'Người Tri Thức & Chiêm Nghiệm',
    keywords: ['Phân tích', 'Sâu sắc', 'Trí tuệ', 'Tâm linh'],
    strengths: 'Tư duy phản biện sắc bén, thích nghiên cứu tận gốc vấn đề, nội tâm sâu sắc.',
    challenges: 'Có xu hướng khép kín, hay suy nghĩ quá nhiều hoặc khó chia sẻ cảm xúc.',
    advice: 'Mở lòng kết nối và chia sẻ tri thức của bạn để tạo giá trị lan tỏa.',
  },
  8: {
    number: 8,
    title: 'Người Điều Hành & Thịnh Vượng',
    keywords: ['Tham vọng', 'Tài chính', 'Bản lĩnh', 'Quyền lực'],
    strengths: 'Nhạy bén kinh doanh, quản trị tốt, có năng lực tạo dựng thành công vật chất lớn.',
    challenges: 'Dễ bị cuốn vào công việc mà quên cân bằng sức khỏe và tình cảm.',
    advice: 'Kết hợp sức mạnh vật chất với giá trị nhân văn để thịnh vượng bền lâu.',
  },
  9: {
    number: 9,
    title: 'Người Nhân Đạo & Bao Dung',
    keywords: ['Vị tha', 'Lý tưởng', 'Cống hiến', 'Trưởng thành'],
    strengths: 'Tầm nhìn rộng mở, giàu lòng nhân ái, có sức hút tự nhiên trong công việc cộng đồng.',
    challenges: 'Đôi khi quá lý tưởng hóa, khó buông bỏ chuyện cũ.',
    advice: 'Thực tế hóa lý tưởng bằng những hành động cụ thể mỗi ngày.',
  },
  11: {
    number: 11,
    title: 'Con Số Bậc Thầy — Trực Giác & Khai Sáng',
    keywords: ['Master 11', 'Trực giác mạnh', 'Truyền cảm hứng', 'Nhạy bén'],
    strengths: 'Sở hữu trực giác vượt trội, nhạy cảm tinh tế và khả năng dẫn dắt tinh thần xuất sắc.',
    challenges: 'Áp lực nội tâm cao, dễ dao động cảm xúc nếu thiếu môi trường bình an.',
    advice: 'Giữ tâm tĩnh lặng, rèn sự thực tế để biến trực giác thành hành động giá trị.',
  },
  22: {
    number: 22,
    title: 'Con Số Bậc Thầy — Kiến Trúc Sư Đại Tài',
    keywords: ['Master 22', 'Tầm nhìn lớn', 'Thực thi', 'Bứt phá'],
    strengths: 'Kết hợp tầm nhìn lớn với năng lực tổ chức thực tế, có thể xây dựng công trình tầm cỡ.',
    challenges: 'Dễ tự gây căng thẳng vì tiêu chuẩn quá cao hoặc sợ thất bại.',
    advice: 'Chia tầm nhìn lớn thành lộ trình từng bước vững chắc.',
  },
  33: {
    number: 33,
    title: 'Con Số Bậc Thầy — Người Chữa Lành & Phụng Sự',
    keywords: ['Master 33', 'Bác ái', 'Giáo dục', 'Chữa lành'],
    strengths: 'Năng lượng yêu thương mạnh mẽ, khả năng truyền đạt và nâng đỡ cộng đồng sâu sắc.',
    challenges: 'Dễ kiệt sức nếu đặt nhu cầu của người khác lên trên sức khỏe bản thân.',
    advice: 'Nuôi dưỡng sự bình an từ bên trong để lan tỏa năng lượng tích cực bền vững.',
  },
};

const PERSONAL_YEAR_THEMES: Record<number, { theme: string; advice: string }> = {
  1: { theme: 'Khởi đầu chu kỳ 9 năm mới', advice: 'Mạnh dạn gieo hạt, khởi động dự án mới, đổi mới bản thân.' },
  2: { theme: 'Hợp tác, kiên nhẫn & kết nối', advice: 'Ưu tiên xây dựng quan hệ, lắng nghe và nuôi dưỡng kế hoạch từ năm 1.' },
  3: { theme: 'Mở rộng, sáng tạo & tỏa sáng', advice: 'Đẩy mạnh giao tiếp, học hỏi kỹ năng mới và thể hiện năng lực.' },
  4: { theme: 'Củng cố nền tảng & kỷ luật', advice: 'Tập trung xây quy trình vững chắc, chăm sóc sức khỏe và tài chính an toàn.' },
  5: { theme: 'Thay đổi, tự do & bước ngoặt', advice: 'Đón nhận cơ hội mới, linh hoạt xoay chuyển và mở rộng trải nghiệm.' },
  6: { theme: 'Gia đình, trách nhiệm & yêu thương', advice: 'Chăm lo tổ ấm, gắn kết tình cảm và hoàn thiện công việc phụng sự.' },
  7: { theme: 'Chiêm nghiệm, học sâu & nâng cấp nội lực', advice: 'Dành thời gian học tập, nhìn lại định hướng, tránh đầu tư mạo hiểm.' },
  8: { theme: 'Thu hoạch thành quả & tài chính', advice: 'Năm vượng tài lộc và sự nghiệp — tự tin nắm bắt cơ hội lớn.' },
  9: { theme: 'Tổng kết, buông bỏ & chuẩn bị chu kỳ mới', advice: 'Hoàn tất việc tồn đọng, thanh lọc điều không còn phù hợp và làm việc thiện.' },
};

const ARROW_DEFS: BirthChartArrow[] = [
  { id: '123', numbers: [1, 2, 3], name: 'Mũi tên Kế hoạch', meaning: 'Giỏi sắp xếp, có trật tự và lập kế hoạch rõ ràng.' },
  { id: '456', numbers: [4, 5, 6], name: 'Mũi tên Ý chí', meaning: 'Bền bỉ, nghị lực mạnh mẽ, ít khi bỏ cuộc trước thử thách.' },
  { id: '789', numbers: [7, 8, 9], name: 'Mũi tên Hoạt động', meaning: 'Năng động, thích hành động thực tế hơn là ngồi yên chờ đợi.' },
  { id: '147', numbers: [1, 4, 7], name: 'Mũi tên Thực tế', meaning: 'Gắn bó với đời sống thực tiễn, khéo tay và giàu kinh nghiệm.' },
  { id: '258', numbers: [2, 5, 8], name: 'Mũi tên Cân bằng cảm xúc', meaning: 'Nội tâm hài hòa, sâu sắc và thấu hiểu lòng người.' },
  { id: '369', numbers: [3, 6, 9], name: 'Mũi tên Trí tuệ', meaning: 'Trí nhớ tốt, tư duy sắc bén, sáng tạo và học nhanh.' },
  { id: '159', numbers: [1, 5, 9], name: 'Mũi tên Quyết tâm', meaning: 'Đã đặt mục tiêu sẽ kiên trì theo đuổi đến cùng.' },
  { id: '357', numbers: [3, 5, 7], name: 'Mũi tên Nhạy bén tâm linh', meaning: 'Trực giác tốt, có duyên với triết lý và chiều sâu tinh thần.' },
];

/**
 * Rút gọn số theo chuẩn Pitago (giữ nguyên số Master 11, 22, 33 khi `preserveMaster = true`).
 */
export function reducePythagorean(num: number, preserveMaster = true): number {
  let n = Math.abs(Math.trunc(num));
  while (n > 9) {
    if (preserveMaster && (n === 11 || n === 22 || n === 33)) {
      return n;
    }
    let sum = 0;
    while (n > 0) {
      sum += n % 10;
      n = Math.floor(n / 10);
    }
    n = sum;
  }
  return n === 0 ? 9 : n;
}

/**
 * Chuẩn hóa chuỗi tiếng Việt về chữ in hoa không dấu (A-Z) cho bảng Pitago.
 */
export function normalizeVietnameseName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toUpperCase()
    .replace(/[^A-Z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isVowelInWord(word: string, index: number): boolean {
  const ch = word[index];
  if (STRICT_VOWELS.has(ch)) return true;
  if (ch !== 'Y') return false;
  // Trong tiếng Việt / Anh: Y là nguyên âm khi đứng cuối từ, đứng 1 mình, hoặc không đi liền trước nguyên âm khác (vd: LY, MY, NGUYEN, HUY)
  const prev = index > 0 ? word[index - 1] : '';
  const next = index < word.length - 1 ? word[index + 1] : '';
  if (index === 0 && STRICT_VOWELS.has(next)) return false; // vd: YEN -> Y đứng trước E (tính phụ âm khởi đầu)
  return !STRICT_VOWELS.has(prev) || index === word.length - 1;
}

export function calculateLifePathNumber(day: number, month: number, year: number): number {
  const d = reducePythagorean(day, true);
  const m = reducePythagorean(month, true);
  const y = reducePythagorean(year, true);
  return reducePythagorean(d + m + y, true);
}

export function calculatePersonalYear(day: number, month: number, targetYear: number): number {
  const d = reducePythagorean(day, false);
  const m = reducePythagorean(month, false);
  const y = reducePythagorean(targetYear, false);
  return reducePythagorean(d + m + y, false);
}

export function calculateNumerologyProfile(
  day: number,
  month: number,
  year: number,
  fullName: string,
  targetYear: number,
): NumerologyProfile {
  const lifePathNum = calculateLifePathNumber(day, month, year);
  const personalYearNum = calculatePersonalYear(day, month, targetYear);

  // Biểu đồ ngày sinh (đếm tần suất các chữ số 1..9)
  const counts: Record<number, number> = {
    1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0,
  };
  const digits = `${String(day).padStart(2, '0')}${String(month).padStart(2, '0')}${year}`;
  for (const ch of digits) {
    const n = Number(ch);
    if (n >= 1 && n <= 9) counts[n] += 1;
  }

  const arrows = ARROW_DEFS.filter(
    (a) =>
      counts[a.numbers[0]] > 0 &&
      counts[a.numbers[1]] > 0 &&
      counts[a.numbers[2]] > 0,
  );

  // Tính các chỉ số từ Họ Tên (nếu người dùng có nhập)
  const normalized = normalizeVietnameseName(fullName);
  let expression: NumerologyMeaning | null = null;
  let soulUrge: NumerologyMeaning | null = null;
  let personality: NumerologyMeaning | null = null;

  if (normalized.length > 0) {
    const words = normalized.split(' ').filter(Boolean);
    let totalAll = 0;
    let totalVowels = 0;
    let totalConsonants = 0;

    for (const w of words) {
      let wordAll = 0;
      let wordVowels = 0;
      let wordConsonants = 0;
      for (let i = 0; i < w.length; i++) {
        const val = PYTHAGOREAN_MAP[w[i]] ?? 0;
        if (!val) continue;
        wordAll += val;
        if (isVowelInWord(w, i)) {
          wordVowels += val;
        } else {
          wordConsonants += val;
        }
      }
      totalAll += reducePythagorean(wordAll, true);
      if (wordVowels > 0) totalVowels += reducePythagorean(wordVowels, true);
      if (wordConsonants > 0) totalConsonants += reducePythagorean(wordConsonants, true);
    }

    if (totalAll > 0) expression = MEANINGS[reducePythagorean(totalAll, true)];
    if (totalVowels > 0) soulUrge = MEANINGS[reducePythagorean(totalVowels, true)];
    if (totalConsonants > 0) personality = MEANINGS[reducePythagorean(totalConsonants, true)];
  }

  return {
    lifePath: MEANINGS[lifePathNum],
    expression,
    soulUrge,
    personality,
    personalYear: {
      year: targetYear,
      number: personalYearNum,
      ...PERSONAL_YEAR_THEMES[personalYearNum],
    },
    birthChartCounts: counts,
    arrows,
  };
}
