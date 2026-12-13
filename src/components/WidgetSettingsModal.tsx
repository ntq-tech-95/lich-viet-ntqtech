import { Check, LayoutGrid, Monitor, RotateCcw, Sliders, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  formatLunarMonthName,
  getFullDayInfo,
  getNextTetCountdown,
  getTodaySolar,
} from '../core/lunar';
import { getProverbForJd } from '../data/proverbs';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { loadCachedWeather } from '../services/weather';
import {
  buildWidgetBackgroundCss,
  DEFAULT_WIDGET_CONFIG,
  loadWidgetConfig,
  saveAndSyncWidgetConfig,
  WIDGET_THEMES,
  type WidgetConfig,
} from '../services/widgetConfig';
import { MoonPhaseVisual, ZODIAC_CHIBI_SYMBOLS } from './VietnameseArt';

interface WidgetSettingsModalProps {
  onClose: () => void;
  onToggleDesktopWidget?: () => void;
}

const OPACITY_PRESETS = [
  { label: 'Trong suốt 0%', value: 0 },
  { label: 'Mờ nhẹ 35%', value: 35 },
  { label: 'Kính mờ 65%', value: 65 },
  { label: 'Cân bằng 85%', value: 85 },
  { label: 'Đậm 100%', value: 100 },
];

