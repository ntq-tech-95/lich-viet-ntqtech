import { describe, expect, it } from 'vitest';
import {
  calculateLifePathNumber,
  calculateNumerologyProfile,
  castIChingHexagram,
  drawTarotSpread,
  evaluateAgeCompatibility,
  getAllHexagramsCount,
  getWesternZodiac,
  MAJOR_ARCANA,
  normalizeVietnameseName,
  resolveIChingFromLines,
} from '../index';

describe('Multi-Tradition Divination Engines (Accuracy Verification)', () => {
  it('computes Pythagorean Numerology accurately including Master Numbers & Vietnamese names', () => {
    // 24/11/1995 -> day=6, month=11 (master), year=24->6 -> 6+11+6=23 -> 5
    expect(calculateLifePathNumber(24, 11, 1995)).toBe(5);
    // 29/02/1992 -> day=11 (master), month=2, year=21->3 -> 11+2+3=16 -> 7
    expect(calculateLifePathNumber(29, 2, 1992)).toBe(7);
    // 11/11/2005 -> day=11, month=11, year=7 -> 29 -> 11 (Master 11)
    expect(calculateLifePathNumber(11, 11, 2005)).toBe(11);

    expect(normalizeVietnameseName('Nguyễn Đình Đạt')).toBe('NGUYEN DINH DAT');

    const profile = calculateNumerologyProfile(24, 11, 1995, 'Nguyễn Văn An', 2026);
    expect(profile.lifePath.number).toBe(5);
    expect(profile.expression).not.toBeNull();
    expect(profile.soulUrge).not.toBeNull();
    expect(profile.personality).not.toBeNull();
    expect(profile.personalYear.number).toBe(9); // 24(6) + 11(2) + 2026(1) = 9
  });

  it('maps Western Zodiac boundary dates accurately', () => {
    expect(getWesternZodiac(21, 3).name).toBe('Bạch Dương');
    expect(getWesternZodiac(20, 4).name).toBe('Kim Ngưu');
    expect(getWesternZodiac(24, 11).name).toBe('Nhân Mã');
    expect(getWesternZodiac(22, 12).name).toBe('Ma Kết');
    expect(getWesternZodiac(19, 1).name).toBe('Ma Kết');
    expect(getWesternZodiac(20, 1).name).toBe('Bảo Bình');
    expect(getWesternZodiac(20, 3).name).toBe('Song Ngư');
  });

  it('implements all 64 King Wen I Ching hexagrams and moving line transformations accurately', () => {
    expect(getAllHexagramsCount()).toBe(64);

    // 6 hào Dương tĩnh (7) -> Quẻ 1 Thuần Càn, không có quẻ biến
    const qian = resolveIChingFromLines([7, 7, 7, 7, 7, 7]);
    expect(qian.primary.number).toBe(1);
    expect(qian.primary.name).toBe('Thuần Càn');
    expect(qian.changed).toBeNull();

    // 6 hào Lão Dương động (9) -> Quẻ Chủ 1 Thuần Càn -> Quẻ Biến 2 Thuần Khôn
    const qianToKun = resolveIChingFromLines([9, 9, 9, 9, 9, 9]);
    expect(qianToKun.primary.number).toBe(1);
    expect(qianToKun.changed?.number).toBe(2);
    expect(qianToKun.changed?.name).toBe('Thuần Khôn');
    expect(qianToKun.movingLineIndices).toEqual([1, 2, 3, 4, 5, 6]);

    // Địa Thiên Thái (Quẻ 11): Hạ Càn (7,7,7), Thượng Khôn (8,8,8)
    const tai = resolveIChingFromLines([7, 7, 7, 8, 8, 8]);
    expect(tai.primary.number).toBe(11);
    expect(tai.primary.name).toBe('Địa Thiên Thái');

    const randomCast = castIChingHexagram();
    expect(randomCast.primary.number).toBeGreaterThanOrEqual(1);
    expect(randomCast.primary.number).toBeLessThanOrEqual(64);
  });

  it('draws unique Major Arcana Tarot cards with valid positions', () => {
    expect(MAJOR_ARCANA).toHaveLength(22);
    const spread = drawTarotSpread('three-time');
    expect(spread).toHaveLength(3);
    const ids = new Set(spread.map((c) => c.card.id));
    expect(ids.size).toBe(3);
  });

  it('evaluates 5-criteria age compatibility accurately', () => {
    const res = evaluateAgeCompatibility(1995, 'male', 1997, 'female');
    expect(res.criteria).toHaveLength(5);
    expect(res.totalScore).toBeGreaterThanOrEqual(0);
    expect(res.totalScore).toBeLessThanOrEqual(10);
    expect(res.personA.canChi).toBe('Ất Hợi');
    expect(res.personB.canChi).toBe('Đinh Sửu');
  });
});
