import { getFullDayInfo, jdFromDate, jdToDate } from './index';
import type { FullDayInfo, SolarDate } from './types';

export type GoodDayPurpose =
  | 'all'
  | 'khai-truong'
  | 'xuat-hanh'
  | 'cuoi-hoi'
  | 'dong-tho';

export interface GoodDayResult {
  info: FullDayInfo;
  score: number; // 1..5 sao
  reasons: string[];
}

const PREFERRED_TRUC_BY_PURPOSE: Record<GoodDayPurpose, string[]> = {
  all: ['Khai', 'Thành', 'Định', 'Mãn', 'Chấp', 'Trừ'],
  'khai-truong': ['Khai', 'Thành', 'Mãn', 'Định'],
  'xuat-hanh': ['Khai', 'Thành', 'Kiến', 'Mãn', 'Chấp'],
  'cuoi-hoi': ['Định', 'Thành', 'Mãn', 'Khai'],
  'dong-tho': ['Kiến', 'Định', 'Thành', 'Mãn', 'Khai'],
};

const NGUYET_KY_DAYS = new Set([5, 14, 23]);
const TAM_NUONG_DAYS = new Set([3, 7, 13, 18, 22, 27]);

/**
 * Tìm danh sách ngày tốt (Hoàng Đạo, Trực phù hợp, tránh Nguyệt Kỵ & Tam Nương)
 * trong khoảng từ `startSolar` kéo dài `daysCount` ngày.
 */
export function findGoodDays(
  startSolar: SolarDate,
  daysCount: number,
  purpose: GoodDayPurpose = 'all',
): GoodDayResult[] {
  const startJd = jdFromDate(startSolar.day, startSolar.month, startSolar.year);
  const preferredTrucs = new Set(PREFERRED_TRUC_BY_PURPOSE[purpose]);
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

    const reasons: string[] = [
      `Hoàng Đạo (${astrology.dayStarName})`,
      `Trực ${astrology.truc.name}`,
    ];

    let score = 3;
    if (astrology.truc.isGood) score += 1;
    if (trucMatches) {
      score += 1;
      reasons.push('Hợp mục đích');
    }

    results.push({
      info,
      score: Math.min(5, score),
      reasons,
    });
  }

  return results;
}
