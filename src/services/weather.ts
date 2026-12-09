import { Capacitor, registerPlugin } from '@capacitor/core';

interface WidgetSyncNativePlugin {
  syncWeather(options: {
    cityName: string;
    cityIcon: string;
    lat: number;
    lon: number;
    weatherText: string;
  }): Promise<void>;
}

const WidgetSync = registerPlugin<WidgetSyncNativePlugin>('WidgetSync');

export interface VietnamCity {
  id: string;
  name: string;
  lat: number;
  lon: number;
  landmarkIcon?: string;
  landmarkLabel?: string;
}

export interface DailyForecastItem {
  date: string; // YYYY-MM-DD
  weatherCode: number;
  icon: string;
  description: string;
  tempMax: number;
  tempMin: number;
  precipProb: number;
}

export interface WeatherData {
  cityName: string;
  cityIcon: string;
  cityLandmark: string;
  lat: number;
  lon: number;
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  icon: string;
  description: string;
  tempMax: number;
  tempMin: number;
  forecast: DailyForecastItem[];
  updatedAt: number;
}

export const VIETNAM_CITIES: VietnamCity[] = [
  { id: 'hanoi', name: 'Hà Nội', lat: 21.0285, lon: 105.8542, landmarkIcon: '🏛️', landmarkLabel: 'Thủ đô Ngàn năm Văn hiến' },
  { id: 'hcm', name: 'TP. Hồ Chí Minh', lat: 10.8231, lon: 106.6297, landmarkIcon: '🏙️', landmarkLabel: 'Sài Gòn năng động' },
  { id: 'danang', name: 'Đà Nẵng', lat: 16.0544, lon: 108.2022, landmarkIcon: '🌉', landmarkLabel: 'Thành phố Cầu Rồng' },
  { id: 'haiphong', name: 'Hải Phòng', lat: 20.8449, lon: 106.6881, landmarkIcon: '⚓', landmarkLabel: 'Thành phố Hoa Phượng Đỏ' },
  { id: 'cantho', name: 'Cần Thơ', lat: 10.0452, lon: 105.7469, landmarkIcon: '🛶', landmarkLabel: 'Tây Đô sông nước' },
  { id: 'hue', name: 'Huế', lat: 16.4637, lon: 107.5909, landmarkIcon: '🏯', landmarkLabel: 'Cố đô Kinh thành' },
  { id: 'nhatrang', name: 'Nha Trang', lat: 12.2388, lon: 109.1967, landmarkIcon: '🏖️', landmarkLabel: 'Vịnh biển xanh' },
  { id: 'dalat', name: 'Đà Lạt', lat: 11.9404, lon: 108.4583, landmarkIcon: '🌲', landmarkLabel: 'Thành phố Ngàn thông' },
  { id: 'vungtau', name: 'Vũng Tàu', lat: 10.346, lon: 107.0843, landmarkIcon: '🌊', landmarkLabel: 'Phố biển phương Nam' },
  { id: 'quynhon', name: 'Quy Nhơn', lat: 13.783, lon: 109.2197, landmarkIcon: '⛵', landmarkLabel: 'Xứ Nẫu biển nắng' },
  { id: 'vinh', name: 'Vinh', lat: 18.6796, lon: 105.6813, landmarkIcon: '🪷', landmarkLabel: 'Xứ Nghệ Làng Sen' },
  { id: 'thanhhoa', name: 'Thanh Hóa', lat: 19.8067, lon: 105.7852, landmarkIcon: '🌾', landmarkLabel: 'Xứ Thanh sông Mã' },
  { id: 'halong', name: 'Hạ Long', lat: 20.9599, lon: 107.0425, landmarkIcon: '⛰️', landmarkLabel: 'Kỳ quan Vịnh Hạ Long' },
  { id: 'bmt', name: 'Buôn Ma Thuột', lat: 12.6667, lon: 108.05, landmarkIcon: '☕', landmarkLabel: 'Thủ phủ Cà phê Tây Nguyên' },
  { id: 'phuquoc', name: 'Phú Quốc', lat: 10.2899, lon: 103.984, landmarkIcon: '🏝️', landmarkLabel: 'Đảo Ngọc phương Nam' },
];

