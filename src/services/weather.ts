import { Capacitor, registerPlugin } from '@capacitor/core';

export interface WidgetSyncNativePlugin {
  syncWeather(options: {
    cityName: string;
    cityIcon: string;
    lat: number;
    lon: number;
    weatherText: string;
  }): Promise<void>;
  syncConfig(options: {
    theme: string;
    opacity: number;
    compactMode: boolean;
    showHeader: boolean;
    showHoangDaoHours: boolean;
    showCountdown: boolean;
    showWeather: boolean;
    showProverb: boolean;
  }): Promise<void>;
}

export const WidgetSync = registerPlugin<WidgetSyncNativePlugin>('WidgetSync');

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
  precipitation: number;
  isDay: boolean;
  weatherCode: number;
  icon: string;
  description: string;
  tempMax: number;
  tempMin: number;
  forecast: DailyForecastItem[];
  updatedAt: number;
  sourceLabel: string;
}

/**
 * Danh sách đầy đủ 63 tỉnh/thành phố Việt Nam (kèm tọa độ trung tâm & biểu tượng vùng miền đặc trưng).
 */
export const VIETNAM_CITIES: VietnamCity[] = [
  // 5 thành phố trực thuộc Trung ương + các điểm nổi bật
  { id: 'hanoi', name: 'Hà Nội', lat: 21.0285, lon: 105.8542, landmarkIcon: '🏛️', landmarkLabel: 'Thủ đô Ngàn năm Văn hiến' },
  { id: 'hcm', name: 'TP. Hồ Chí Minh', lat: 10.8231, lon: 106.6297, landmarkIcon: '🏙️', landmarkLabel: 'Sài Gòn năng động' },
  { id: 'danang', name: 'Đà Nẵng', lat: 16.0544, lon: 108.2022, landmarkIcon: '🌉', landmarkLabel: 'Thành phố Cầu Rồng' },
  { id: 'haiphong', name: 'Hải Phòng', lat: 20.8449, lon: 106.6881, landmarkIcon: '⚓', landmarkLabel: 'Thành phố Hoa Phượng Đỏ' },
  { id: 'cantho', name: 'Cần Thơ', lat: 10.0452, lon: 105.7469, landmarkIcon: '🛶', landmarkLabel: 'Tây Đô sông nước' },
  { id: 'hue', name: 'Thừa Thiên Huế', lat: 16.4637, lon: 107.5909, landmarkIcon: '🏯', landmarkLabel: 'Cố đô Kinh thành Huế' },
  // Miền Bắc
  { id: 'quangninh', name: 'Quảng Ninh (Hạ Long)', lat: 20.9599, lon: 107.0425, landmarkIcon: '⛰️', landmarkLabel: 'Kỳ quan Vịnh Hạ Long' },
  { id: 'laocai', name: 'Lào Cai (Sa Pa)', lat: 22.4856, lon: 103.9707, landmarkIcon: '🏔️', landmarkLabel: 'Nóc nhà Fansipan' },
  { id: 'hagiang', name: 'Hà Giang', lat: 22.8233, lon: 104.9836, landmarkIcon: '🏔️', landmarkLabel: 'Cao nguyên đá Đồng Văn' },
  { id: 'caobang', name: 'Cao Bằng', lat: 22.6657, lon: 106.2579, landmarkIcon: '🏞️', landmarkLabel: 'Thác Bản Giốc' },
  { id: 'backan', name: 'Bắc Kạn', lat: 22.147, lon: 105.8348, landmarkIcon: '🏞️', landmarkLabel: 'Hồ Ba Bể xanh biếc' },
  { id: 'tuyenquang', name: 'Tuyên Quang', lat: 21.8233, lon: 105.2142, landmarkIcon: '🌿', landmarkLabel: 'Xứ Tuyên lịch sử' },
  { id: 'dienbien', name: 'Điện Biên', lat: 21.386, lon: 103.023, landmarkIcon: '🏔️', landmarkLabel: 'Điện Biên Phủ anh hùng' },
  { id: 'laichau', name: 'Lai Châu', lat: 22.3964, lon: 103.4582, landmarkIcon: '🏔️', landmarkLabel: 'Tây Bắc hùng vĩ' },
  { id: 'sonla', name: 'Sơn La', lat: 21.3256, lon: 103.9188, landmarkIcon: '🌸', landmarkLabel: 'Cao nguyên Mộc Châu' },
  { id: 'yenbai', name: 'Yên Bái', lat: 21.7168, lon: 104.8986, landmarkIcon: '🌾', landmarkLabel: 'Ruộng bậc thang Mù Cang Chải' },
  { id: 'hoabinh', name: 'Hòa Bình', lat: 20.8133, lon: 105.3383, landmarkIcon: '⛰️', landmarkLabel: 'Thung lũng Mai Châu' },
  { id: 'thainguyen', name: 'Thái Nguyên', lat: 21.5942, lon: 105.8482, landmarkIcon: '🍵', landmarkLabel: 'Đệ nhất danh trà' },
  { id: 'langson', name: 'Lạng Sơn', lat: 21.8537, lon: 106.7615, landmarkIcon: '⛰️', landmarkLabel: 'Xứ Lạng biên cương' },
  { id: 'bacgiang', name: 'Bắc Giang', lat: 21.2731, lon: 106.1946, landmarkIcon: '🍒', landmarkLabel: 'Vải thiều Lục Ngạn' },
  { id: 'phutho', name: 'Phú Thọ', lat: 21.3227, lon: 105.402, landmarkIcon: '🏯', landmarkLabel: 'Đất Tổ Hùng Vương' },
  { id: 'vinhphuc', name: 'Vĩnh Phúc', lat: 21.3089, lon: 105.6049, landmarkIcon: '🌲', landmarkLabel: 'Tam Đảo mờ sương' },
  { id: 'bacninh', name: 'Bắc Ninh', lat: 21.1861, lon: 106.0763, landmarkIcon: '🎶', landmarkLabel: 'Kinh Bắc Quan họ' },
  { id: 'haiduong', name: 'Hải Dương', lat: 20.9373, lon: 106.3146, landmarkIcon: '🌾', landmarkLabel: 'Xứ Đông văn hiến' },
  { id: 'hungyen', name: 'Hưng Yên', lat: 20.6464, lon: 106.0511, landmarkIcon: '🏮', landmarkLabel: 'Phố Hiến nhãn lồng' },
  { id: 'thaibinh', name: 'Thái Bình', lat: 20.4463, lon: 106.3366, landmarkIcon: '🌾', landmarkLabel: 'Quê lúa năm tấn' },
  { id: 'hanam', name: 'Hà Nam', lat: 20.5411, lon: 105.9229, landmarkIcon: '🏯', landmarkLabel: 'Tam Chúc thanh bình' },
  { id: 'namdinh', name: 'Nam Định', lat: 20.4388, lon: 106.1621, landmarkIcon: '🏛️', landmarkLabel: 'Thành Nam hiếu học' },
  { id: 'ninhbinh', name: 'Ninh Bình', lat: 20.2506, lon: 105.9745, landmarkIcon: '⛰️', landmarkLabel: 'Tràng An Cố đô Hoa Lư' },
  // Miền Trung & Tây Nguyên
  { id: 'thanhhoa', name: 'Thanh Hóa', lat: 19.8067, lon: 105.7852, landmarkIcon: '🌾', landmarkLabel: 'Xứ Thanh sông Mã' },
  { id: 'nghean', name: 'Nghệ An (Vinh)', lat: 18.6796, lon: 105.6813, landmarkIcon: '🪷', landmarkLabel: 'Xứ Nghệ Làng Sen' },
  { id: 'hatinh', name: 'Hà Tĩnh', lat: 18.3428, lon: 105.9057, landmarkIcon: '⛰️', landmarkLabel: 'Núi Hồng sông La' },
  { id: 'quangbinh', name: 'Quảng Bình', lat: 17.4689, lon: 106.6223, landmarkIcon: '🏞️', landmarkLabel: 'Vương quốc hang động Phong Nha' },
  { id: 'quangtri', name: 'Quảng Trị', lat: 16.8163, lon: 107.1003, landmarkIcon: '🏛️', landmarkLabel: 'Thành cổ Quảng Trị' },
  { id: 'quangnam', name: 'Quảng Nam (Hội An)', lat: 15.8801, lon: 108.338, landmarkIcon: '🏮', landmarkLabel: 'Phố cổ Hội An' },
  { id: 'quangngai', name: 'Quảng Ngãi', lat: 15.1214, lon: 108.8044, landmarkIcon: '🏝️', landmarkLabel: 'Đảo Lý Sơn' },
  { id: 'binhdinh', name: 'Bình Định (Quy Nhơn)', lat: 13.783, lon: 109.2197, landmarkIcon: '⛵', landmarkLabel: 'Đất Võ Trời Văn' },
  { id: 'phuyen', name: 'Phú Yên', lat: 13.0955, lon: 109.3209, landmarkIcon: '🌊', landmarkLabel: 'Hoa vàng trên cỏ xanh' },
  { id: 'khanhhoa', name: 'Khánh Hòa (Nha Trang)', lat: 12.2388, lon: 109.1967, landmarkIcon: '🏖️', landmarkLabel: 'Vịnh biển Nha Trang' },
  { id: 'ninhthuan', name: 'Ninh Thuận', lat: 11.5643, lon: 108.9886, landmarkIcon: '🍇', landmarkLabel: 'Xứ nắng gió & nho xanh' },
  { id: 'binhthuan', name: 'Bình Thuận (Phan Thiết)', lat: 10.9289, lon: 108.1021, landmarkIcon: '🏖️', landmarkLabel: 'Biển xanh Mũi Né' },
  { id: 'kontum', name: 'Kon Tum', lat: 14.3545, lon: 108.0076, landmarkIcon: '🌲', landmarkLabel: 'Măng Đen đại ngàn' },
  { id: 'gialai', name: 'Gia Lai (Pleiku)', lat: 13.9833, lon: 108.0, landmarkIcon: '☕', landmarkLabel: 'Biển Hồ Pleiku' },
  { id: 'daklak', name: 'Đắk Lắk (Buôn Ma Thuột)', lat: 12.6667, lon: 108.05, landmarkIcon: '☕', landmarkLabel: 'Thủ phủ Cà phê Tây Nguyên' },
  { id: 'daknong', name: 'Đắk Nông', lat: 12.0042, lon: 107.6907, landmarkIcon: '🌲', landmarkLabel: 'Hồ Tà Đùng Tây Nguyên' },
  { id: 'lamdong', name: 'Lâm Đồng (Đà Lạt)', lat: 11.9404, lon: 108.4583, landmarkIcon: '🌲', landmarkLabel: 'Thành phố Ngàn hoa' },
  // Miền Nam
  { id: 'binhphuoc', name: 'Bình Phước', lat: 11.535, lon: 106.8832, landmarkIcon: '🌳', landmarkLabel: 'Đất đỏ Đông Nam Bộ' },
  { id: 'tayninh', name: 'Tây Ninh', lat: 11.3107, lon: 106.0983, landmarkIcon: '⛰️', landmarkLabel: 'Núi Bà Đen nóc nhà Nam Bộ' },
  { id: 'binhduong', name: 'Bình Dương', lat: 10.9804, lon: 106.6519, landmarkIcon: '🏙️', landmarkLabel: 'Đô thị năng động miền Nam' },
  { id: 'dongnai', name: 'Đồng Nai (Biên Hòa)', lat: 10.9465, lon: 106.8243, landmarkIcon: '🌴', landmarkLabel: 'Sông Đồng Nai trù phú' },
  { id: 'bariavungtau', name: 'Bà Rịa - Vũng Tàu', lat: 10.346, lon: 107.0843, landmarkIcon: '🌊', landmarkLabel: 'Phố biển phương Nam' },
  { id: 'longan', name: 'Long An', lat: 10.5359, lon: 106.4137, landmarkIcon: '🌾', landmarkLabel: 'Cửa ngõ Đồng bằng sông Cửu Long' },
  { id: 'tiengiang', name: 'Tiền Giang (Mỹ Tho)', lat: 10.36, lon: 106.36, landmarkIcon: '🍊', landmarkLabel: 'Miệt vườn cây trái sông Tiền' },
  { id: 'bentre', name: 'Bến Tre', lat: 10.2433, lon: 106.3756, landmarkIcon: '🥥', landmarkLabel: 'Xứ Dừa Đồng Khởi' },
  { id: 'travinh', name: 'Trà Vinh', lat: 9.9347, lon: 106.3453, landmarkIcon: '🌴', landmarkLabel: 'Duyên hải xanh mát' },
  { id: 'vinhlong', name: 'Vĩnh Long', lat: 10.2537, lon: 105.9722, landmarkIcon: '🛶', landmarkLabel: 'Miền sông nước hiền hòa' },
  { id: 'dongthap', name: 'Đồng Tháp', lat: 10.4563, lon: 105.6327, landmarkIcon: '🪷', landmarkLabel: 'Đất Sen Hồng' },
  { id: 'angiang', name: 'An Giang', lat: 10.3864, lon: 105.4352, landmarkIcon: '⛰️', landmarkLabel: 'Bảy Núi Thất Sơn' },
  { id: 'kiengiang', name: 'Kiên Giang (Phú Quốc)', lat: 10.0125, lon: 105.0809, landmarkIcon: '🏝️', landmarkLabel: 'Đảo Ngọc Phú Quốc' },
  { id: 'haugiang', name: 'Hậu Giang', lat: 9.7845, lon: 105.4701, landmarkIcon: '🛶', landmarkLabel: 'Ngã Bảy sông nước' },
  { id: 'soctrang', name: 'Sóc Trăng', lat: 9.6037, lon: 105.9739, landmarkIcon: '🏯', landmarkLabel: 'Xứ sở Chùa Vàng & bánh Pía' },
  { id: 'baclieu', name: 'Bạc Liêu', lat: 9.294, lon: 105.7216, landmarkIcon: '🎶', landmarkLabel: 'Quê hương Đờn ca Tài tử' },
  { id: 'camau', name: 'Cà Mau', lat: 9.1768, lon: 105.1524, landmarkIcon: '🌊', landmarkLabel: 'Đất Mũi cực Nam Tổ quốc' },
];

