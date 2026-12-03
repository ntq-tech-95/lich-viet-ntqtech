import { getBatTrachKua, type BatTrachInfo, type Gender } from '../lunar/horoscope';

export type LuBanRulerType = '52.2' | '42.9' | '38.8';

export interface LuBanCungResult {
  rulerType: LuBanRulerType;
  rulerName: string;
  lengthCm: number;
  majorCung: string;
  minorCung: string;
  isGood: boolean;
  meaning: string;
}

interface MajorCungDef {
  name: string;
  isGood: boolean;
  meaning: string;
  minors: [string, string, string, string] | [string, string, string, string, string];
}

// 1. Thước Lỗ Ban 52.2cm (Thông Thủy: cửa đi, cửa sổ, giếng trời, ô thoáng) — 8 cung lớn x 5 cung nhỏ
const RULER_52_2: MajorCungDef[] = [
  { name: 'Quý Nhân', isGood: true, meaning: 'Gặp quý nhân giúp đỡ, gia cảnh khả quan, con cái thông minh hiếu thảo.', minors: ['Quyền Lộc', 'Trung Tín', 'Tác Quan', 'Phát Đạt', 'Thông Minh'] },
  { name: 'Hiểm Họa', isGood: false, meaning: 'Dễ gặp chuyện không may, hao tán tài sản, gia đạo bất an.', minors: ['Án Thành', 'Hỗn Nhân', 'Thất Hiếu', 'Tai Họa', 'Trường Bệnh'] },
  { name: 'Thiên Tai', isGood: false, meaning: 'Phòng ốm đau, tai nạn bất ngờ, mất mát tiền của.', minors: ['Hoàn Tử', 'Quan Tài', 'Thân Tàn', 'Thất Tài', 'Hệ Quả'] },
  { name: 'Thiên Tài', isGood: true, meaning: 'Lộc trời ban, kinh doanh phát đạt, con cháu hiếu thảo hiển đạt.', minors: ['Thi Thơ', 'Văn Học', 'Thanh Quý', 'Tác Lộc', 'Thiên Lộc'] },
  { name: 'Nhân Lộc', isGood: true, meaning: 'Gia đình sung túc, công danh thăng tiến, con cái thành đạt.', minors: ['Trí Tồn', 'Phú Quý', 'Tiến Bửu', 'Thập Thiện', 'Văn Chương'] },
  { name: 'Cô Độc', isGood: false, meaning: 'Hao người tốn của, gia đạo lạnh lẽo, dễ sinh bất hòa.', minors: ['Bạc Nghịch', 'Vô Vọng', 'Ly Tán', 'Tửu Thực', 'Dâm Dục'] },
  { name: 'Thiên Tặc', isGood: false, meaning: 'Đề phòng trộm cắp, kiện tụng, bệnh tật bất ngờ.', minors: ['Phong Bệnh', 'Chiêu Ôn', 'Ôn Tài', 'Ngục Tù', 'Quang Tài'] },
  { name: 'Tể Tướng', isGood: true, meaning: 'Đại cát: hanh thông mọi mặt, sinh quý tử, tài lộc dồi dào.', minors: ['Đại Tài', 'Thi Thơ', 'Hoạch Tài', 'Hiếu Tử', 'Quý Nhân'] },
];

