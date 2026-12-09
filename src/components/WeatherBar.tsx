import {
  ChevronDown,
  ChevronUp,
  Droplets,
  LocateFixed,
  MapPin,
  RefreshCw,
  Wind,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  detectCityByIp,
  fetchVietnamWeather,
  loadCachedWeather,
  loadSavedCity,
  saveSelectedCity,
  VIETNAM_CITIES,
  type VietnamCity,
  type WeatherData,
} from '../services/weather';

function formatShortDate(isoDate: string, idx: number): string {
  if (idx === 0) return 'Hôm nay';
  if (idx === 1) return 'Ngày mai';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}`;
}

export function WeatherBar() {
  const [city, setCity] = useState<VietnamCity>(loadSavedCity);
  const [weather, setWeather] = useState<WeatherData | null>(loadCachedWeather);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadWeather = useCallback(async (targetCity: VietnamCity) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchVietnamWeather(targetCity);
      setWeather(data);
    } catch {
      setErrorMsg('Đang hiển thị dữ liệu gần nhất (ngoại tuyến).');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    saveSelectedCity(city);
    loadWeather(city);
  }, [city, loadWeather]);

  const handleCityChange = (id: string) => {
    const found = VIETNAM_CITIES.find((c) => c.id === id);
    if (found) setCity(found);
  };

  const handleUseGps = async () => {
    setLoading(true);
    setErrorMsg(null);

    const fallbackToIp = async () => {
      const ipCity = await detectCityByIp();
      if (ipCity) {
        setCity(ipCity);
        setErrorMsg(`Đã tự động nhận diện khu vực: ${ipCity.name}.`);
      } else {
        setLoading(false);
        setErrorMsg('Không thể tự định vị — bạn hãy chọn tỉnh/thành trong danh sách.');
      }
    };

    // Trên Electron Desktop (Windows/macOS), Chromium không có Google Geolocation key -> định vị nhanh qua IP
    if (window.lichVietDesktop || !('geolocation' in navigator)) {
      await fallbackToIp();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCity({
          id: 'gps',
          name: 'Vị trí hiện tại',
          lat: Number(pos.coords.latitude.toFixed(4)),
          lon: Number(pos.coords.longitude.toFixed(4)),
        });
      },
      () => {
        void fallbackToIp();
      },
      { timeout: 6000, enableHighAccuracy: false },
    );
  };

  return (
    <section className="mb-5 rounded-2xl border border-amber-200/80 bg-white/85 px-4 py-3 shadow-2xs backdrop-blur-xs dark:border-amber-900/35 dark:bg-stone-900/75">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Thông tin thời tiết hiện tại */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl leading-none" aria-hidden="true">
              {weather?.icon ?? '🌤️'}
            </span>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="tabular-nums text-xl font-extrabold text-stone-900 dark:text-stone-100">
                  {weather ? `${weather.temp}°C` : '--°C'}
                </span>
                <span className="text-xs font-semibold text-red-800 dark:text-amber-300">
                  {weather?.description ?? 'Đang tải thời tiết...'}
                </span>
                {weather && (
                  <span className="hidden rounded-full bg-amber-100/80 px-2 py-0.5 text-[10px] font-bold text-amber-900 sm:inline-flex dark:bg-amber-950/60 dark:text-amber-200">
                    {weather.cityIcon} {weather.cityLandmark}
                  </span>
                )}
              </div>
              {weather && (
                <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-stone-500 dark:text-stone-400">
                  <span>
                    Cảm giác {weather.feelsLike}° · Cao {weather.tempMax}° / Thấp {weather.tempMin}°
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    <Droplets className="h-3 w-3 text-sky-500" />
                    {weather.humidity}%
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    <Wind className="h-3 w-3 text-teal-500" />
                    {weather.windSpeed} km/h
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Chọn thành phố + GPS + Dự báo 5 ngày */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50/60 px-2 py-1 text-xs dark:border-stone-700 dark:bg-stone-800">
            <MapPin className="h-3.5 w-3.5 text-red-600 dark:text-amber-400" />
            <select
              aria-label="Chọn tỉnh thành xem thời tiết"
              value={city.id === 'gps' ? 'gps' : city.id}
              onChange={(e) => handleCityChange(e.target.value)}
              className="bg-transparent font-bold text-stone-800 outline-none dark:text-stone-100"
            >
              {city.id === 'gps' && <option value="gps">Vị trí hiện tại</option>}
              {VIETNAM_CITIES.map((c) => (
                <option key={c.id} value={c.id} className="text-stone-900">
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleUseGps}
            title="Lấy thời tiết theo vị trí hiện tại (GPS)"
            className="rounded-xl border border-amber-200 bg-white p-1.5 text-stone-600 transition hover:bg-amber-50 hover:text-red-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            <LocateFixed className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => loadWeather(city)}
            disabled={loading}
            title="Làm mới thời tiết"
            className="rounded-xl border border-amber-200 bg-white p-1.5 text-stone-600 transition hover:bg-amber-50 hover:text-red-700 disabled:opacity-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {weather && weather.forecast.length > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-amber-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              5 ngày
              {expanded ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <p className="mt-1.5 text-[11px] text-amber-700 dark:text-amber-300">
          {errorMsg}
        </p>
      )}

      {/* Dự báo 5 ngày tới */}
      {expanded && weather && weather.forecast.length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-amber-200/60 pt-3 sm:grid-cols-5 dark:border-stone-800">
          {weather.forecast.map((day, idx) => (
            <div
              key={day.date}
              className="rounded-xl border border-amber-100 bg-amber-50/40 p-2 text-center text-xs dark:border-stone-800 dark:bg-stone-800/40"
            >
              <div className="font-bold text-stone-700 dark:text-stone-200">
                {formatShortDate(day.date, idx)}
              </div>
              <div className="my-1 text-xl leading-none">{day.icon}</div>
              <div className="tabular-nums font-extrabold text-stone-900 dark:text-stone-100">
                {day.tempMax}° <span className="font-normal text-stone-400">/ {day.tempMin}°</span>
              </div>
              <div className="mt-0.5 text-[10px] text-sky-700 dark:text-sky-300">
                Mưa: {day.precipProb}%
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