function normalizeVi(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

/**
 * Gợi ý biểu tượng & mô tả đặc trưng vùng miền Việt Nam theo tên tỉnh/thành phố.
 */
export function resolveCityLandmark(cityName: string): { icon: string; label: string } {
  const norm = normalizeVi(cityName);

  for (const c of VIETNAM_CITIES) {
    const cNorm = normalizeVi(c.name);
    const shortName = cNorm.replace(/\s*\([^)]*\)/g, '').trim();
    const parenMatch = cNorm.match(/\(([^)]+)\)/);
    const alias = parenMatch ? parenMatch[1].trim() : '';

    if (
      norm.includes(shortName) ||
      (alias && norm.includes(alias)) ||
      (c.id === 'hcm' && (norm.includes('ho chi minh') || norm.includes('saigon') || norm.includes('sai gon'))) ||
      (c.id === 'hanoi' && norm.includes('hanoi')) ||
      (c.id === 'hue' && norm.includes('hue'))
    ) {
      return {
        icon: c.landmarkIcon ?? '🇻🇳',
        label: c.landmarkLabel ?? 'Việt Nam',
      };
    }
  }
  return { icon: '🏡', label: 'Quê hương Việt Nam' };
}

/**
 * Tìm tỉnh/thành Việt Nam gần tọa độ (lat, lon) nhất bằng công thức Haversine (hoạt động 100% offline).
 */