// 2. Thước Lỗ Ban 42.9cm (Dương Trạch: bếp, bậc thang, giường, tủ, bàn ghế) — 8 cung lớn x 4 cung nhỏ
const RULER_42_9: MajorCungDef[] = [
  { name: 'Tài', isGood: true, meaning: 'Tiền bạc dồi dào, có phúc có lộc, kinh doanh thuận lợi.', minors: ['Tài Đức', 'Bảo Khố', 'Lục Hợp', 'Nghênh Phúc'] },
  { name: 'Bệnh', isGood: false, meaning: 'Dễ ốm đau, hao tài, gặp chuyện thị phi kiện tụng.', minors: ['Thoái Tài', 'Công Sự', 'Lao Chấp', 'Cô Quả'] },
  { name: 'Ly', isGood: false, meaning: 'Gia đạo dễ chia cắt, tiền tài hao hụt, gặp tiểu nhân.', minors: ['Trường Khố', 'Kiếp Tài', 'Quan Quỷ', 'Thất Thoát'] },
  { name: 'Nghĩa', isGood: true, meaning: 'Thêm con thêm phúc, gia đình hòa thuận, gặp nhiều may mắn.', minors: ['Thêm Đinh', 'Ích Lợi', 'Quý Tử', 'Đại Cát'] },
  { name: 'Quan', isGood: true, meaning: 'Công danh rộng mở, đỗ đạt, giàu sang phú quý.', minors: ['Thuận Khoa', 'Hoành Tài', 'Tiến Ích', 'Phú Quý'] },
  { name: 'Nạn (Kiếp)', isGood: false, meaning: 'Dễ gặp trắc trở, mất mát, lo âu kéo dài.', minors: ['Tử Biệt', 'Thoái Khẩu', 'Ly Hương', 'Tài Thất'] },
  { name: 'Hại', isGood: false, meaning: 'Phòng tai họa, bệnh tật, tranh chấp không đáng có.', minors: ['Tai Chí', 'Tử Tuyệt', 'Bệnh Lâm', 'Khẩu Thiệt'] },
  { name: 'Bản (Mạng)', isGood: true, meaning: 'Tài lộc vững bền, thi cử đỗ đạt, mọi việc hanh thông.', minors: ['Tài Chí', 'Đăng Khoa', 'Tiến Bảo', 'Hưng Vượng'] },
];

// 3. Thước Lỗ Ban 38.8cm (Âm Phần: bàn thờ, tủ thờ, khung ảnh thờ, mộ phần) — 10 cung lớn x 4 cung nhỏ
const RULER_38_8: MajorCungDef[] = [
  { name: 'Đinh', isGood: true, meaning: 'Phúc đức, con cháu đông vui, thi cử đỗ đạt, tiền tài tụ hội.', minors: ['Phúc Tinh', 'Cập Đệ', 'Tài Vượng', 'Đăng Khoa'] },
  { name: 'Hại', isGood: false, meaning: 'Phòng khẩu thiệt, bệnh tật, hao tán của cải.', minors: ['Khẩu Thiệt', 'Lâm Bệnh', 'Tử Tuyệt', 'Tai Chí'] },
  { name: 'Vượng', isGood: true, meaning: 'Đại cát: gia đạo hưng thịnh, thêm phúc thêm tài lộc.', minors: ['Thiên Đức', 'Hỷ Sự', 'Tiến Bảo', 'Nạp Phúc'] },
  { name: 'Khổ', isGood: false, meaning: 'Mất mát, tranh chấp, công việc gặp nhiều trở ngại.', minors: ['Thất Thoát', 'Quan Quỷ', 'Kiếp Tài', 'Vô Tự'] },
  { name: 'Nghĩa', isGood: true, meaning: 'Cát tường, tài lộc dồi dào, con cháu hiếu nghĩa.', minors: ['Đại Cát', 'Tài Vượng', 'Ích Lợi', 'Thiên Khố'] },
  { name: 'Quan', isGood: true, meaning: 'Giàu sang, công danh thuận lợi, quý nhân phù trợ.', minors: ['Phú Quý', 'Tiến Bảo', 'Hoành Tài', 'Thuận Khoa'] },
  { name: 'Tử', isGood: false, meaning: 'Hung: bất lợi cho gia đạo, dễ hao tổn sức khỏe và tiền bạc.', minors: ['Ly Hương', 'Tử Biệt', 'Thoái Đinh', 'Thất Tài'] },
  { name: 'Hưng', isGood: true, meaning: 'Hưng thịnh, con cháu thông minh đỗ đạt, giàu có bền lâu.', minors: ['Đăng Khoa', 'Quý Tử', 'Thêm Đinh', 'Hưng Vượng'] },
  { name: 'Thất', isGood: false, meaning: 'Hao tài, cô đơn, dễ vướng rắc rối giấy tờ.', minors: ['Cô Quả', 'Lao Chấp', 'Công Sự', 'Thoái Tài'] },
  { name: 'Tài', isGood: true, meaning: 'Tiền của dồi dào, gặp nhiều phúc lộc và hợp tác tốt.', minors: ['Nghênh Phúc', 'Lục Hợp', 'Tiến Bảo', 'Tài Đức'] },
];