/**
 * Gợi ý biểu tượng & mô tả đặc trưng vùng miền Việt Nam theo tên tỉnh/thành phố.
 */
export function resolveCityLandmark(cityName: string): { icon: string; label: string } {
  const norm = cityName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  for (const c of VIETNAM_CITIES) {
    const cNorm = c.name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
    if (norm.includes(cNorm) || (c.id === 'hcm' && (norm.includes('ho chi minh') || norm.includes('saigon')))) {
      return {
        icon: c.landmarkIcon ?? '🇻🇳',
        label: c.landmarkLabel ?? 'Việt Nam',
      };
    }
  }
  if (norm.includes('sapa') || norm.includes('lao cai') || norm.includes('ha giang') || norm.includes('son la') || norm.includes('dien bien')) {
    return { icon: '🏔️', label: 'Vùng núi Tây Bắc' };
  }
  if (norm.includes('ninh binh') || norm.includes('nam dinh') || norm.includes('thai binh') || norm.includes('hai duong') || norm.includes('bac ninh')) {
    return { icon: '🌾', label: 'Đồng bằng Bắc Bộ' };
  }
  if (norm.includes('binh duong') || norm.includes('dong nai') || norm.includes('long an') || norm.includes('tien giang') || norm.includes('an giang')) {
    return { icon: '🌴', label: 'Miền Nam trù phú' };
  }
  return { icon: '🏡', label: 'Quê hương Việt Nam' };
}

const CITY_STORAGE_KEY = 'lich-viet-weather-city-v1';
const CACHE_STORAGE_KEY = 'lich-viet-weather-cache-v1';

export function mapWmoWeatherCode(code: number): { icon: string; description: string } {
  if (code === 0) return { icon: '☀️', description: 'Trời quang, nắng đẹp' };
  if (code === 1) return { icon: '🌤️', description: 'Ít mây, nắng nhẹ' };
  if (code === 2) return { icon: '⛅', description: 'Có mây rải rác' };
  if (code === 3) return { icon: '☁️', description: 'Nhiều mây, âm u' };
  if (code === 45 || code === 48) return { icon: '🌫️', description: 'Có sương mù' };
  if (code >= 51 && code <= 57) return { icon: '🌦️', description: 'Mưa phùn nhẹ' };
  if (code >= 61 && code <= 65) return { icon: '🌧️', description: 'Có mưa rào' };
  if (code >= 66 && code <= 67) return { icon: '🌧️', description: 'Mưa lạnh' };
  if (code >= 71 && code <= 77) return { icon: '❄️', description: 'Tuyết rơi' };
  if (code >= 80 && code <= 82) return { icon: '🌦️', description: 'Mưa rào từng đợt' };
  if (code >= 95 && code <= 99) return { icon: '⛈️', description: 'Mưa dông, có sấm sét' };
  return { icon: '🌤️', description: 'Thời tiết ôn hòa' };
}

export function loadSavedCity(): VietnamCity {
  try {
    const raw = localStorage.getItem(CITY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<VietnamCity>;
      if (
        typeof parsed.name === 'string' &&
        typeof parsed.lat === 'number' &&
        typeof parsed.lon === 'number'
      ) {
        return {
          id: parsed.id ?? 'custom',
          name: parsed.name,
          lat: parsed.lat,
          lon: parsed.lon,
        };
      }
    }
  } catch {
    // Ignore storage error
  }
  return VIETNAM_CITIES[0];
}

export function saveSelectedCity(city: VietnamCity): void {
  try {
    localStorage.setItem(CITY_STORAGE_KEY, JSON.stringify(city));
  } catch {
    // Ignore storage error
  }
}

export function loadCachedWeather(): WeatherData | null {
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as WeatherData;
  } catch {
    return null;
  }
}

