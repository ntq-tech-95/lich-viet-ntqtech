import { describe, expect, it } from 'vitest';
import {
  calculateBaZiProfile,
  calculateLifePathNumber,
  calculateNumerologyProfile,
  castIChingHexagram,
  drawBoiKieu,
  drawPlayingCard,
  drawTarotSpread,
  drawXam,
  evaluateAgeCompatibility,
  evaluateChildBirthYear,
  evaluateHouseBuildingAge,
  evaluateLuBan,
  findBestXongDatAges,
  getAllHexagramsCount,
  getWesternZodiac,
  lookupEyeTwitch,
  lookupSneeze,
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

  it('computes BaZi Four Pillars, 8-element balance, and Bone Weight accurately', () => {
    // 01/01/2000 giờ Tý (0): Ngày Mậu Ngọ, Giờ Nhâm Tý (Ngũ Thử Độn: Mậu/Quý -> Nhâm Tý)
    const bazi = calculateBaZiProfile(1, 1, 2000, 0);
    expect(bazi.pillars.day.canChi.label).toBe('Mậu Ngọ');
    expect(bazi.pillars.hour.canChi.label).toBe('Nhâm Tý');
    expect(bazi.pillars.year.canChi.label).toBe('Kỷ Mão'); // Trước Lập Xuân 2000 -> năm Kỷ Mão 1999

    const totalElements = Object.values(bazi.elementCounts).reduce((a, b) => a + b, 0);
    expect(totalElements).toBe(8);
    expect(bazi.boneWeight.totalChi).toBeGreaterThanOrEqual(21);
    expect(bazi.boneWeight.totalChi).toBeLessThanOrEqual(72);
  });

  it('computes 4 Life Pinnacles, nuclear I Ching hexagram, and 5-card Tarot spread', () => {
    const profile = calculateNumerologyProfile(24, 11, 1995, 'Nguyễn Văn An', 2026);
    expect(profile.pinnacles).toHaveLength(4);
    expect(profile.pinnacles.filter((p) => p.isCurrent)).toHaveLength(1);
    expect(profile.maturity).not.toBeNull();
    expect(profile.attitude.number).toBe(8); // 24+11 = 35 -> 8

    // Địa Thiên Thái (11): Hạ Càn (7,7,7), Thượng Khôn (8,8,8) -> Quẻ Hỗ (2-3-4 = 1,1,0 = Đoài 3; 3-4-5 = 1,0,0 = Chấn 1) -> Lôi Trạch Quy Muội (54)
    const tai = resolveIChingFromLines([7, 7, 7, 8, 8, 8]);
    expect(tai.nuclear.number).toBe(54);
    expect(tai.nuclear.name).toBe('Lôi Trạch Quy Muội');

    const crossSpread = drawTarotSpread('five-cross');
    expect(crossSpread).toHaveLength(5);
    expect(new Set(crossSpread.map((c) => c.card.id)).size).toBe(5);
  });

  it('evaluates Lu Ban rulers, Xong Dat, House Building, Child Birth, Xam & Folk Divination accurately', () => {
    // 81cm trên thước 52.2cm: 81 % 52.2 = 28.8cm -> cung Nhân Lộc (Tốt)
    const lb52 = evaluateLuBan(81, '52.2');
    expect(lb52.isGood).toBe(true);
    expect(lb52.majorCung).toBe('Nhân Lộc');

    // 81cm trên thước 42.9cm: 81 % 42.9 = 38.1cm -> cung Bản (Tốt)
    const lb42 = evaluateLuBan(81, '42.9');
    expect(lb42.isGood).toBe(true);

    const xongDat = findBestXongDatAges(1995, 2027);
    expect(xongDat.length).toBeGreaterThan(0);
    expect(xongDat[0].score).toBeGreaterThanOrEqual(6);

    const house = evaluateHouseBuildingAge(1995, 2026);
    expect(house.canBuild).toBe(false); // 1995 năm 2026 phạm Tam Tai & Hoang Ốc
    expect(house.suggestedBorrowAges.length).toBeGreaterThan(0);

    const child = evaluateChildBirthYear(1995, 1997, 2026);
    expect(child.totalScore).toBeGreaterThanOrEqual(0);
    expect(child.totalScore).toBeLessThanOrEqual(10);

    const xam = drawXam('quan-am');
    expect(xam.number).toBeGreaterThanOrEqual(1);
    expect(xam.number).toBeLessThanOrEqual(100);
    expect(drawBoiKieu().verses.length).toBeGreaterThan(5);
    expect(drawPlayingCard().label.length).toBeGreaterThan(2);
    expect(lookupEyeTwitch(0, 'left').meaning.length).toBeGreaterThan(5);
    expect(lookupSneeze(4).meaning.length).toBeGreaterThan(5);
  });
});