export function findNearestVietnamCity(lat: number, lon: number): VietnamCity {
  let nearest = VIETNAM_CITIES[0];
  let bestDist = Number.POSITIVE_INFINITY;
  const toRad = Math.PI / 180;

  for (const city of VIETNAM_CITIES) {
    const dLat = (city.lat - lat) * toRad;
    const dLon = (city.lon - lon) * toRad;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat * toRad) *
        Math.cos(city.lat * toRad) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const dist = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    if (dist < bestDist) {
      bestDist = dist;
      nearest = city;
    }
  }
  return nearest;
}

/**
 * Dịch ngược tọa độ GPS (lat, lon) thành tên Quận/Huyện + Tỉnh/Thành phố bằng Tiếng Việt.
 * Luôn có dự phòng offline 63 tỉnh/thành nên không bao giờ bị rơi về chữ "Vị trí hiện tại".
 */
export async function reverseGeocodeVietnam(
  lat: number,
  lon: number,
): Promise<VietnamCity> {
  const nearest = findNearestVietnamCity(lat, lon);
  try {
    const url =
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=vi`;
    const res = await fetch(url);
    if (res.ok) {
      const json = (await res.json()) as {
        locality?: string;
        city?: string;
        principalSubdivision?: string;
      };
      const clean = (s?: string) =>
        (s ?? '')
          .replace(/^(Thành phố|Tỉnh|Quận|Huyện|Thị xã)\s+/i, '')
          .trim();

      const locality = clean(json.locality);
      const city = clean(json.city);
      const province = clean(json.principalSubdivision);

      const primary = city || province || nearest.name.replace(/\s*\([^)]*\)/g, '');
      let displayName = primary;
      if (
        locality &&
        normalizeVi(locality) !== normalizeVi(primary) &&
        !normalizeVi(primary).includes(normalizeVi(locality))
      ) {
        displayName = `${locality}, ${primary}`;
      }

      if (displayName) {
        const lm = resolveCityLandmark(`${displayName} ${province}`);
        return {
          id: 'gps',
          name: displayName,
          lat: Number(lat.toFixed(4)),
          lon: Number(lon.toFixed(4)),
          landmarkIcon: lm.icon,
          landmarkLabel: lm.label,
        };
      }
    }
  } catch {
    // Rơi về tìm tỉnh/thành gần nhất offline
  }

  return {
    id: 'gps',
    name: nearest.name.replace(/\s*\([^)]*\)/g, ''),
    lat: Number(lat.toFixed(4)),
    lon: Number(lon.toFixed(4)),
    landmarkIcon: nearest.landmarkIcon,
    landmarkLabel: nearest.landmarkLabel,
  };
}

/**
 * Tìm kiếm địa điểm Việt Nam theo tên (kết hợp 63 tỉnh/thành offline + Open-Meteo Geocoding cho mọi huyện/xã).
 */
export async function searchVietnamLocations(query: string): Promise<VietnamCity[]> {
  const q = normalizeVi(query);
  if (!q) return VIETNAM_CITIES.slice(0, 12);

  const localMatches = VIETNAM_CITIES.filter((c) => normalizeVi(c.name).includes(q)).slice(
    0,
    8,
  );

  if (q.length < 2) return localMatches;

  try {
    const url =
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}` +
      `&count=6&language=vi&countryCode=VN&format=json`;
    const res = await fetch(url);
    if (!res.ok) return localMatches;
    const json = (await res.json()) as {
      results?: Array<{
        id: number;
        name: string;
        admin1?: string;
        latitude: number;
        longitude: number;
      }>;
    };
    const remote: VietnamCity[] = (json.results ?? []).map((item) => {
      const label =
        item.admin1 && normalizeVi(item.admin1) !== normalizeVi(item.name)
          ? `${item.name}, ${item.admin1.replace(/^Tỉnh\s+|^Thành phố\s+/i, '')}`
          : item.name;
      const lm = resolveCityLandmark(`${label} ${item.admin1 ?? ''}`);
      return {
        id: `geo-${item.id}`,
        name: label,
        lat: Number(item.latitude.toFixed(4)),
        lon: Number(item.longitude.toFixed(4)),
        landmarkIcon: lm.icon,
        landmarkLabel: lm.label,
      };
    });

    const seen = new Set(localMatches.map((c) => normalizeVi(c.name)));
    const merged = [...localMatches];
    for (const r of remote) {
      const key = normalizeVi(r.name);
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(r);
      }
    }
    return merged.slice(0, 10);
  } catch {
    return localMatches;
  }
}

