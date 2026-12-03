export interface TarotCard {
  id: number;
  numeral: string;
  name: string;
  vietnameseName: string;
  symbol: string;
  uprightKeywords: string[];
  uprightMeaning: string;
  reversedKeywords: string[];
  reversedMeaning: string;
}

export interface DrawnTarotCard {
  card: TarotCard;
  isReversed: boolean;
  positionLabel: string;
  aspects: {
    love: string;
    career: string;
    advice: string;
  };
}

export const MAJOR_ARCANA: TarotCard[] = [
  {
    id: 0,
    numeral: '0',
    name: 'The Fool',
    vietnameseName: 'Kẻ Khờ',
    symbol: '🌅',
    uprightKeywords: ['Khởi đầu mới', 'Tự do', 'Niềm tin', 'Phiêu lưu'],
    uprightMeaning: 'Một hành trình mới đầy hứa hẹn đang mở ra. Hãy tin tưởng bước tới với tâm thế cởi mở.',
    reversedKeywords: ['Thiếu chuẩn bị', 'Liều lĩnh', 'Do dự'],
    reversedMeaning: 'Cần kiểm tra kỹ rủi ro trước khi nhảy vọt, tránh hành động bốc đồng hoặc sợ hãi quá mức.',
  },
  {
    id: 1,
    numeral: 'I',
    name: 'The Magician',
    vietnameseName: 'Nhà Ảo Thuật',
    symbol: '✨',
    uprightKeywords: ['Năng lực', 'Chủ động', 'Sáng tạo', 'Hiện thực hóa'],
    uprightMeaning: 'Bạn đã có đủ công cụ và tài năng trong tay — hãy tập trung hành động để biến ý tưởng thành hiện thực.',
    reversedKeywords: ['Phân tán', 'Chưa tự tin', 'Thiếu rõ ràng'],
    reversedMeaning: 'Tiềm năng đang bị lãng phí hoặc có thông tin chưa minh bạch; cần tập trung lại mục tiêu chính.',
  },
  {
    id: 2,
    numeral: 'II',
    name: 'The High Priestess',
    vietnameseName: 'Nữ Tu Tối Cao',
    symbol: '🌙',
    uprightKeywords: ['Trực giác', 'Bí ẩn', 'Nội tâm', 'Sáng suốt'],
    uprightMeaning: 'Câu trả lời nằm bên trong bạn. Hãy lắng nghe trực giác và quan sát tĩnh lặng trước khi hành động.',
    reversedKeywords: ['Bỏ qua trực giác', 'Bí mật lộ diện', 'Bối rối'],
    reversedMeaning: 'Bạn đang bị tiếng ồn bên ngoài chi phối; hãy chậm lại để nghe rõ cảm nhận thật của mình.',
  },
  {
    id: 3,
    numeral: 'III',
    name: 'The Empress',
    vietnameseName: 'Nữ Hoàng',
    symbol: '🌸',
    uprightKeywords: ['Trù phú', 'Yêu thương', 'Sáng tạo', 'Nuôi dưỡng'],
    uprightMeaning: 'Giai đoạn nở rộ về tình cảm, sáng tạo và tài lộc. Hãy chăm sóc bản thân và tận hưởng cuộc sống.',
    reversedKeywords: ['Quá bao bọc', 'Cạn năng lượng', 'Trì trệ'],
    reversedMeaning: 'Đừng quên chăm sóc chính mình trước khi lo cho người khác; khơi lại nguồn cảm hứng sáng tạo.',
  },
  {
    id: 4,
    numeral: 'IV',
    name: 'The Emperor',
    vietnameseName: 'Hoàng Đế',
    symbol: '👑',
    uprightKeywords: ['Kỷ luật', 'Ổn định', 'Lãnh đạo', 'Cấu trúc'],
    uprightMeaning: 'Lập kế hoạch chặt chẽ, giữ vững nguyên tắc và bản lĩnh sẽ giúp bạn làm chủ tình huống.',
    reversedKeywords: ['Cứng nhắc', 'Kiểm soát quá mức', 'Thiếu kỷ luật'],
    reversedMeaning: 'Cần cân bằng giữa sự quyết đoán và linh hoạt, tránh bảo thủ gây áp lực cho xung quanh.',
  },
  {
    id: 5,
    numeral: 'V',
    name: 'The Hierophant',
    vietnameseName: 'Giáo Hoàng',
    symbol: '📜',
    uprightKeywords: ['Truyền thống', 'Học hỏi', 'Cố vấn', 'Cam kết'],
    uprightMeaning: 'Học hỏi từ người có kinh nghiệm, tôn trọng giá trị bền vững và giữ vững đạo đức nghề nghiệp.',
    reversedKeywords: ['Phá cách', 'Đặt câu hỏi', 'Lối đi riêng'],
    reversedMeaning: 'Đã đến lúc xem xét lại những khuôn mẫu cũ không còn phù hợp để tìm cách tiếp cận mới.',
  },
  {
    id: 6,
    numeral: 'VI',
    name: 'The Lovers',
    vietnameseName: 'Đôi Tình Nhân',
    symbol: '💞',
    uprightKeywords: ['Hòa hợp', 'Lựa chọn bằng trái tim', 'Gắn kết'],
    uprightMeaning: 'Sự đồng điệu sâu sắc trong tình yêu hoặc hợp tác, đi kèm một lựa chọn quan trọng theo giá trị thật.',
    reversedKeywords: ['Lệch nhịp', 'Do dự', 'Chưa đồng thuận'],
    reversedMeaning: 'Cần đối thoại thẳng thắn để tháo gỡ hiểu lầm và xác định rõ điều trái tim bạn thực sự muốn.',
  },
  {
    id: 7,
    numeral: 'VII',
    name: 'The Chariot',
    vietnameseName: 'Cỗ Xe Chiến Thắng',
    symbol: '🐎',
    uprightKeywords: ['Quyết tâm', 'Tiến lên', 'Chiến thắng', 'Kiểm soát'],
    uprightMeaning: 'Đà tiến mạnh mẽ! Khi bạn tập trung ý chí và kiểm soát cảm xúc, thắng lợi nằm trong tầm tay.',
    reversedKeywords: ['Mất phương hướng', 'Vội vàng', 'Chướng ngại'],
    reversedMeaning: 'Hãy điều chỉnh lại tay lái và tốc độ; đi chậm lại một nhịp để chắc chắn đúng hướng.',
  },
  {
    id: 8,
    numeral: 'VIII',
    name: 'Strength',
    vietnameseName: 'Sức Mạnh Nội Tâm',
    symbol: '🦁',
    uprightKeywords: ['Bản lĩnh', 'Kiên nhẫn', 'Lòng trắc ẩn', 'Dịu dàng'],
    uprightMeaning: 'Sức mạnh lớn nhất đến từ sự điềm tĩnh và lòng bao dung, lấy nhu thắng cương.',
    reversedKeywords: ['Tự ti', 'Mệt mỏi', 'Nóng nảy'],
    reversedMeaning: 'Bạn đang nghi ngờ bản thân hoặc cạn kiên nhẫn; hãy nghỉ ngơi để lấy lại nội lực.',
  },
  {
    id: 9,
    numeral: 'IX',
    name: 'The Hermit',
    vietnameseName: 'Ẩn Sĩ',
    symbol: '🏮',
    uprightKeywords: ['Chiêm nghiệm', 'Trí tuệ', 'Tĩnh lặng', 'Tự vấn'],
    uprightMeaning: 'Khoảng lặng cần thiết để nhìn sâu vào bên trong, tìm ra ánh sáng định hướng đúng đắn.',
    reversedKeywords: ['Cô lập', 'Trốn tránh', 'Thiếu kết nối'],
    reversedMeaning: 'Đừng khép mình quá lâu; hãy mở lòng chia sẻ với người bạn tin tưởng.',
  },
  {
    id: 10,
    numeral: 'X',
    name: 'Wheel of Fortune',
    vietnameseName: 'Bánh Xe Vận Mệnh',
    symbol: '☸️',
    uprightKeywords: ['Bước ngoặt', 'May mắn', 'Chu kỳ mới', 'Cơ hội'],
    uprightMeaning: 'Vận may đang xoay chuyển tích cực, mang đến cơ hội bất ngờ — hãy sẵn sàng đón nhận.',
    reversedKeywords: ['Chậm nhịp', 'Kháng cự thay đổi', 'Thử thách'],
    reversedMeaning: 'Mọi khó khăn chỉ là tạm thời; chấp nhận sự thay đổi giúp bạn sớm vượt qua chu kỳ trũng.',
  },
  {
    id: 11,
    numeral: 'XI',
    name: 'Justice',
    vietnameseName: 'Công Lý',
    symbol: '⚖️',
    uprightKeywords: ['Công bằng', 'Minh bạch', 'Nhân quả', 'Quyết định đúng'],
    uprightMeaning: 'Mọi sự sẽ được phân xử công minh. Hãy hành xử trung thực, rõ ràng về giấy tờ và cam kết.',
    reversedKeywords: ['Thiếu cân bằng', 'Né tránh trách nhiệm', 'Chậm trễ'],
    reversedMeaning: 'Cần nhìn nhận khách quan từ cả hai phía và rà soát kỹ các điều khoản trước khi ký kết.',
  },
  {
    id: 12,
    numeral: 'XII',
    name: 'The Hanged Man',
    vietnameseName: 'Người Treo Ngược',
    symbol: '🔄',
    uprightKeywords: ['Góc nhìn mới', 'Tạm dừng', 'Buông bỏ kiểm soát'],
    uprightMeaning: 'Đôi khi dừng lại và nhìn sự việc từ góc độ ngược lại sẽ mở ra lời giải bất ngờ.',
    reversedKeywords: ['Trì hoãn vô ích', 'Bế tắc', 'Cố chấp'],
    reversedMeaning: 'Đã đủ thời gian chờ đợi — hãy đưa ra quyết định dứt khoát thay vì chần chừ mãi.',
  },
  {
    id: 13,
    numeral: 'XIII',
    name: 'Death',
    vietnameseName: 'Sự Chuyển Hóa',
    symbol: '🦋',
    uprightKeywords: ['Khép lại chương cũ', 'Tái sinh', 'Lột xác'],
    uprightMeaning: 'Một giai đoạn cũ kết thúc tự nhiên để nhường chỗ cho sự tái sinh mạnh mẽ và tươi mới hơn.',
    reversedKeywords: ['Sợ thay đổi', 'Bám víu quá khứ', 'Chuyển đổi chậm'],
    reversedMeaning: 'Buông bỏ những gì đã hết duyên sẽ giúp bạn nhẹ nhàng bước sang trang mới.',
  },
  {
    id: 14,
    numeral: 'XIV',
    name: 'Temperance',
    vietnameseName: 'Sự Điều Độ',
    symbol: '🏺',
    uprightKeywords: ['Cân bằng', 'Hài hòa', 'Kiên nhẫn', 'Chữa lành'],
    uprightMeaning: 'Sự dung hòa khéo léo giữa các yếu tố giúp công việc và tâm hồn đạt trạng thái an yên.',
    reversedKeywords: ['Mất cân bằng', 'Thái quá', 'Nóng vội'],
    reversedMeaning: 'Hãy điều chỉnh lại nhịp sống, tránh làm việc hoặc cảm xúc quá cực đoan.',
  },
  {
    id: 15,
    numeral: 'XV',
    name: 'The Devil',
    vietnameseName: 'Cám Dỗ & Ràng Buộc',
    symbol: '⛓️',
    uprightKeywords: ['Ràng buộc', 'Cám dỗ vật chất', 'Thói quen cũ'],
    uprightMeaning: 'Nhận diện những thói quen hoặc nỗi sợ đang trói buộc bạn — chìa khóa giải thoát nằm trong tay bạn.',
    reversedKeywords: ['Giải phóng', 'Tỉnh thức', 'Lấy lại quyền chủ động'],
    reversedMeaning: 'Bạn đang dần thoát khỏi áp lực hoặc mối quan hệ độc hại để lấy lại tự do.',
  },
  {
    id: 16,
    numeral: 'XVI',
    name: 'The Tower',
    vietnameseName: 'Tòa Tháp',
    symbol: '⚡',
    uprightKeywords: ['Thay đổi đột ngột', 'Sự thật phơi bày', 'Phá cũ xây mới'],
    uprightMeaning: 'Biến cố bất ngờ giúp loại bỏ nền tảng yếu kém để bạn xây dựng lại vững chắc hơn.',
    reversedKeywords: ['Tránh được va chạm lớn', 'Thay đổi âm thầm'],
    reversedMeaning: 'Cơn bão đã dịu nhẹ hơn; chủ động thay đổi sớm sẽ tránh được xáo trộn ngoài ý muốn.',
  },
  {
    id: 17,
    numeral: 'XVII',
    name: 'The Star',
    vietnameseName: 'Ngôi Sao Hy Vọng',
    symbol: '⭐',
    uprightKeywords: ['Hy vọng', 'Chữa lành', 'Cảm hứng', 'Bình an'],
    uprightMeaning: 'Ánh sáng hy vọng và sự bình an đang lan tỏa. Niềm tin và nỗ lực của bạn sẽ được đền đáp.',
    reversedKeywords: ['Mất niềm tin tạm thời', 'Mệt mỏi tinh thần'],
    reversedMeaning: 'Đừng đánh mất hy vọng — hãy quay về nuôi dưỡng niềm vui giản dị mỗi ngày.',
  },
  {
    id: 18,
    numeral: 'XVIII',
    name: 'The Moon',
    vietnameseName: 'Mặt Trăng',
    symbol: '🌕',
    uprightKeywords: ['Tiềm thức', 'Mơ hồ', 'Nhạy cảm', 'Cần xác minh'],
    uprightMeaning: 'Chưa phải mọi thứ đều rõ ràng như vẻ bề ngoài; hãy kiểm chứng thông tin và tin vào cảm giác sâu bên trong.',
    reversedKeywords: ['Sương tan', 'Sự thật sáng tỏ', 'Giải tỏa lo âu'],
    reversedMeaning: 'Những nghi ngờ và hiểu lầm đang dần được làm sáng tỏ, tâm trí bạn sẽ nhẹ nhõm hơn.',
  },
  {
    id: 19,
    numeral: 'XIX',
    name: 'The Sun',
    vietnameseName: 'Mặt Trời',
    symbol: '☀️',
    uprightKeywords: ['Thành công', 'Niềm vui', 'Rạng rỡ', 'Minh bạch'],
    uprightMeaning: 'Lá bài đại cát! Niềm vui, sức khỏe, thành công và sự rõ ràng đang mỉm cười với bạn.',
    reversedKeywords: ['Thành công đến muộn hơn chút', 'Cần lạc quan hơn'],
    reversedMeaning: 'Kết quả vẫn tích cực nhưng bạn cần giải tỏa sự cầu toàn để tận hưởng niềm vui trọn vẹn.',
  },
  {
    id: 20,
    numeral: 'XX',
    name: 'Judgement',
    vietnameseName: 'Sự Thức Tỉnh',
    symbol: '🎺',
    uprightKeywords: ['Bước ngoặt lớn', 'Đánh giá lại', 'Kêu gọi sứ mệnh'],
    uprightMeaning: 'Thời điểm nhìn lại hành trình đã qua, tha thứ cho bản thân và bước lên một tầm cao mới.',
    reversedKeywords: ['Tự trách mình', 'Ngại đổi mới', 'Chần chừ'],
    reversedMeaning: 'Hãy ngừng phán xét quá khắt khe với chính mình để lắng nghe cơ hội đang gọi tên bạn.',
  },
  {
    id: 21,
    numeral: 'XXI',
    name: 'The World',
    vietnameseName: 'Thế Giới Viên Mãn',
    symbol: '🌍',
    uprightKeywords: ['Hoàn thành', 'Viên mãn', 'Thành tựu', 'Mở rộng'],
    uprightMeaning: 'Một chu kỳ lớn khép lại trọn vẹn và thành công rực rỡ — sẵn sàng đón chân trời mới.',
    reversedKeywords: ['Sắp về đích', 'Còn một bước cuối'],
    reversedMeaning: 'Bạn đã ở rất gần đích rồi; hãy hoàn tất nốt chi tiết còn dang dở để khép lại trọn vẹn.',
  },
];