/**
 * Tra kích thước Thước Lỗ Ban chuẩn (đơn vị: cm).
 */
export function evaluateLuBan(lengthCm: number, rulerType: LuBanRulerType): LuBanCungResult {
  const safeLen = Math.max(0.1, lengthCm);
  const cycle = rulerType === '52.2' ? 52.2 : rulerType === '42.9' ? 42.9 : 38.8;
  const table =
    rulerType === '52.2' ? RULER_52_2 : rulerType === '42.9' ? RULER_42_9 : RULER_38_8;
  const rulerName =
    rulerType === '52.2'
      ? 'Thước 52.2cm (Thông Thủy — Cửa đi, Cửa sổ)'
      : rulerType === '42.9'
        ? 'Thước 42.9cm (Dương Trạch — Bếp, Giường, Tủ)'
        : 'Thước 38.8cm (Âm Phần — Bàn thờ, Đồ thờ)';

  const posInCycle = safeLen % cycle;
  const majorSpan = cycle / table.length;
  const majorIdx = Math.min(table.length - 1, Math.floor(posInCycle / majorSpan));
  const major = table[majorIdx];

  const posInMajor = posInCycle - majorIdx * majorSpan;
  const minorSpan = majorSpan / major.minors.length;
  const minorIdx = Math.min(
    major.minors.length - 1,
    Math.floor(posInMajor / minorSpan),
  );

  return {
    rulerType,
    rulerName,
    lengthCm: safeLen,
    majorCung: major.name,
    minorCung: major.minors[minorIdx],
    isGood: major.isGood,
    meaning: major.meaning,
  };
}

export interface HouseFengShuiAdvice {
  batTrach: BatTrachInfo;
  houseDirection: string;
  altarDirection: string;
  kitchenAdvice: string;
  bedDirection: string;
}

/**
 * Xem hướng Nhà, Bàn thờ, Bếp nấu (Tọa hung hướng cát) và Giường ngủ theo Cung Phi Bát Trạch.
 */
export function getHouseFengShui(birthYear: number, gender: Gender): HouseFengShuiAdvice {
  const bt = getBatTrachKua(birthYear, gender);
  return {
    batTrach: bt,
    houseDirection: `Ưu tiên hướng ${bt.goodDirections.sinhKhi} (Sinh Khí — vượng tài) hoặc ${bt.goodDirections.dienNien} (Diên Niên — bền gia đạo), ${bt.goodDirections.thienY} (Thiên Y), ${bt.goodDirections.phucVi} (Phục Vị).`,
    altarDirection: `Đặt bàn thờ tọa cát hướng cát: quay mặt về ${bt.goodDirections.phucVi} (Phục Vị — bình an) hoặc ${bt.goodDirections.thienY} (Thiên Y — che chở sức khỏe). Tránh quay về ${bt.badDirections.tuyetMenh}, ${bt.badDirections.nguQuy}.`,
    kitchenAdvice: `Nguyên tắc "Tọa Hung Hướng Cát": đặt bếp tại cung xấu (${bt.badDirections.hoaHai} hoặc ${bt.badDirections.lucSat}) để trấn hung, và miệng bếp nhìn về hướng tốt (${bt.goodDirections.sinhKhi} hoặc ${bt.goodDirections.thienY}).`,
    bedDirection: `Đầu giường/hướng quay về ${bt.goodDirections.thienY} (Thiên Y — ngủ ngon, khỏe mạnh) hoặc ${bt.goodDirections.dienNien} (Diên Niên — vợ chồng hòa thuận). Tránh quay về ${bt.badDirections.tuyetMenh}.`,
  };
}
