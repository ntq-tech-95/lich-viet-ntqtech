import { getYearCanChi } from './astrology';
import {
  getChiRelation,
  getLyThuanPhongDeparture,
  getNguHanhRelation,
  getYearNapAm,
  type LyThuanPhongInfo,
} from './horoscope';
import { getFullDayInfo, jdFromDate, jdToDate } from './index';
import type { FullDayInfo, SolarDate } from './types';

export type GoodDayPurpose =
  | 'all'
  | 'khai-truong'
  | 'xuat-hanh'
  | 'cuoi-hoi'
  | 'dong-tho'
  | 'nhap-trach'
  | 'mua-xe'
  | 'an-tang';

export interface GoodDayResult {
  info: FullDayInfo;
  score: number; // 1..5 sao
  reasons: string[];
  departure: LyThuanPhongInfo;
}

const PREFERRED_TRUC_BY_PURPOSE: Record<GoodDayPurpose, string[]> = {
  all: ['Khai', 'Thành', 'Định', 'Mãn', 'Chấp', 'Trừ'],
  'khai-truong': ['Khai', 'Thành', 'Mãn', 'Định'],
  'xuat-hanh': ['Khai', 'Thành', 'Kiến', 'Mãn', 'Chấp'],
  'cuoi-hoi': ['Định', 'Thành', 'Mãn', 'Khai'],
  'dong-tho': ['Kiến', 'Định', 'Thành', 'Mãn', 'Khai'],
  'nhap-trach': ['Thành', 'Khai', 'Mãn', 'Định', 'Bình'],
  'mua-xe': ['Khai', 'Thành', 'Mãn', 'Định', 'Kiến'],
  'an-tang': ['Trừ', 'Chấp', 'Bình', 'Thành', 'Bế'],
};

const NGUYET_KY_DAYS = new Set([5, 14, 23]);
const TAM_NUONG_DAYS = new Set([3, 7, 13, 18, 22, 27]);

/**
 * Tìm danh sách ngày tốt (Hoàng Đạo, Trực phù hợp, tránh Nguyệt Kỵ & Tam Nương).
 * - Nếu truyền `birthYear`: tự động lọc bỏ ngày Lục Xung / Lục Hại / Ngũ Hành khắc bản mệnh,
 *   đồng thời ưu tiên chấm điểm cao cho ngày Tam Hợp, Lục Hợp và Ngũ Hành tương sinh tuổi.
 * - Với mục đích `xuat-hanh`: lọc chuẩn theo 6 cung Xuất Hành Lý Thuần Phong (Đại An, Tốc Hỷ, Tiểu Cát).
 */
export function findGoodDays(
  startSolar: SolarDate,
  daysCount: number,
  purpose: GoodDayPurpose = 'all',
  birthYear?: number,
): GoodDayResult[] {
  const startJd = jdFromDate(startSolar.day, startSolar.month, startSolar.year);
  const preferredTrucs = new Set(PREFERRED_TRUC_BY_PURPOSE[purpose]);
  const birthCanChi =
    typeof birthYear === 'number' && birthYear >= 1900 && birthYear <= 2100
      ? getYearCanChi(birthYear)
      : null;
  const birthNapAm =
    typeof birthYear === 'number' && birthYear >= 1900 && birthYear <= 2100
      ? getYearNapAm(birthYear)
      : null;

  const results: GoodDayResult[] = [];

  for (let offset = 0; offset < daysCount; offset++) {
    const solar = jdToDate(startJd + offset);
    const info = getFullDayInfo(solar.day, solar.month, solar.year);
    const { astrology, lunar } = info;

    // Loại bỏ ngày Hắc Đạo, ngày Nguyệt Kỵ và ngày Tam Nương
    if (astrology.dayQuality !== 'hoang-dao') continue;
    if (NGUYET_KY_DAYS.has(lunar.day) || TAM_NUONG_DAYS.has(lunar.day)) continue;

    const trucMatches = preferredTrucs.has(astrology.truc.name);
    if (!trucMatches && !astrology.truc.isGood) continue;

    const departure = getLyThuanPhongDeparture(lunar.month, lunar.day);
    // Với mục đích Xuất hành, chỉ chọn ngày có cung Lý Thuần Phong tốt (Đại An, Tốc Hỷ, Tiểu Cát)
    if (purpose === 'xuat-hanh' && !departure.isGood) continue;

    const reasons: string[] = [
      `Hoàng Đạo (${astrology.dayStarName})`,
      `Trực ${astrology.truc.name}`,
    ];

    let score = 3;
    if (astrology.truc.isGood) score += 0.5;
    if (trucMatches) score += 0.5;

    if (departure.isGood) {
      reasons.push(`Xuất hành: ${departure.name}`);
      if (purpose === 'xuat-hanh' && departure.rating === 'rat-tot') {
        score += 0.5;
      }
    }

    // Lọc & chấm điểm chuẩn theo Năm sinh (Tuổi)
    if (birthCanChi && birthNapAm) {
      const chiRel = getChiRelation(birthCanChi.chiIndex, astrology.dayCanChi.chiIndex);
      if (chiRel.isBad) continue; // Loại bỏ Lục Xung & Lục Hại với tuổi

      const elemRel = getNguHanhRelation(astrology.nguHanh, birthNapAm.element);
      if (elemRel.kind === 'khac-menh') continue; // Loại bỏ ngày có Ngũ Hành khắc bản mệnh

      if (chiRel.isGood) {
        score += 1;
        reasons.push(`${chiRel.label} tuổi ${birthCanChi.chi}`);
      }
      if (elemRel.kind === 'sinh-menh') {
        score += 0.5;
        reasons.push(`Tương sinh mệnh ${birthNapAm.element}`);
      } else if (elemRel.kind === 'binh-hoa') {
        reasons.push(`Bình hòa mệnh ${birthNapAm.element}`);
      }
    }

    results.push({
      info,
      score: Math.min(5, Math.round(score)),
      reasons,
      departure,
    });
  }

  return results;
}