function secureRandomInt(maxExclusive: number): number {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

function buildTarotAspects(card: TarotCard, isReversed: boolean): DrawnTarotCard['aspects'] {
  if (!isReversed) {
    return {
      love: `Năng lượng "${card.uprightKeywords[0]}" đang dẫn dắt chuyện tình cảm — chân thành và cởi mở sẽ giúp gắn kết sâu sắc hơn.`,
      career: `Thuận lợi phát huy tinh thần "${card.uprightKeywords.slice(0, 2).join(' & ')}" trong công việc, tài chính có tín hiệu tích cực.`,
      advice: `Hãy chủ động nắm bắt thông điệp của lá ${card.vietnameseName} (Xuôi): tập trung vào mục tiêu cốt lõi và hành động dứt khoát.`,
    };
  }
  return {
    love: `Xuất hiện dấu hiệu "${card.reversedKeywords[0]}" trong mối quan hệ — nên lắng nghe chậm lại và tháo gỡ hiểu lầm nhẹ nhàng.`,
    career: `Cần rà soát kỹ kế hoạch, tránh để trạng thái "${card.reversedKeywords.slice(0, 2).join(' / ')}" làm chậm tiến độ.`,
    advice: `Thông điệp lá ${card.vietnameseName} (Ngược): quay về củng cố nội lực, điều chỉnh nhịp độ trước khi ra quyết định lớn.`,
  };
}

/**
 * Xáo bài Fisher-Yates chuẩn mật mã và rút các lá không trùng lặp (có xét Xuôi / Ngược).
 */
export function drawTarotSpread(
  mode: 'single' | 'three-time' | 'three-life' | 'five-cross',
): DrawnTarotCard[] {
  const deck = [...MAJOR_ARCANA];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  const labels =
    mode === 'single'
      ? ['Thông điệp cốt lõi']
      : mode === 'three-time'
        ? ['Quá khứ', 'Hiện tại', 'Tương lai']
        : mode === 'three-life'
          ? ['Tình cảm / Quan hệ', 'Công việc / Tài chính', 'Lời khuyên cốt lõi']
          : ['Hiện tại', 'Thử thách', 'Gốc rễ vấn đề', 'Tiềm năng / Quý nhân', 'Kết quả dự báo'];

  return labels.map((positionLabel, idx) => {
    const card = deck[idx];
    const isReversed = secureRandomInt(100) < 35;
    return {
      card,
      isReversed,
      positionLabel,
      aspects: buildTarotAspects(card, isReversed),
    };
  });
}
