export interface NumerologyMeaning {
  number: number;
  title: string;
  keywords: string[];
  strengths: string;
  challenges: string;
  advice: string;
  careers?: string;
}

export interface BirthChartArrow {
  id: string;
  numbers: [number, number, number];
  name: string;
  meaning: string;
}

export interface LifePinnacle {
  index: number; // 1..4
  number: number;
  challengeNumber: number;
  ageRange: string;
  isCurrent: boolean;
  theme: string;
}

export interface NumerologyProfile {
  lifePath: NumerologyMeaning;
  attitude: NumerologyMeaning;
  birthday: NumerologyMeaning;
  maturity: NumerologyMeaning | null;
  expression: NumerologyMeaning | null;
  soulUrge: NumerologyMeaning | null;
  personality: NumerologyMeaning | null;
  personalYear: {
    year: number;
    number: number;
    theme: string;
    advice: string;
  };
  pinnacles: LifePinnacle[];
  birthChartCounts: Record<number, number>;
  arrows: BirthChartArrow[];
  emptyArrows: BirthChartArrow[];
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

const EMPTY_ARROW_DEFS: BirthChartArrow[] = [
  { id: 'empty-159', numbers: [1, 5, 9], name: 'Mũi tên Trì hoãn (Thiếu 1-5-9)', meaning: 'Đôi khi thiếu quyết tâm dài hạn; nên chia mục tiêu nhỏ và đặt hạn chót rõ ràng.' },
  { id: 'empty-357', numbers: [3, 5, 7], name: 'Mũi tên Hoài nghi (Thiếu 3-5-7)', meaning: 'Cần bằng chứng thực tế mới tin; nên mở lòng trải nghiệm và tin vào trực giác hơn.' },
  { id: 'empty-456', numbers: [4, 5, 6], name: 'Mũi tên Uất giận (Thiếu 4-5-6)', meaning: 'Dễ nhạy cảm khi kỳ vọng không thành; nên tập giao tiếp nhẹ nhàng và quản trị kỳ vọng.' },
  { id: 'empty-258', numbers: [2, 5, 8], name: 'Mũi tên Nhạy cảm (Thiếu 2-5-8)', meaning: 'Dễ bị ảnh hưởng bởi lời nhận xét xung quanh; cần rèn bản lĩnh cảm xúc vững vàng.' },
  { id: 'empty-369', numbers: [3, 6, 9], name: 'Mũi tên Trí nhớ ngắn (Thiếu 3-6-9)', meaning: 'Nên ghi chép kế hoạch, đọc sách thường xuyên để giữ trí óc sắc bén.' },
  { id: 'empty-147', numbers: [1, 4, 7], name: 'Mũi tên Thiếu trật tự (Thiếu 1-4-7)', meaning: 'Thiên về ý tưởng hơn chi tiết; nên rèn thói quen ngăn nắp và kỷ luật từng ngày.' },
];

const CAREERS_BY_NUMBER: Record<number, string> = {
  1: 'Quản trị doanh nghiệp, Khởi nghiệp, Đạo diễn, Kiến trúc sư, Kỹ sư trưởng',
  2: 'Tư vấn tâm lý, Nhân sự, Ngoại giao, Giáo dục, Chăm sóc khách hàng cao cấp',
  3: 'Truyền thông, Marketing, Sáng tạo nội dung, Nghệ thuật, Diễn giả, Đào tạo',
  4: 'Kỹ thuật, Tài chính kế toán, Xây dựng, Quản lý vận hành, Lập trình hệ thống',
  5: 'Du lịch, Thương mại, Báo chí, Kinh doanh quốc tế, Công nghệ đổi mới',
  6: 'Y tế, Giáo dục, Thiết kế nội thất, Thẩm mỹ, Dịch vụ gia đình & cộng đồng',
  7: 'Nghiên cứu khoa học, Phân tích dữ liệu, Công nghệ thông tin, Luật, Triết học',
  8: 'Tài chính đầu tư, Bất động sản, Điều hành cấp cao, Ngân hàng, Kinh doanh lớn',
  9: 'Giáo dục, Tổ chức cộng đồng, Nghệ thuật nhân văn, Y dược, Cố vấn phát triển',
  11: 'Cố vấn chiến lược, Giảng dạy, Tâm lý học, Nghệ thuật truyền cảm hứng, Lãnh đạo tinh thần',
  22: 'Kiến trúc sư hệ thống, Doanh nhân quy mô lớn, Quy hoạch, Lãnh đạo tổ chức lớn',
  33: 'Giáo dục, Chữa lành, Hoạt động nhân đạo, Cố vấn phát triển con người',
};

const PINNACLE_THEMES: Record<number, string> = {
  1: 'Giai đoạn tự lập, khẳng định bản lĩnh cá nhân và mở lối đi riêng.',
  2: 'Giai đoạn hợp tác, xây dựng quan hệ sâu sắc và rèn sự kiên nhẫn.',
  3: 'Giai đoạn sáng tạo nở rộ, mở rộng giao tiếp và thể hiện tài năng.',
  4: 'Giai đoạn xây nền móng sự nghiệp, kỷ luật và tích lũy tài sản bền vững.',
  5: 'Giai đoạn đổi mới, dịch chuyển, trải nghiệm rộng mở và bứt phá giới hạn.',
  6: 'Giai đoạn gắn kết gia đình, đảm nhận trách nhiệm lớn và gặt hái bình an.',
  7: 'Giai đoạn đào sâu chuyên môn, chiêm nghiệm trí tuệ và nâng tầm nội lực.',
  8: 'Giai đoạn đỉnh cao tài chính, quyền lực điều hành và thu hoạch thành tựu vật chất.',
  9: 'Giai đoạn trưởng thành viên mãn, cống hiến cộng đồng và hoàn tất chu kỳ lớn.',
  11: 'Giai đoạn trực giác và tầm ảnh hưởng tinh thần phát triển mạnh mẽ.',
  22: 'Giai đoạn kiến tạo công trình hoặc sự nghiệp có sức ảnh hưởng sâu rộng.',
  33: 'Giai đoạn phụng sự, dẫn dắt và lan tỏa giá trị nhân văn.',
};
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