function saveCachedWeather(data: WeatherData): void {
  try {
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage error
  }
}

/**
 * Lấy thời tiết hiện tại & dự báo 5 ngày từ Open-Meteo (miễn phí, không cần API key, chuẩn múi giờ Asia/Ho_Chi_Minh).
 */
export async function fetchVietnamWeather(city: VietnamCity): Promise<WeatherData> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
    `&timezone=Asia%2FHo_Chi_Minh&forecast_days=5`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Không thể tải dữ liệu thời tiết (HTTP ${res.status})`);
  }
  const json = (await res.json()) as {
    current: {
      temperature_2m: number;
      relative_humidity_2m: number;
      apparent_temperature: number;
      weather_code: number;
      wind_speed_10m: number;
    };
    daily: {
      time: string[];
      weather_code: number[];
      temperature_2m_max: number[];
      temperature_2m_min: number[];
      precipitation_probability_max?: number[];
    };
  };

  const curMap = mapWmoWeatherCode(json.current.weather_code);
  const forecast: DailyForecastItem[] = json.daily.time.map((date, idx) => {
    const code = json.daily.weather_code[idx] ?? 0;
    const mapped = mapWmoWeatherCode(code);
    return {
      date,
      weatherCode: code,
      icon: mapped.icon,
      description: mapped.description,
      tempMax: Math.round(json.daily.temperature_2m_max[idx] ?? 0),
      tempMin: Math.round(json.daily.temperature_2m_min[idx] ?? 0),
      precipProb: Math.round(json.daily.precipitation_probability_max?.[idx] ?? 0),
    };
  });

  const landmark = resolveCityLandmark(city.name);
  const data: WeatherData = {
    cityName: city.name,
    cityIcon: city.landmarkIcon ?? landmark.icon,
    cityLandmark: city.landmarkLabel ?? landmark.label,
    lat: city.lat,
    lon: city.lon,
    temp: Math.round(json.current.temperature_2m),
    feelsLike: Math.round(json.current.apparent_temperature),
    humidity: Math.round(json.current.relative_humidity_2m),
    windSpeed: Math.round(json.current.wind_speed_10m),
    weatherCode: json.current.weather_code,
    icon: curMap.icon,
    description: curMap.description,
    tempMax: forecast[0]?.tempMax ?? Math.round(json.current.temperature_2m),
    tempMin: forecast[0]?.tempMin ?? Math.round(json.current.temperature_2m),
    forecast,
    updatedAt: Date.now(),
  };

  saveCachedWeather(data);

  // Đồng bộ thẳng sang Android Home Screen Widget (nếu đang chạy app Android)
  if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android') {
    const weatherText = `${data.icon} ${data.temp}°C · ${data.description} · ${data.cityIcon} ${data.cityName}`;
    WidgetSync.syncWeather({
      cityName: data.cityName,
      cityIcon: data.cityIcon,
      lat: data.lat,
      lon: data.lon,
      weatherText,
    }).catch(() => {
      // Bỏ qua nếu thiết bị chưa thêm widget
    });
  }

  return data;
}

/**
 * Xác định thành phố dự phòng theo IP (miễn phí, không cần API key) khi thiết bị
 * không có GPS hoặc chạy trên Electron Desktop không có Google Location API.
 */
export async function detectCityByIp(): Promise<VietnamCity | null> {
  try {
    const res = await fetch('https://get.geojs.io/v1/ip/geo.json');
    if (!res.ok) return null;
    const data = (await res.json()) as {
      city?: string;
      region?: string;
      latitude?: string;
      longitude?: string;
    };
    const lat = Number(data.latitude);
    const lon = Number(data.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    const label = data.city || data.region || 'Vị trí hiện tại';
    return {
      id: 'gps',
      name: label,
      lat: Number(lat.toFixed(4)),
      lon: Number(lon.toFixed(4)),
    };
  } catch {
    return null;
  }
}
