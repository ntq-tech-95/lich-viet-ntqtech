import { describe, expect, it } from 'vitest';
import { formatLunarMonthName } from '../../core/lunar';
import {
  findNearestVietnamCity,
  mapWmoWeatherCode,
  resolveCityLandmark,
  VIETNAM_CITIES,
} from '../weather';
import {
  buildWidgetBackgroundCss,
  clampOpacity,
  WIDGET_THEMES,
} from '../widgetConfig';

describe('Vietnam Weather, Reverse Geocode Fallback & Widget Config', () => {
  it('contains all 63 provinces/cities of Vietnam with valid coordinates', () => {
    expect(VIETNAM_CITIES).toHaveLength(63);
    for (const city of VIETNAM_CITIES) {
      expect(city.lat).toBeGreaterThan(8);
      expect(city.lat).toBeLessThan(24);
      expect(city.lon).toBeGreaterThan(102);
      expect(city.lon).toBeLessThan(111);
      expect(city.landmarkIcon).toBeTruthy();
    }
  });

  it('finds the nearest Vietnam province offline from GPS coordinates', () => {
    expect(findNearestVietnamCity(21.03, 105.85).id).toBe('hanoi');
    expect(findNearestVietnamCity(10.78, 106.7).id).toBe('hcm');
    expect(findNearestVietnamCity(16.06, 108.22).id).toBe('danang');
    expect(findNearestVietnamCity(18.68, 105.68).id).toBe('nghean');
  });

  it('resolves regional landmark icons accurately for Vietnamese location strings', () => {
    expect(resolveCityLandmark('Cầu Giấy, Hà Nội').icon).toBe('🏛️');
    expect(resolveCityLandmark('TP. Vinh, Nghệ An').icon).toBe('🪷');
    expect(resolveCityLandmark('Đà Lạt, Lâm Đồng').icon).toBe('🌲');
    expect(resolveCityLandmark('Quận 1, TP. Hồ Chí Minh').icon).toBe('🏙️');
  });

  it('distinguishes daytime and nighttime weather icons accurately', () => {
    expect(mapWmoWeatherCode(0, true).icon).toBe('☀️');
    expect(mapWmoWeatherCode(0, false).icon).toBe('🌙');
    expect(mapWmoWeatherCode(1, true).icon).toBe('🌤️');
    expect(mapWmoWeatherCode(1, false).icon).toBe('🌙');
  });

  it('clamps widget opacity 0-100 and generates transparent/opaque CSS for all themes', () => {
    expect(clampOpacity(-20)).toBe(0);
    expect(clampOpacity(150)).toBe(100);
    expect(clampOpacity(45.4)).toBe(45);

    expect(WIDGET_THEMES).toHaveLength(4);
    const transparent = buildWidgetBackgroundCss('glass', 0);
    expect(transparent.background).toContain(', 0)');
    const solid = buildWidgetBackgroundCss('lacquer', 100);
    expect(solid.background).toContain(', 1)');
  });

  it('displays lunar month 11 unambiguously as Tháng 11 (Một)', () => {
    expect(formatLunarMonthName(11, false)).toBe('Tháng 11 (Một)');
    expect(formatLunarMonthName(11, true)).toBe('Tháng 11 (Một) (Nhuận)');
  });
});
