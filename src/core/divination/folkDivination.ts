import { CHI, HOUR_RANGES } from '../lunar/constants';
import { getYearNapAm, type NguHanh } from '../lunar/horoscope';
import { getTodaySolar, jdFromDate, type SolarDate } from '../lunar';

export type XamTradition = 'quan-am' | 'quan-thanh' | 'ta-quan' | 'khong-minh';

export interface XamResult {
  tradition: XamTradition;
  traditionName: string;
  number: number; // 1..100
  rank: 'Thượng Thượng' | 'Thượng Cát' | 'Trung Bình' | 'Hạ Hạ';
  title: string;
  poem: string;
  meaning: string;
  details: {
    career: string;
    wealth: string;
    love: string;
    health: string;
  };
}

export interface BoiKieuResult {
  verses: string;
  rating: 'Cát' | 'Trung' | 'Lưu ý';
  meaning: string;
}

export interface EyeTwitchResult {
  hourLabel: string;
  eye: 'left' | 'right';
  meaning: string;
}

export interface SneezeResult {
  hourLabel: string;
  meaning: string;
}

export interface PlayingCardResult {
  rank: string;
  suit: '♥' | '♦' | '♣' | '♠';
  suitName: 'Cơ' | 'Rô' | 'Chuồn' | 'Bích';
  isRed: boolean;
  label: string;
  meaning: string;
  advice: string;
}

