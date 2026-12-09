import { Maximize2, Pin, PinOff, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { formatLunarMonthName, getFullDayInfo } from '../core/lunar';
import { getProverbForJd } from '../data/proverbs';
import { useLiveClock } from '../hooks/useLiveClock';
import {
  fetchVietnamWeather,
  loadCachedWeather,
  loadSavedCity,
  type WeatherData,
} from '../services/weather';
import {
  CornerFlourish,
  MoonPhaseVisual,
  TrongDongPattern,
  ZODIAC_CHIBI_SYMBOLS,
} from './VietnameseArt';

export function DesktopWidgetView() {
  const { todaySolar } = useLiveClock();
  const [pinned, setPinned] = useState(true);
  const [weather, setWeather] = useState<WeatherData | null>(loadCachedWeather);

  useEffect(() => {
    document.documentElement.style.background = 'transparent';
    document.body.style.background = 'transparent';
    document.body.style.overflow = 'hidden';

    const syncWeather = () => {
      fetchVietnamWeather(loadSavedCity())
        .then(setWeather)
        .catch(() => {
          // Giữ dữ liệu cache khi mất mạng
        });
    };
    syncWeather();
    const timer = window.setInterval(syncWeather, 30 * 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const dayInfo = useMemo(
    () => getFullDayInfo(todaySolar.day, todaySolar.month, todaySolar.year),
    [todaySolar],
  );
  const proverb = useMemo(() => getProverbForJd(dayInfo.lunar.jd), [dayInfo.lunar.jd]);
  const isHoangDao = dayInfo.astrology.dayQuality === 'hoang-dao';
  const zodiacIcon = ZODIAC_CHIBI_SYMBOLS[dayInfo.astrology.yearCanChi.chiIndex];

  const handleTogglePin = () => {
    const next = !pinned;
    setPinned(next);
    window.lichVietDesktop?.setWidgetPinned?.(next);
  };

  return (
    <div className="select-none p-1.5">
      <div className="relative overflow-hidden rounded-3xl border border-amber-300/60 bg-gradient-to-br from-[#8f1212] via-[#b91c1c] to-[#b45309] p-4 text-white shadow-2xl">
        <TrongDongPattern className="pointer-events-none absolute -top-10 -right-10 h-44 w-44 text-amber-200/15" />
        <CornerFlourish className="pointer-events-none absolute top-2 left-2 h-5 w-5 text-amber-300/60" />

        {/* Thanh kéo thả cửa sổ & nút điều khiển */}
        <div
          style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
          className="relative flex cursor-move items-center justify-between gap-2 pb-2"
        >
          <span className="text-[11px] font-bold tracking-wide text-amber-100 uppercase">
            🏮 Lịch Việt · T{dayInfo.solar.month}/{dayInfo.solar.year}
          </span>
          <div
            style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
            className="flex items-center gap-1"
          >
            <button
              type="button"
              onClick={handleTogglePin}
              title={pinned ? 'Bỏ ghim trên cùng' : 'Ghim luôn hiện trên cùng'}
              className={`rounded-lg p-1 transition ${
                pinned
                  ? 'bg-amber-300/25 text-amber-200'
                  : 'text-white/70 hover:bg-white/15'
              }`}
            >
              {pinned ? <Pin className="h-3.5 w-3.5" /> : <PinOff className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => window.lichVietDesktop?.openMainWindow?.()}
              title="Mở ứng dụng Lịch Việt"
              className="rounded-lg p-1 text-white/80 hover:bg-white/15 hover:text-white"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => window.lichVietDesktop?.hideWidget?.()}
              title="Ẩn Mini Widget"
              className="rounded-lg p-1 text-white/80 hover:bg-white/15 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Dương lịch & Âm lịch */}
        <div className="relative mt-1 flex items-center justify-between gap-3">
          <div>
            <div className="font-display tabular-nums text-6xl font-black leading-none text-white drop-shadow-sm">
              {dayInfo.solar.day}
            </div>
            <div className="mt-1 text-sm font-bold text-amber-100">
              {dayInfo.weekdayName}
            </div>
            <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-black/25 px-2 py-0.5 text-[10px] font-bold text-amber-100">
              <Sparkles className="h-3 w-3 text-emerald-300" />
              {isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'}
            </div>
          </div>

          <div className="flex flex-col items-end rounded-2xl border border-amber-200/30 bg-black/25 px-3 py-2 text-right backdrop-blur-sm">
            <div className="flex items-center gap-1.5">
              <MoonPhaseVisual lunarDay={dayInfo.lunar.day} size={30} />
              <div className="font-display tabular-nums text-3xl font-extrabold leading-none">
                {dayInfo.lunar.day}
              </div>
            </div>
            <div className="mt-1 text-[11px] font-semibold text-amber-100">
              {formatLunarMonthName(dayInfo.lunar.month, dayInfo.lunar.isLeapMonth)}
            </div>
            <div className="mt-0.5 text-[10px] text-amber-200/90">
              {zodiacIcon} {dayInfo.astrology.yearCanChi.label}
            </div>
            <div className="text-[10px] text-amber-100/80">
              Ngày {dayInfo.astrology.dayCanChi.label}
            </div>
          </div>
        </div>

        {/* Thời tiết hiện tại kèm biểu tượng địa danh nơi ở */}
        {weather && (
          <div className="relative mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-black/25 px-2.5 py-1.5 text-[11px] font-semibold text-amber-100">
            <span className="truncate">
              {weather.icon} {weather.temp}°C · {weather.cityIcon ?? '🏡'} {weather.cityName}
            </span>
            <span className="shrink-0 text-[10px] text-amber-200/90">
              {weather.description}
            </span>
          </div>
        )}

        {/* Ngày lễ (nếu có) */}
        {dayInfo.holidays.length > 0 && (
          <div className="relative mt-2.5 truncate rounded-xl bg-amber-400/20 px-2.5 py-1 text-[11px] font-bold text-amber-100">
            🎉 {dayInfo.holidays[0].name}
          </div>
        )}

        {/* Câu Tục ngữ / Thành ngữ mỗi ngày */}
        <div className="relative mt-3 rounded-2xl bg-[#fffbeb]/95 px-3 py-2.5 text-[#7f1d1d] shadow-xs">
          <p className="text-xs leading-snug font-bold italic">
            {proverb.icon} “{proverb.text}”
          </p>
          <div className="mt-1 text-right text-[10px] font-semibold text-amber-800/80">
            — {proverb.source}
          </div>
        </div>
      </div>
    </div>
  );
}
