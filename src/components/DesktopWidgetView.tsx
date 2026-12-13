import { Maximize2, Pin, PinOff, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  formatLunarMonthName,
  getFullDayInfo,
  getNextTetCountdown,
} from '../core/lunar';
import { getProverbForJd } from '../data/proverbs';
import { useLiveClock } from '../hooks/useLiveClock';
import {
  fetchVietnamWeather,
  loadCachedWeather,
  loadSavedCity,
  type WeatherData,
} from '../services/weather';
import {
  buildWidgetBackgroundCss,
  loadWidgetConfig,
  WIDGET_CONFIG_EVENT,
  WIDGET_CONFIG_STORAGE_KEY,
  type WidgetConfig,
} from '../services/widgetConfig';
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
  const [config, setConfig] = useState<WidgetConfig>(loadWidgetConfig);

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

    const onStorage = (e: StorageEvent) => {
      if (e.key === WIDGET_CONFIG_STORAGE_KEY) {
        setConfig(loadWidgetConfig());
      } else if (e.key === 'lich-viet-weather-city-v1') {
        syncWeather();
      }
    };
    const onCustomConfig = () => setConfig(loadWidgetConfig());

    window.addEventListener('storage', onStorage);
    window.addEventListener(WIDGET_CONFIG_EVENT, onCustomConfig);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(WIDGET_CONFIG_EVENT, onCustomConfig);
    };
  }, []);

  const dayInfo = useMemo(
    () => getFullDayInfo(todaySolar.day, todaySolar.month, todaySolar.year),
    [todaySolar],
  );
  const tetCountdown = useMemo(() => getNextTetCountdown(todaySolar), [todaySolar]);
  const proverb = useMemo(() => getProverbForJd(dayInfo.lunar.jd), [dayInfo.lunar.jd]);
  const isHoangDao = dayInfo.astrology.dayQuality === 'hoang-dao';
  const zodiacIcon = ZODIAC_CHIBI_SYMBOLS[dayInfo.astrology.yearCanChi.chiIndex];

  const hoangDaoHoursText = useMemo(
    () =>
      dayInfo.astrology.auspiciousHours
        .filter((h) => h.isAuspicious)
        .slice(0, 4)
        .map((h) => h.chi)
        .join(' · '),
    [dayInfo],
  );

  const bgStyle = useMemo(
    () => buildWidgetBackgroundCss(config.theme, config.opacity),
    [config.theme, config.opacity],
  );

  const handleTogglePin = () => {
    const next = !pinned;
    setPinned(next);
    window.lichVietDesktop?.setWidgetPinned?.(next);
  };

  return (
    <div className="select-none p-1.5">
      <div
        style={{
          background: bgStyle.background,
          borderColor: bgStyle.borderColor,
        }}
        className={`relative overflow-hidden rounded-3xl border text-white shadow-2xl transition-all ${
          config.compactMode ? 'p-3' : 'p-4'
        }`}
      >
        {config.opacity >= 35 && (
          <>
            <TrongDongPattern className="pointer-events-none absolute -top-10 -right-10 h-44 w-44 text-amber-200/15" />
            <CornerFlourish className="pointer-events-none absolute top-2 left-2 h-5 w-5 text-amber-300/60" />
          </>
        )}

        {/* Thanh kéo thả cửa sổ & nút điều khiển */}
        <div
          style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
          className="relative flex cursor-move items-center justify-between gap-2 pb-2"
        >
          {config.showHeader ? (
            <span className="text-[11px] font-bold tracking-wide text-amber-100 uppercase drop-shadow-xs">
              🏮 Lịch Việt · T{dayInfo.solar.month}/{dayInfo.solar.year}
            </span>
          ) : (
            <span className="text-[10px] font-semibold text-white/60">Lịch Việt</span>
          )}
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
            <div
              className={`font-display tabular-nums font-black leading-none text-white drop-shadow ${
                config.compactMode ? 'text-5xl' : 'text-6xl'
              }`}
            >
              {dayInfo.solar.day}
            </div>
            <div className="mt-1 text-sm font-bold text-amber-100 drop-shadow-xs">
              {dayInfo.weekdayName}
            </div>
            {config.showHeader && (
              <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-bold text-amber-100">
                <Sparkles className="h-3 w-3 text-emerald-300" />
                {isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'}
              </div>
            )}
          </div>

          <div className="flex flex-col items-end rounded-2xl border border-amber-200/30 bg-black/30 px-3 py-2 text-right backdrop-blur-sm">
            <div className="flex items-center gap-1.5">
              <MoonPhaseVisual lunarDay={dayInfo.lunar.day} size={28} />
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
        {config.showWeather && weather && (
          <div className="relative mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-black/30 px-2.5 py-1.5 text-[11px] font-semibold text-amber-100">
            <span className="truncate">
              {weather.icon} {weather.temp}°C · 💧{weather.humidity}% · {weather.cityIcon ?? '🏡'} {weather.cityName}
            </span>
            <span className="shrink-0 text-[10px] text-amber-200/90">
              {weather.description}
            </span>
          </div>
        )}

        {/* Giờ Hoàng Đạo & Đếm ngược Tết / Ngày lễ */}
        {(config.showHoangDaoHours || config.showCountdown) && (
          <div className="relative mt-2 flex flex-wrap items-center justify-between gap-1.5 text-[10.5px] font-semibold text-amber-100">
            {config.showHoangDaoHours && (
              <span className="truncate rounded-xl bg-black/30 px-2 py-1">
                ⏰ Giờ tốt: {hoangDaoHoursText}
              </span>
            )}
            {config.showCountdown && (
              <span className="truncate rounded-xl bg-black/30 px-2 py-1 text-amber-200">
                {dayInfo.holidays.length > 0
                  ? `🎉 ${dayInfo.holidays[0].name}`
                  : `🏮 Tết: ${tetCountdown.daysRemaining} ngày`}
              </span>
            )}
          </div>
        )}

        {/* Câu Tục ngữ / Thành ngữ mỗi ngày */}
        {config.showProverb && (
          <div
            className="relative mt-2.5 rounded-2xl px-3 py-2 shadow-xs"
            style={{
              backgroundColor:
                config.opacity < 30
                  ? 'rgba(0, 0, 0, 0.42)'
                  : `rgba(255, 251, 235, ${Math.max(0.75, config.opacity / 100)})`,
              color: config.opacity < 30 ? '#FEF3C7' : '#7F1D1D',
            }}
          >
            <p className="text-xs leading-snug font-bold italic">
              {proverb.icon} “{proverb.text}”
            </p>
            <div className="mt-1 text-right text-[10px] font-semibold opacity-80">
              — {proverb.source}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