const CITY_STORAGE_KEY = 'lich-viet-weather-city-v1';
const CACHE_STORAGE_KEY = 'lich-viet-weather-cache-v1';

export function mapWmoWeatherCode(
  code: number,
  isDay = true,
): { icon: string; description: string; shortDesc: string } {
  if (code === 0) {
    return {
      icon: isDay ? '☀️' : '🌙',
      description: isDay ? 'Trời quang, nắng đẹp' : 'Trời quang, đêm mát',
      shortDesc: isDay ? 'Nắng đẹp' : 'Trời quang',
    };
  }
  if (code === 1) {
    return {
      icon: isDay ? '🌤️' : '🌙',
      description: isDay ? 'Ít mây, nắng nhẹ' : 'Đêm ít mây',
      shortDesc: 'Ít mây',
    };
  }
  if (code === 2) {
    return {
      icon: isDay ? '⛅' : '☁️',
      description: 'Có mây rải rác',
      shortDesc: 'Có mây',
    };
  }
  if (code === 3) return { icon: '☁️', description: 'Nhiều mây, âm u', shortDesc: 'Nhiều mây' };
  if (code === 45 || code === 48) {
    return { icon: '🌫️', description: 'Có sương mù', shortDesc: 'Sương mù' };
  }
  if (code >= 51 && code <= 57) {
    return { icon: '🌦️', description: 'Mưa phùn nhẹ', shortDesc: 'Mưa phùn' };
  }
  if (code >= 61 && code <= 65) {
    return { icon: '🌧️', description: 'Có mưa rào', shortDesc: 'Có mưa' };
  }
  if (code >= 66 && code <= 67) {
    return { icon: '🌧️', description: 'Mưa lạnh', shortDesc: 'Mưa lạnh' };
  }
  if (code >= 71 && code <= 77) {
    return { icon: '❄️', description: 'Tuyết rơi', shortDesc: 'Tuyết' };
  }
  if (code >= 80 && code <= 82) {
    return { icon: '🌦️', description: 'Mưa rào từng đợt', shortDesc: 'Mưa rào' };
  }
  if (code >= 95 && code <= 99) {
    return { icon: '⛈️', description: 'Mưa dông, có sấm sét', shortDesc: 'Mưa dông' };
  }
  return { icon: isDay ? '🌤️' : '🌙', description: 'Thời tiết ôn hòa', shortDesc: 'Ôn hòa' };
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
          landmarkIcon: parsed.landmarkIcon,
          landmarkLabel: parsed.landmarkLabel,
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
 * Lấy thời tiết hiện tại & dự báo 5 ngày từ Open-Meteo (ưu tiên mô hình độ phân giải cao best_match/ECMWF,
 * chuẩn múi giờ Asia/Ho_Chi_Minh, phân biệt ngày/đêm, tự dịch ngược tên vị trí nếu lưu nhãn cũ).
 */
export async function fetchVietnamWeather(city: VietnamCity): Promise<WeatherData> {
  let resolvedCity = city;
  if (
    !city.name ||
    normalizeVi(city.name) === 'vi tri hien tai' ||
    normalizeVi(city.name) === 'viet nam'
  ) {
    resolvedCity = await reverseGeocodeVietnam(city.lat, city.lon);
    saveSelectedCity(resolvedCity);
  }

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${resolvedCity.lat}&longitude=${resolvedCity.lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,is_day,weather_code,wind_speed_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
    `&wind_speed_unit=kmh&models=best_match&timezone=Asia%2FHo_Chi_Minh&forecast_days=5`;

  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Không thể tải dữ liệu thời tiết (HTTP ${res.status})`);
  }
  const json = (await res.json()) as {
    current: {
      temperature_2m: number;
      relative_humidity_2m: number;
      apparent_temperature: number;
      precipitation?: number;
      is_day?: number;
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

  const isDay = json.current.is_day !== 0;
  const curMap = mapWmoWeatherCode(json.current.weather_code, isDay);
  const forecast: DailyForecastItem[] = json.daily.time.map((date, idx) => {
    const code = json.daily.weather_code[idx] ?? 0;
    const mapped = mapWmoWeatherCode(code, true);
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

  const landmark = resolveCityLandmark(resolvedCity.name);
  const cleanCityName = resolvedCity.name.replace(/\s*\([^)]*\)/g, '');
  const data: WeatherData = {
    cityName: cleanCityName,
    cityIcon: resolvedCity.landmarkIcon ?? landmark.icon,
    cityLandmark: resolvedCity.landmarkLabel ?? landmark.label,
    lat: resolvedCity.lat,
    lon: resolvedCity.lon,
    temp: Math.round(json.current.temperature_2m),
    feelsLike: Math.round(json.current.apparent_temperature),
    humidity: Math.round(json.current.relative_humidity_2m),
    windSpeed: Math.round(json.current.wind_speed_10m),
    precipitation: Number((json.current.precipitation ?? 0).toFixed(1)),
    isDay,
    weatherCode: json.current.weather_code,
    icon: curMap.icon,
    description: curMap.description,
    tempMax: forecast[0]?.tempMax ?? Math.round(json.current.temperature_2m),
    tempMin: forecast[0]?.tempMin ?? Math.round(json.current.temperature_2m),
    forecast,
    updatedAt: Date.now(),
    sourceLabel: 'Open-Meteo ECMWF/GFS',
  };

  saveCachedWeather(data);

  // Đồng bộ thẳng sang Android Home Screen Widget (nếu đang chạy app Android)
  if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android') {
    const weatherText = `${data.icon} ${data.temp}°C ${curMap.shortDesc} · 💧${data.humidity}% · ${data.cityIcon} ${data.cityName}`;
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
 * Xác định thành phố dự phòng theo IP (kết hợp dịch ngược ra tỉnh/thành Tiếng Việt chuẩn).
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
    return await reverseGeocodeVietnam(lat, lon);
  } catch {
    return null;
  }
}