  const emptyArrows = EMPTY_ARROW_DEFS.filter(
    (a) =>
      counts[a.numbers[0]] === 0 &&
      counts[a.numbers[1]] === 0 &&
      counts[a.numbers[2]] === 0,
  );

  // Số Thái Độ & Số Ngày Sinh
  const attitudeNum = reducePythagorean(day + month, false);
  const birthdayNum = reducePythagorean(day, true);

  // 4 Đỉnh Cao Cuộc Đời (Kim Tự Tháp Pitago) & 4 Thử Thách
  const baseLP = reducePythagorean(lifePathNum, false);
  const p1End = 36 - baseLP;
  const p2End = p1End + 9;
  const p3End = p2End + 9;
  const currentAge = Math.max(0, targetYear - year);

  const dSingle = reducePythagorean(day, false);
  const mSingle = reducePythagorean(month, false);
  const ySingle = reducePythagorean(year, false);

  const p1Num = reducePythagorean(mSingle + dSingle, true);
  const p2Num = reducePythagorean(dSingle + ySingle, true);
  const p3Num = reducePythagorean(p1Num + p2Num, true);
  const p4Num = reducePythagorean(mSingle + ySingle, true);

  const c1 = Math.abs(mSingle - dSingle);
  const c2 = Math.abs(dSingle - ySingle);
  const c3 = Math.abs(c1 - c2);
  const c4 = Math.abs(mSingle - ySingle);

  const pinnacles: LifePinnacle[] = [
    {
      index: 1,
      number: p1Num,
      challengeNumber: c1,
      ageRange: `Từ 0 đến ${p1End} tuổi`,
      isCurrent: currentAge <= p1End,
      theme: PINNACLE_THEMES[p1Num] ?? PINNACLE_THEMES[reducePythagorean(p1Num, false)],
    },
    {
      index: 2,
      number: p2Num,
      challengeNumber: c2,
      ageRange: `Từ ${p1End + 1} đến ${p2End} tuổi`,
      isCurrent: currentAge > p1End && currentAge <= p2End,
      theme: PINNACLE_THEMES[p2Num] ?? PINNACLE_THEMES[reducePythagorean(p2Num, false)],
    },
    {
      index: 3,
      number: p3Num,
      challengeNumber: c3,
      ageRange: `Từ ${p2End + 1} đến ${p3End} tuổi`,
      isCurrent: currentAge > p2End && currentAge <= p3End,
      theme: PINNACLE_THEMES[p3Num] ?? PINNACLE_THEMES[reducePythagorean(p3Num, false)],
    },
    {
      index: 4,
      number: p4Num,
      challengeNumber: c4,
      ageRange: `Từ ${p3End + 1} tuổi trở đi`,
      isCurrent: currentAge > p3End,
      theme: PINNACLE_THEMES[p4Num] ?? PINNACLE_THEMES[reducePythagorean(p4Num, false)],
    },
  ];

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

  const maturity = expression
    ? MEANINGS[reducePythagorean(lifePathNum + expression.number, true)]
    : null;

  return {
    lifePath: {
      ...MEANINGS[lifePathNum],
      careers: CAREERS_BY_NUMBER[lifePathNum],
    },
    attitude: MEANINGS[attitudeNum],
    birthday: MEANINGS[birthdayNum],
    maturity,
    expression,
    soulUrge,
    personality,
    personalYear: {
      year: targetYear,
      number: personalYearNum,
      ...PERSONAL_YEAR_THEMES[personalYearNum],
    },
    pinnacles,
    birthChartCounts: counts,
    arrows,
    emptyArrows,
  };
}
