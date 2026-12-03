import { describe, expect, it } from 'vitest';
import {
  findGoodDays,
  getBatTrachKua,
  getChiRelation,
  getHoangOc,
  getHoroscopeProfile,
  getKimLau,
  getLyThuanPhongDeparture,
  getSaoChieuMenh,
  getTamTai,
  getYearCanChi,
  getYearNapAm,
} from '../index';

describe('Vietnamese Horoscope & Auspicious Day Engine (Accuracy Verification)', () => {
  it('computes 60 Hoa Giáp Nạp Âm accurately for known birth years', () => {
    expect(getYearNapAm(1984)).toEqual({ name: 'Hải Trung Kim', element: 'Kim' });
    expect(getYearNapAm(1990)).toEqual({ name: 'Lộ Bàng Thổ', element: 'Thổ' });
    expect(getYearNapAm(1995)).toEqual({ name: 'Sơn Đầu Hỏa', element: 'Hỏa' });
    expect(getYearNapAm(2000)).toEqual({ name: 'Bạch Lạp Kim', element: 'Kim' });
    expect(getYearNapAm(2026)).toEqual({ name: 'Thiên Hà Thủy', element: 'Thủy' });
  });

  it('computes Bát Trạch Cung Phi accurately across centuries for both Male & Female', () => {
    // 1984 Giáp Tý: Nam Đoài (7), Nữ Cấn (8)
    expect(getBatTrachKua(1984, 'male')).toMatchObject({ cung: 'Đoài', group: 'Tây Tứ Mệnh' });
    expect(getBatTrachKua(1984, 'female')).toMatchObject({ cung: 'Cấn', group: 'Tây Tứ Mệnh' });

    // 1990 Canh Ngọ: Nam Khảm (1), Nữ Cấn (8, quy từ 5)
    expect(getBatTrachKua(1990, 'male')).toMatchObject({ cung: 'Khảm', group: 'Đông Tứ Mệnh' });
    expect(getBatTrachKua(1990, 'female')).toMatchObject({ cung: 'Cấn', group: 'Tây Tứ Mệnh' });

    // 1995 Ất Hợi: Nam Khôn (2, quy từ 5), Nữ Khảm (1)
    expect(getBatTrachKua(1995, 'male')).toMatchObject({ cung: 'Khôn', group: 'Tây Tứ Mệnh' });
    expect(getBatTrachKua(1995, 'female')).toMatchObject({ cung: 'Khảm', group: 'Đông Tứ Mệnh' });

    // 2000 Canh Thìn: Nam Ly (9), Nữ Càn (6)
    expect(getBatTrachKua(2000, 'male')).toMatchObject({ cung: 'Ly', group: 'Đông Tứ Mệnh' });
    expect(getBatTrachKua(2000, 'female')).toMatchObject({ cung: 'Càn', group: 'Tây Tứ Mệnh' });
  });

  it('computes Cửu Diệu (9 Sao Chiếu Mệnh) accurately by lunar age & gender', () => {
    // Tuổi mụ 28: Nam La Hầu, Nữ Kế Đô
    expect(getSaoChieuMenh(28, 'male').name).toBe('La Hầu');
    expect(getSaoChieuMenh(28, 'female').name).toBe('Kế Đô');

    // Tuổi mụ 31: Nam Thái Bạch, Nữ Thái Âm
    expect(getSaoChieuMenh(31, 'male').name).toBe('Thái Bạch');
    expect(getSaoChieuMenh(31, 'female').name).toBe('Thái Âm');

    // Tuổi mụ 32 (ví dụ sinh 1995 năm 2026): Nam Thái Dương, Nữ Thổ Tú
    expect(getSaoChieuMenh(32, 'male').name).toBe('Thái Dương');
    expect(getSaoChieuMenh(32, 'female').name).toBe('Thổ Tú');
  });

  it('computes Tam Tai, Kim Lâu, and Hoang Ốc accurately', () => {
    // Tuổi Ất Hợi (1995 - Hợi = 11): Tam Tai vào Tỵ (5), Ngọ (6), Mùi (7)
    const hoiChi = getYearCanChi(1995).chiIndex; // 11
    const ngoChi = getYearCanChi(2026).chiIndex; // 6 (Bính Ngọ)
    expect(getTamTai(hoiChi, ngoChi)).toMatchObject({
      isTamTai: true,
      stage: 'Năm giữa (Đỉnh)',
    });
    expect(getTamTai(hoiChi, getYearCanChi(2028).chiIndex).isTamTai).toBe(false);

    // Kim Lâu: 28 % 9 = 1 (Kim Lâu Thân), 30 % 9 = 3 (Kim Lâu Thê), 32 % 9 = 5 (Không phạm)
    expect(getKimLau(28)).toMatchObject({ isKimLau: true, kind: 'Kim Lâu Thân' });
    expect(getKimLau(30)).toMatchObject({ isKimLau: true, kind: 'Kim Lâu Thê' });
    expect(getKimLau(32).isKimLau).toBe(false);

    // Hoang Ốc: 28 -> Tứ Tấn Tài (Tốt), 30 -> Tam Địa Sát (Xấu), 32 -> Ngũ Thọ Tử (Xấu), 34 -> Nhất Cát (Tốt)
    expect(getHoangOc(28)).toMatchObject({ name: 'Tứ Tấn Tài', isGood: true });
    expect(getHoangOc(30)).toMatchObject({ name: 'Tam Địa Sát', isGood: false });
    expect(getHoangOc(32)).toMatchObject({ name: 'Ngũ Thọ Tử', isGood: false });
    expect(getHoangOc(34)).toMatchObject({ name: 'Nhất Cát', isGood: true });
  });

  it('computes Lý Thuần Phong departure days accurately', () => {
    expect(getLyThuanPhongDeparture(1, 1)).toMatchObject({ name: 'Đại An', isGood: true });
    expect(getLyThuanPhongDeparture(1, 2)).toMatchObject({ name: 'Lưu Niên', isGood: false });
    expect(getLyThuanPhongDeparture(1, 3)).toMatchObject({ name: 'Tốc Hỷ', isGood: true });
    expect(getLyThuanPhongDeparture(1, 4)).toMatchObject({ name: 'Xích Khẩu', isGood: false });
    expect(getLyThuanPhongDeparture(1, 5)).toMatchObject({ name: 'Tiểu Cát', isGood: true });
    expect(getLyThuanPhongDeparture(1, 6)).toMatchObject({ name: 'Không Vong', isGood: false });
  });

  it('filters good departure days by birthYear excluding Lục Xung, Lục Hại, and bad departure days', () => {
    const birthYear = 1995; // Ất Hợi (Hợi = 11, Mệnh Hỏa)
    const birthChi = getYearCanChi(birthYear).chiIndex;
    const results = findGoodDays({ day: 1, month: 12, year: 2026 }, 90, 'xuat-hanh', birthYear);

    expect(results.length).toBeGreaterThan(0);
    for (const r of results) {
      expect(r.info.astrology.dayQuality).toBe('hoang-dao');
      expect(r.departure.isGood).toBe(true);
      const chiRel = getChiRelation(birthChi, r.info.astrology.dayCanChi.chiIndex);
      expect(chiRel.isBad).toBe(false);
      // Mệnh Hỏa không được chọn ngày hành Thủy (Thủy khắc Hỏa)
      expect(r.info.astrology.nguHanh).not.toBe('Thủy');
    }

    const fullProfile = getHoroscopeProfile(1995, 'male', 2026);
    expect(fullProfile.lunarAge).toBe(32);
    expect(fullProfile.birthCanChi.label).toBe('Ất Hợi');
    expect(fullProfile.saoChieuMenh.name).toBe('Thái Dương');
  });
});