export function WidgetSettingsModal({
  onClose,
  onToggleDesktopWidget,
}: WidgetSettingsModalProps) {
  useEscapeKey(onClose);

  const [config, setConfig] = useState<WidgetConfig>(loadWidgetConfig);
  const [savedNotice, setSavedNotice] = useState(false);

  const today = useMemo(() => getTodaySolar(), []);
  const dayInfo = useMemo(
    () => getFullDayInfo(today.day, today.month, today.year),
    [today],
  );
  const tetCountdown = useMemo(() => getNextTetCountdown(today), [today]);
  const proverb = useMemo(() => getProverbForJd(dayInfo.lunar.jd), [dayInfo.lunar.jd]);
  const weather = useMemo(() => loadCachedWeather(), []);

  const hoangDaoHoursText = useMemo(() => {
    const good = dayInfo.astrology.auspiciousHours
      .filter((h) => h.isAuspicious)
      .slice(0, 4)
      .map((h) => h.chi);
    return good.join(' · ');
  }, [dayInfo]);

  const bgStyle = useMemo(
    () => buildWidgetBackgroundCss(config.theme, config.opacity),
    [config.theme, config.opacity],
  );

  const isHoangDao = dayInfo.astrology.dayQuality === 'hoang-dao';
  const zodiacIcon = ZODIAC_CHIBI_SYMBOLS[dayInfo.astrology.yearCanChi.chiIndex];

  const updateField = <K extends keyof WidgetConfig>(key: K, value: WidgetConfig[K]) => {
    const next = { ...config, [key]: value };
    setConfig(next);
    setSavedNotice(false);
    void saveAndSyncWidgetConfig(next);
  };

  const handleApplyAndShowFeedback = async () => {
    await saveAndSyncWidgetConfig(config);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  const handleReset = () => {
    setConfig({ ...DEFAULT_WIDGET_CONFIG });
    void saveAndSyncWidgetConfig(DEFAULT_WIDGET_CONFIG);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const pillBgClass =
    config.opacity < 30
      ? 'bg-black/35 border border-white/25'
      : 'bg-black/25 border border-amber-200/25';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-xs sm:p-5"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-amber-200 bg-[#fffaf2] shadow-2xl dark:border-amber-900/50 dark:bg-[#19120e]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-200/70 bg-gradient-to-r from-red-800 via-red-700 to-amber-700 px-5 py-4 text-white dark:border-amber-900/40">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
              <Sliders className="h-5 w-5 text-amber-200" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold leading-tight">
                Tùy chỉnh Widget Lịch Việt
              </h2>
              <p className="text-xs text-amber-100/90">
                Chỉnh độ trong suốt, màu nền &amp; thành phần hiển thị theo ý thích
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-xl p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 overflow-y-auto p-5">
          {/* Xem trước trực tiếp trên nền hình nền mô phỏng */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold tracking-wide text-stone-600 uppercase dark:text-stone-300">
                Xem trước trên màn hình chính
              </span>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
                Độ đậm nền: {config.opacity}% ({100 - config.opacity}% trong suốt)
              </span>
            </div>

            <div
              className="relative overflow-hidden rounded-2xl p-4 shadow-inner"
              style={{
                background:
                  'linear-gradient(155deg, #3b6ca8 0%, #6495c2 38%, #c9a78c 72%, #3a4a63 100%)',
              }}
            >
              {/* Widget preview card */}
              <div
                style={{
                  background: bgStyle.background,
                  borderColor: bgStyle.borderColor,
                }}
                className={`mx-auto max-w-md rounded-2xl border text-white shadow-lg transition-all ${
                  config.compactMode ? 'p-3' : 'p-4'
                }`}
              >
                {config.showHeader && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold tracking-wide text-amber-100 drop-shadow-xs">
                      🏮 LỊCH VIỆT · THÁNG {dayInfo.solar.month} / {dayInfo.solar.year}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold text-white ${pillBgClass}`}
                    >
                      {isHoangDao ? '✨ Hoàng Đạo' : '☁️ Hắc Đạo'}
                    </span>
                  </div>
                )}

                <div
                  className={`flex items-center justify-between gap-3 ${
                    config.showHeader ? 'mt-2' : ''
                  }`}
                >
                  <div>
                    <div
                      className={`font-display tabular-nums font-black leading-none text-white drop-shadow ${
                        config.compactMode ? 'text-4xl' : 'text-5xl'
                      }`}
                    >
                      {dayInfo.solar.day}
                    </div>
                    <div className="mt-1 text-xs font-bold text-amber-200 drop-shadow-xs">
                      {dayInfo.weekdayName}
                    </div>
                  </div>

                  <div className={`rounded-xl px-3 py-1.5 text-right ${pillBgClass}`}>
                    <div className="flex items-center justify-end gap-1.5">
                      <MoonPhaseVisual lunarDay={dayInfo.lunar.day} size={20} />
                      <span className="text-base font-extrabold text-white">
                        {dayInfo.lunar.day} ÂL
                      </span>
                    </div>
                    <div className="text-[11px] font-bold text-amber-100">
                      {formatLunarMonthName(
                        dayInfo.lunar.month,
                        dayInfo.lunar.isLeapMonth,
                      )}
                    </div>
                    <div className="text-[10px] text-amber-200/95">
                      {zodiacIcon} {dayInfo.astrology.yearCanChi.label} ·{' '}
                      {dayInfo.astrology.dayCanChi.label}
                    </div>
                  </div>
                </div>

                {config.showWeather && (
                  <div
                    className={`mt-2 truncate rounded-xl px-2.5 py-1 text-[11px] font-bold text-amber-100 ${pillBgClass}`}
                  >
                    {weather
                      ? `${weather.icon} ${weather.temp}°C ${weather.description} · 💧${weather.humidity}% · ${weather.cityIcon} ${weather.cityName}`
                      : '🌤️ 24°C Ít mây · 💧72% · 🏛️ Hà Nội'}
                  </div>
                )}

                {(config.showHoangDaoHours || config.showCountdown) && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 text-[10.5px] font-semibold text-amber-100">
                    {config.showHoangDaoHours && (
                      <span className={`rounded-lg px-2 py-0.5 ${pillBgClass}`}>
                        ⏰ Giờ tốt: {hoangDaoHoursText}
                      </span>
                    )}
                    {config.showCountdown && (
                      <span className={`rounded-lg px-2 py-0.5 ${pillBgClass}`}>
                        {dayInfo.holidays.length > 0
                          ? `🎉 ${dayInfo.holidays[0].name}`
                          : `🏮 Còn ${tetCountdown.daysRemaining} ngày đến Tết`}
                      </span>
                    )}
                  </div>
                )}

                {config.showProverb && (
                  <div
                    className="mt-2 rounded-xl px-2.5 py-1.5 text-[11px] font-bold italic"
                    style={{
                      backgroundColor:
                        config.opacity < 30
                          ? 'rgba(0, 0, 0, 0.35)'
                          : `rgba(255, 251, 235, ${Math.max(0.75, config.opacity / 100)})`,
                      color: config.opacity < 30 ? '#FEF3C7' : '#7F1D1D',
                    }}
                  >
                    {proverb.icon} “{proverb.text}”
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Điều chỉnh độ trong suốt */}
          <div className="rounded-2xl border border-amber-200/80 bg-white p-4 dark:border-stone-800 dark:bg-stone-900/70">
            <div className="flex items-center justify-between">
              <label
                htmlFor="widget-opacity-slider"
                className="text-sm font-bold text-stone-800 dark:text-stone-100"
              >
                Độ trong suốt nền Widget
              </label>
              <span className="tabular-nums text-xs font-extrabold text-red-700 dark:text-amber-300">
                Trong suốt {100 - config.opacity}%
              </span>
            </div>
            <input
              id="widget-opacity-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={config.opacity}
              onChange={(e) => updateField('opacity', Number(e.target.value))}
              className="mt-2.5 h-2 w-full cursor-pointer accent-red-700"
            />
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {OPACITY_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => updateField('opacity', preset.value)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                    config.opacity === preset.value
                      ? 'border-red-600 bg-red-600 text-white'
                      : 'border-amber-200 bg-amber-50/60 text-stone-700 hover:bg-amber-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Chọn màu chủ đề nền */}
          <div className="rounded-2xl border border-amber-200/80 bg-white p-4 dark:border-stone-800 dark:bg-stone-900/70">
            <div className="mb-2.5 text-sm font-bold text-stone-800 dark:text-stone-100">
              Phong cách màu nền
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {WIDGET_THEMES.map((item) => {
                const active = config.theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updateField('theme', item.id)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-xs font-bold transition ${
                      active
                        ? 'border-red-600 bg-red-50/70 text-red-800 ring-2 ring-red-500/30 dark:border-amber-400 dark:bg-amber-950/40 dark:text-amber-200'
                        : 'border-amber-200/70 bg-stone-50/60 text-stone-700 hover:border-amber-400 dark:border-stone-700 dark:bg-stone-800/60 dark:text-stone-200'
                    }`}
                  >
                    <span
                      className="h-7 w-full rounded-lg border border-white/30 shadow-xs"
                      style={{ background: item.previewGradient }}
                    />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tùy chọn thành phần hiển thị & mật độ bố cục */}
          <div className="rounded-2xl border border-amber-200/80 bg-white p-4 dark:border-stone-800 dark:bg-stone-900/70">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-bold text-stone-800 dark:text-stone-100">
                Tùy chỉnh nội dung hiển thị trên Widget
              </span>
              <div className="inline-flex rounded-lg border border-amber-200 p-0.5 text-xs dark:border-stone-700">
                <button
                  type="button"
                  onClick={() => updateField('compactMode', false)}
                  className={`rounded-md px-2 py-0.5 font-semibold transition ${
                    !config.compactMode
                      ? 'bg-red-700 text-white'
                      : 'text-stone-600 dark:text-stone-300'
                  }`}
                >
                  Đầy đặn
                </button>
                <button
                  type="button"
                  onClick={() => updateField('compactMode', true)}
                  className={`rounded-md px-2 py-0.5 font-semibold transition ${
                    config.compactMode
                      ? 'bg-red-700 text-white'
                      : 'text-stone-600 dark:text-stone-300'
                  }`}
                >
                  Gọn gàng
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[
                { key: 'showHeader' as const, label: '🏮 Thanh Tháng/Năm & Hoàng Đạo' },
                { key: 'showWeather' as const, label: '🌤️ Thời tiết & Biểu tượng nơi ở' },
                { key: 'showHoangDaoHours' as const, label: '⏰ Giờ Hoàng Đạo trong ngày' },
                { key: 'showCountdown' as const, label: '🎉 Ngày lễ / Đếm ngược Tết' },
                { key: 'showProverb' as const, label: '📜 Ca dao / Tục ngữ mỗi ngày' },
              ].map((opt) => (
                <label
                  key={opt.key}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-amber-100 bg-amber-50/40 px-3 py-2 text-xs font-semibold text-stone-800 dark:border-stone-800 dark:bg-stone-800/40 dark:text-stone-200"
                >
                  <span>{opt.label}</span>
                  <input
                    type="checkbox"
                    checked={config[opt.key]}
                    onChange={(e) => updateField(opt.key, e.target.checked)}
                    className="h-4 w-4 accent-red-700"
                  />
                </label>
              ))}
            </div>
            <p className="mt-2.5 text-[11px] text-stone-500 dark:text-stone-400">
              💡 Trên điện thoại Android, Thầy có thể nhấn giữ Widget ngoài màn hình chính để kéo phóng to/thu nhỏ tự do từ 4×2 đến 4×4 — nội dung sẽ tự căn đều không thừa khoảng trống.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-200/70 bg-amber-50/60 px-5 py-3 dark:border-stone-800 dark:bg-stone-900">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Mặc định
            </button>

            {onToggleDesktopWidget && (
              <button
                type="button"
                onClick={onToggleDesktopWidget}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-100/80 px-3 py-2 text-xs font-bold text-red-800 hover:bg-amber-200/80 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
              >
                <Monitor className="h-3.5 w-3.5" />
                Hiện / Ẩn Mini Widget
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleApplyAndShowFeedback}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-red-700 to-red-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:from-red-800 hover:to-red-700"
          >
            {savedNotice ? (
              <>
                <Check className="h-4 w-4" />
                Đã đồng bộ ra Widget!
              </>
            ) : (
              <>
                <LayoutGrid className="h-4 w-4" />
                Áp dụng ra Widget
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