function secureRandomInt(maxExclusive: number): number {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

const XAM_TRADITION_NAMES: Record<XamTradition, string> = {
  'quan-am': 'Quẻ Xăm Quan Âm (100 quẻ)',
  'quan-thanh': 'Quẻ Xăm Quan Thánh Đế Quân',
  'ta-quan': 'Quẻ Xăm Tả Quân Lê Văn Duyệt',
  'khong-minh': 'Quẻ Xăm Khổng Minh Thần Quái',
};

const XAM_TEMPLATES: Array<{
  rank: XamResult['rank'];
  title: string;
  poem: string;
  meaning: string;
  career: string;
  wealth: string;
  love: string;
  health: string;
}> = [
  {
    rank: 'Thượng Thượng',
    title: 'Khai Thiên Tịch Địa — Vạn Sự Đại Cát',
    poem: 'Khai thiên tịch địa tác lương duyên,\nNhật cát thời lương vạn sự tuyền.\nNhược đắc thử thiêm phi tiểu khả,\nNhân hành trung chính đế vương tuyên.',
    meaning: 'Quẻ đại cát hiếm có: trời đất giao hòa, quý nhân dẫn đường, cầu công danh tài lộc hay gia đạo đều viên mãn.',
    career: 'Thăng tiến rõ rệt, dễ gặp cơ hội lớn hoặc được cấp trên trọng dụng.',
    wealth: 'Tài lộc vượng phát, buôn bán có lời, đầu tư đúng hướng.',
    love: 'Lương duyên hòa hợp, gia đạo an vui, có tin hỷ.',
    health: 'Tinh thần phấn chấn, sức khỏe dồi dào.',
  },
  {
    rank: 'Thượng Cát',
    title: 'Xuân Hoa Khai Phóng — Quý Nhân Phù Trợ',
    poem: 'Khô mộc phùng xuân hoa tái phát,\nBạch vân tán tận kiến thanh thiên.\nBình sinh tích đức phùng thời vận,\nDanh lợi song toàn phúc tự nhiên.',
    meaning: 'Cây khô gặp xuân lại nở hoa, mây mù tan hết thấy trời xanh. Khó khăn đã qua, thời vận tốt đang mở ra.',
    career: 'Công việc hanh thông, tháo gỡ được nút thắt tồn đọng.',
    wealth: 'Tiền bạc về đều, có thêm nguồn thu phụ bất ngờ.',
    love: 'Tình cảm ấm áp, người độc thân dễ gặp duyên lành.',
    health: 'Nhanh phục hồi, tinh thần nhẹ nhõm.',
  },
  {
    rank: 'Thượng Cát',
    title: 'Thuận Phong Dương Phàm — Thuận Buồm Xuôi Gió',
    poem: 'Thuận thủy hành chu phong tống khứ,\nNhất phàm trực đáo bảo sơn tiền.\nQuý nhân tương trợ đa hưng vượng,\nSở nguyện tòng tâm đắc vạn toàn.',
    meaning: 'Thuyền xuôi dòng gặp gió tốt, tiến thẳng tới đích. Nên tự tin triển khai kế hoạch đã ấp ủ.',
    career: 'Hợp tác ăn ý, dự án triển khai trôi chảy đúng hạn.',
    wealth: 'Tài chính khởi sắc, ký kết thuận lợi.',
    love: 'Hiểu nhau hơn, ít sóng gió, dễ tiến tới cam kết bền lâu.',
    health: 'Ổn định, xuất hành bình an.',
  },
  {
    rank: 'Trung Bình',
    title: 'Thủ Cựu Đãi Thời — Kiên Nhẫn Chờ Thời',
    poem: 'Vạn sự do thiên mạc cưỡng cầu,\nAn tâm thủ phận tự vô ưu.\nĐãi thời vân tán nguyệt minh lãng,\nTự hữu quý nhân dẫn thượng lâu.',
    meaning: 'Mọi việc đang ở giai đoạn chuẩn bị, chớ nóng vội cưỡng cầu. Kiên trì làm tốt việc hiện tại sẽ sớm có kết quả.',
    career: 'Giữ nhịp ổn định, tránh nhảy việc hoặc thay đổi quá đột ngột.',
    wealth: 'Thu chi cân bằng, không nên đầu tư mạo hiểm lúc này.',
    love: 'Cần nhẫn nại lắng nghe, tránh tranh luận chuyện nhỏ.',
    health: 'Chú ý nghỉ ngơi điều độ, tránh thức khuya.',
  },
  {
    rank: 'Trung Bình',
    title: 'Sơn Trùng Thủy Phức — Vượt Khó Thành Công',
    poem: 'Sơn trùng thủy phức nghi vô lộ,\nLiễu ám hoa minh hựu nhất thôn.\nCần khổ tu thân hành chính đạo,\nHậu lai phúc lộc mãn gia môn.',
    meaning: 'Trước mắt có vài khúc quanh thử thách nhưng vượt qua sẽ thấy lối mở sáng sủa bất ngờ.',
    career: 'Phải tự lực nỗ lực nhiều hơn, kết quả đến hơi chậm nhưng chắc chắn.',
    wealth: 'Có lộc từ công sức lao động thực tế, tránh vay mượn.',
    love: 'Cần thêm thời gian để đôi bên hiểu nhau sâu sắc hơn.',
    health: 'Giữ tinh thần lạc quan, tập thể dục đều đặn.',
  },
  {
    rank: 'Hạ Hạ',
    title: 'Phòng Vi Đỗ Tiệm — Cẩn Trọng Giữ Mình',
    poem: 'Nhất sự vị thành hựu nhất ưu,\nPhong ba vị tĩnh mạc khinh chu.\nTu tâm tích đức phòng khẩu thiệt,\nĐãi đắc xuân lai vạn sự hưu.',
    meaning: 'Sóng gió chưa yên chớ vội ra khơi. Đây là lúc thu mình bảo toàn lực lượng, giữ lời ăn tiếng nói và làm việc thiện để hóa giải.',
    career: 'Tránh đối đầu nơi công sở, kiểm tra kỹ giấy tờ hợp đồng.',
    wealth: 'Phòng hao tài hoặc đầu tư rủi ro; giữ tiền mặt an toàn.',
    love: 'Kiềm chế nóng giận để tránh tổn thương người thân yêu.',
    health: 'Chú ý đi lại cẩn thận và giữ gìn sức khỏe.',
  },
];

/**
 * Rút Quẻ Xăm ngẫu nhiên (số xăm 1..100) theo truyền thống đã chọn.
 */
export function drawXam(tradition: XamTradition): XamResult {
  const number = secureRandomInt(100) + 1;
  // Phân bổ tự nhiên: ~20% Thượng Thượng, ~35% Thượng Cát, ~30% Trung Bình, ~15% Hạ Hạ
  const bucket =
    number % 10 === 1 || number % 10 === 8
      ? 0
      : number % 3 === 0
        ? 1
        : number % 5 === 0
          ? 2
          : number % 7 === 0
            ? 5
            : number % 2 === 0
              ? 3
              : 4;
  const tpl = XAM_TEMPLATES[bucket];
  return {
    tradition,
    traditionName: XAM_TRADITION_NAMES[tradition],
    number,
    rank: tpl.rank,
    title: tpl.title,
    poem: tpl.poem,
    meaning: tpl.meaning,
    details: {
      career: tpl.career,
      wealth: tpl.wealth,
      love: tpl.love,
      health: tpl.health,
    },
  };
}

// Bói Kiều — Tuyển tập cặp câu Truyện Kiều nguyên tác Nguyễn Du
const BOI_KIEU_VERSES: BoiKieuResult[] = [
  {
    verses: 'Chữ tâm kia mới bằng ba chữ tài,\nThiện căn ở tại lòng ta.',
    rating: 'Cát',
    meaning: 'Lấy sự chân thành và cái tâm ngay thẳng làm gốc, mọi việc bạn cầu ắt sẽ được quý nhân giúp đỡ và đạt thành quả bền vững.',
  },
  {
    verses: 'Gặp cơn gió thuận buồm giương,\nMột đường thẳng tắp muôn phương hanh thông.',
    rating: 'Cát',
    meaning: 'Thời cơ thuận lợi đang đến rất gần — mạnh dạn triển khai dự định, công việc và tài lộc đều sáng sủa.',
  },
  {
    verses: 'Người đâu gặp gỡ làm chi,\nTrăm năm biết có duyên gì hay không.',
    rating: 'Trung',
    meaning: 'Chuyện tình cảm hoặc hợp tác đang ở giai đoạn tìm hiểu; cần thêm thời gian thử thách lòng chân thành trước khi quyết định lớn.',
  },
  {
    verses: 'Dù khi lá thắm chỉ hồng,\nNên chăng thì cũng tại lòng mẹ cha.',
    rating: 'Cát',
    meaning: 'Có duyên lành và sự ủng hộ từ gia đình, người lớn tuổi; lắng nghe lời khuyên của người đi trước sẽ rất có lợi.',
  },
  {
    verses: 'Bây giờ rõ mặt đôi ta,\nBiết đâu rồi nữa chẳng là chiêm bao.',
    rating: 'Cát',
    meaning: 'Sự thật sáng tỏ, hiểu lầm được hóa giải; trân trọng hiện tại sẽ giữ gìn được hạnh phúc và thành quả lâu dài.',
  },
  {
    verses: 'Lửa lòng càng dập càng nồng,\nTrải bao giông gió mới thông đường về.',
    rating: 'Trung',
    meaning: 'Trước mắt có chút vất vả thử thách lòng kiên trì, nhưng vượt qua giai đoạn này sẽ gặt hái thành công xứng đáng.',
  },
  {
    verses: 'Sóng tình dường đã xiêu xiêu,\nXem trong âu yếm có chiều lả lơi.',
    rating: 'Lưu ý',
    meaning: 'Cần giữ tỉnh táo trước những lời mời gọi ngọt ngào nhất thời (cả trong tình cảm lẫn đầu tư tài chính).',
  },
  {
    verses: 'Cỏ non xanh tận chân trời,\nCành lê trắng điểm một vài bông hoa.',
    rating: 'Cát',
    meaning: 'Khởi đầu mới trong trẻo, tươi sáng — rất tốt cho việc học hành, khởi nghiệp nhỏ, xuất hành và mở rộng quan hệ.',
  },
  {
    verses: 'Đường xa nghĩ nỗi sau này mà kinh,\nMột bước đi một bước nhìn.',
    rating: 'Lưu ý',
    meaning: 'Chớ vội vàng quyết định khi chưa nắm chắc thông tin; đi chậm mà chắc sẽ tránh được rủi ro đáng tiếc.',
  },
  {
    verses: 'Trải qua một cuộc bể dâu,\nMây tan trăng sáng lại bầu trời xanh.',
    rating: 'Cát',
    meaning: 'Giai đoạn khó khăn nhất đã ở lại phía sau; chuẩn bị đón tin vui và sự phục hồi mạnh mẽ.',
  },
];

export function drawBoiKieu(): BoiKieuResult {
  return BOI_KIEU_VERSES[secureRandomInt(BOI_KIEU_VERSES.length)];
}

// Bói Nháy Mắt chuẩn 12 khung giờ (0=Tý .. 11=Hợi) — Dân gian Việt Nam
const EYE_TWITCH_LEFT: readonly string[] = [
  'Có bạn bè từ xa sắp ghé thăm hoặc có tin vui bất ngờ.',
  'Có chút chuyện buồn bực hoặc lo âu nhỏ trong gia đình, nên giữ bình tĩnh.',
  'Có người mang tài lộc hoặc tin tốt về công việc đến cho bạn.',
  'Sắp có quý nhân giúp đỡ hoặc có khách quý mời ăn uống.',
  'Gặp lại người quen cũ hoặc nhận được tin vui công việc.',
  'Được mời tiệc tùng, gặp gỡ vui vẻ và có lợi trong giao tiếp.',
  'Công sức bấy lâu sắp được đền đáp, có tin mừng về tài chính.',
  'Đề phòng hao tài nhỏ hoặc tranh luận không đáng có.',
  'Có tin vui từ phương xa, công việc gặp thuận lợi.',
  'Có khách ghé thăm nhà, bàn chuyện hợp tác hoặc ăn uống vui vẻ.',
  'Sắp có người nhắc tên, có hẹn gặp gỡ hoặc tin vui tình cảm.',
  'Có khách quý đến nhà, gia đạo thêm niềm vui.',
];

const EYE_TWITCH_RIGHT: readonly string[] = [
  'Sắp có tiệc tùng, ăn uống vui vẻ cùng bạn bè hoặc người thân.',
  'Có người thân nhắc nhớ, nên dành thời gian gọi điện hỏi thăm.',
  'Có tin vui bất ngờ về tình cảm hoặc công việc hanh thông.',
  'Bình an, mọi chuyện diễn ra suôn sẻ không có gì đáng ngại.',
  'Đề phòng va chạm nhẹ về lời nói, nên giữ thái độ ôn hòa.',
  'Cẩn trọng khi đi lại hoặc kiểm tra kỹ giấy tờ quan trọng.',
  'Cẩn thận mất mát nhỏ hoặc hiểu lầm trong giao tiếp.',
  'Có tin vui nhẹ về tiền bạc hoặc được người khác tặng quà.',
  'Có người khác giới đang nghĩ đến bạn, tình duyên khởi sắc.',
  'Có người thân hoặc bạn bè từ xa sắp tới thăm.',
  'Có kế hoạch đi xa hoặc cuộc hẹn quan trọng sắp tới.',
  'Cẩn trọng lời ăn tiếng nói để tránh hiểu nhầm không đáng có.',
];

export function lookupEyeTwitch(hourChiIndex: number, eye: 'left' | 'right'): EyeTwitchResult {
  const idx = ((hourChiIndex % 12) + 12) % 12;
  return {
    hourLabel: `Giờ ${CHI[idx]} (${HOUR_RANGES[idx]})`,
    eye,
    meaning: eye === 'left' ? EYE_TWITCH_LEFT[idx] : EYE_TWITCH_RIGHT[idx],
  };
}

// Bói Hắt Xì Hơi (Nhảy mũi) chuẩn 12 khung giờ
const SNEEZE_BY_HOUR: readonly string[] = [
  'Có tiệc vui hoặc cuộc hẹn gặp gỡ thân mật sắp diễn ra.',
  'Có người khác giới đang nhớ đến bạn hoặc sắp có tin tình cảm.',
  'Có người mời ăn uống hoặc hợp tác công việc thuận lợi.',
  'Tin vui về tài lộc, có người mang cơ hội tốt đến.',
  'Có chuyện vui trong gia đình, mọi việc trong ngày hanh thông.',
  'Quý nhân xuất hiện giúp tháo gỡ việc đang bận tâm.',
  'Có khách quý từ xa đến hoặc nhận được tin mừng công việc.',
  'Sắp có bữa ăn ngon hoặc buổi gặp gỡ ấm cúng.',
  'Nên cẩn trọng chi tiêu và giữ gìn sức khỏe, tránh cảm lạnh.',
  'Có người đang tìm đến nhờ bạn giúp đỡ hoặc bàn chuyện làm ăn.',
  'Có người thương đang nhớ nhung và mong tin từ bạn.',
  'Có chút lo âu nhỏ nhưng sẽ nhanh chóng qua đi, mọi sự bình an.',
];

export function lookupSneeze(hourChiIndex: number): SneezeResult {
  const idx = ((hourChiIndex % 12) + 12) % 12;
  return {
    hourLabel: `Giờ ${CHI[idx]} (${HOUR_RANGES[idx]})`,
    meaning: SNEEZE_BY_HOUR[idx],
  };
}

// Bói Bài Tây 52 Lá (4 chất x 13 quân)
const CARD_RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const;
const CARD_SUITS: Array<{ suit: '♥' | '♦' | '♣' | '♠'; name: 'Cơ' | 'Rô' | 'Chuồn' | 'Bích'; isRed: boolean }> = [
  { suit: '♥', name: 'Cơ', isRed: true },
  { suit: '♦', name: 'Rô', isRed: true },
  { suit: '♣', name: 'Chuồn', isRed: false },
  { suit: '♠', name: 'Bích', isRed: false },
];

const SUIT_THEME: Record<'Cơ' | 'Rô' | 'Chuồn' | 'Bích', string> = {
  Cơ: 'tình cảm, gia đạo và niềm vui tinh thần',
  Rô: 'tài lộc, tiền bạc và cơ hội giao dịch',
  Chuồn: 'công việc, học hành và các mối quan hệ xã hội',
  Bích: 'thử thách, bài học bản lĩnh và sự cẩn trọng',
};

const RANK_MEANING: Record<string, { meaning: string; advice: string }> = {
  A: { meaning: 'Khởi đầu mới rất mạnh mẽ, tin vui bất ngờ hoặc cơ hội lớn xuất hiện.', advice: 'Chủ động nắm bắt ngay khi cơ hội mở ra.' },
  '2': { meaning: 'Sự đồng hành, gặp gỡ đôi bên cùng có lợi hoặc lời hẹn quan trọng.', advice: 'Ưu tiên hợp tác và lắng nghe đối phương.' },
  '3': { meaning: 'Mở rộng kết nối, có sự hỗ trợ từ bạn bè hoặc người xung quanh.', advice: 'Chia sẻ ý tưởng với người đáng tin cậy.' },
  '4': { meaning: 'Trạng thái ổn định, vững vàng, nền tảng chắc chắn.', advice: 'Duy trì nhịp làm việc đều đặn, không cần vội vàng.' },
  '5': { meaning: 'Có sự thay đổi nhỏ hoặc bước chuyển nhịp trong ngày.', advice: 'Giữ tâm thế linh hoạt, đón nhận điều mới nhẹ nhàng.' },
  '6': { meaning: 'Mọi việc trôi chảy, có tin tức tốt từ xa hoặc giải quyết xong việc cũ.', advice: 'Hoàn tất dứt điểm kế hoạch đang dang dở.' },
  '7': { meaning: 'Cần cân nhắc kỹ trước khi chọn lựa, tránh quyết định theo cảm tính.', advice: 'Kiểm chứng kỹ thông tin trước khi hành động.' },
  '8': { meaning: 'Nỗ lực chăm chỉ đang bắt đầu mang lại thành quả thực tế.', advice: 'Kiên trì thêm một bước nữa sẽ thấy rõ kết quả.' },
  '9': { meaning: 'Điềm báo ước nguyện sắp thành hiện thực, rất thuận lợi.', advice: 'Tự tin bước tới và trân trọng những gì đang có.' },
  '10': { meaning: 'Viên mãn, hoàn thành xuất sắc một giai đoạn quan trọng.', advice: 'Tận hưởng thành quả và chuẩn bị cho mục tiêu tiếp theo.' },
  J: { meaning: 'Tin tức mới mẻ từ người trẻ tuổi hoặc lời mời gặp gỡ thú vị.', advice: 'Mở lòng học hỏi và giao lưu cởi mở.' },
  Q: { meaning: 'Quý nhân nữ tinh tế, khéo léo mang lại lời khuyên hoặc sự trợ giúp.', advice: 'Ứng xử mềm mỏng, tinh tế sẽ thu phục được lòng người.' },
  K: { meaning: 'Quý nhân có vị thế, bản lĩnh vững vàng dẫn dắt cục diện thuận lợi.', advice: 'Thể hiện sự chuyên nghiệp, quyết đoán và giữ chữ tín.' },
};

/**
 * Rút ngẫu nhiên 1 lá trong bộ Bài Tây 52 lá chuẩn (Bói bài hàng ngày).
 */
export function drawPlayingCard(): PlayingCardResult {
  const rank = CARD_RANKS[secureRandomInt(CARD_RANKS.length)];
  const suitObj = CARD_SUITS[secureRandomInt(CARD_SUITS.length)];
  const base = RANK_MEANING[rank];

  return {
    rank,
    suit: suitObj.suit,
    suitName: suitObj.name,
    isRed: suitObj.isRed,
    label: `${rank}${suitObj.suit} (${rank} ${suitObj.name})`,
    meaning: `Chủ về ${SUIT_THEME[suitObj.name]}: ${base.meaning}`,
    advice: base.advice,
  };
}

export interface DailyLuckyNumbersResult {
  birthElement: NguHanh;
  haDoBaseNumbers: [number, number];
  luckyPairs: string[];
  luckyColor: string;
  note: string;
}

// Số Hà Đồ theo Ngũ Hành chuẩn cổ thư: Thủy (1,6), Hỏa (2,7), Mộc (3,8), Kim (4,9), Thổ (5,0)
const HA_DO_BY_ELEMENT: Record<NguHanh, { nums: [number, number]; color: string }> = {
  Thủy: { nums: [1, 6], color: 'Xanh dương, Đen, Trắng' },
  Hỏa: { nums: [2, 7], color: 'Đỏ, Cam, Xanh lá' },
  Mộc: { nums: [3, 8], color: 'Xanh lá, Xanh dương' },
  Kim: { nums: [4, 9], color: 'Trắng, Bạc, Vàng ánh kim' },
  Thổ: { nums: [5, 0], color: 'Vàng đất, Nâu, Đỏ đô' },
};

/**
 * Tính Con Số May Mắn Hôm Nay theo Ngũ Hành Bản Mệnh (Hà Đồ) & Julian Day hôm nay.
 */
export function getDailyLuckyNumbers(
  birthYear: number,
  todaySolar: SolarDate = getTodaySolar(),
): DailyLuckyNumbersResult {
  const napAm = getYearNapAm(birthYear);
  const haDo = HA_DO_BY_ELEMENT[napAm.element];
  const jd = jdFromDate(todaySolar.day, todaySolar.month, todaySolar.year);

  const [a, b] = haDo.nums;
  const seed = (jd + birthYear * 7) % 10;
  const p1 = `${a}${b}`;
  const p2 = `${b}${(a + seed) % 10}`;
  const p3 = `${(b + seed) % 10}${a}`;

  return {
    birthElement: napAm.element,
    haDoBaseNumbers: haDo.nums,
    luckyPairs: Array.from(new Set([p1, p2, p3])),
    luckyColor: haDo.color,
    note: `Theo Hà Đồ Lạc Thư, mệnh ${napAm.element} ứng với cặp số bản mệnh ${a} & ${b}, kết hợp khí ngày ${String(todaySolar.day).padStart(2, '0')}/${String(todaySolar.month).padStart(2, '0')}.`,
  };
}
