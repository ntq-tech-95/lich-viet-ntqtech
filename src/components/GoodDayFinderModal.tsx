import { CalendarCheck2, Compass, Sparkles, Star, User, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  formatLunarMonthName,
  getDaysInSolarMonth,
  getYearCanChi,
  getYearNapAm,
  type SolarDate,
} from '../core/lunar';
import { findGoodDays, type GoodDayPurpose } from '../core/lunar/goodDays';
import { useEscapeKey } from '../hooks/useEscapeKey';

interface GoodDayFinderModalProps {
  todaySolar: SolarDate;
  viewMonth: number;
  viewYear: number;
  initialBirthYear?: number | null;
  initialPurpose?: GoodDayPurpose;
  onSelectDate: (solar: SolarDate) => void;
  onClose: () => void;
}

const PURPOSES: { id: GoodDayPurpose; label: string }[] = [
  { id: 'all', label: 'Tất cả việc tốt' },
  { id: 'xuat-hanh', label: 'Xuất hành / Đi xa' },
  { id: 'khai-truong', label: 'Khai trương / Cầu tài' },
  { id: 'cuoi-hoi', label: 'Kết hôn / Cưới hỏi' },
  { id: 'dong-tho', label: 'Động thổ / Xây dựng' },
  { id: 'nhap-trach', label: 'Nhập trạch / Về nhà mới' },
  { id: 'mua-xe', label: 'Mua xe / Nhận xe' },
  { id: 'an-tang', label: 'An táng / Cải táng' },
];

type RangeMode = 'view-month' | 'next-30' | 'next-90';

export function GoodDayFinderModal({
  todaySolar,
  viewMonth,
  viewYear,
  initialBirthYear = null,
  initialPurpose = 'all',
  onSelectDate,
  onClose,
}: GoodDayFinderModalProps) {
  useEscapeKey(onClose);

  const [purpose, setPurpose] = useState<GoodDayPurpose>(initialPurpose);
  const [range, setRange] = useState<RangeMode>('view-month');
  const [birthYear, setBirthYear] = useState<number | ''>(initialBirthYear ?? '');

  const parsedBirthYear = typeof birthYear === 'number' ? birthYear : undefined;
  const ageMeta = useMemo(() => {
    if (!parsedBirthYear) return null;
    return {
      canChi: getYearCanChi(parsedBirthYear).label,
      napAm: getYearNapAm(parsedBirthYear),
    };
  }, [parsedBirthYear]);

  const results = useMemo(() => {
    if (range === 'view-month') {
      const days = getDaysInSolarMonth(viewMonth, viewYear);
      return findGoodDays(
        { day: 1, month: viewMonth, year: viewYear },
        days,
        purpose,
        parsedBirthYear,
      );
    }
    const days = range === 'next-30' ? 30 : 90;
    return findGoodDays(todaySolar, days, purpose, parsedBirthYear);
  }, [purpose, range, todaySolar, viewMonth, viewYear, parsedBirthYear]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tra cứu ngày tốt và xuất hành theo tuổi"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-xs sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-amber-200 bg-white shadow-xl dark:border-stone-800 dark:bg-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Thanh tiêu đề gọn cố định ở trên cùng */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-amber-200/70 px-4 py-3 sm:px-5 sm:py-3.5 dark:border-stone-800">
          <div className="flex min-w-0 items-center gap-2">
            <CalendarCheck2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <h2 className="truncate text-base font-bold text-stone-900 sm:text-lg dark:text-stone-100">
              Xem Ngày Đẹp &amp; Xuất Hành
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="shrink-0 rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Toàn bộ bộ lọc + danh sách kết quả cuộn chung mượt mà trên mobile */}
        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3 sm:px-5 sm:py-4">
          <p className="text-xs leading-relaxed text-stone-500 dark:text-stone-400">
            Lọc ngày Hoàng Đạo, Trực tốt &amp; cung xuất hành Lý Thuần Phong; khi chọn năm sinh sẽ tự loại ngày Xung/Hại tuổi &amp; Ngũ Hành khắc bản mệnh.
          </p>

          {/* Bộ lọc theo Năm sinh */}
          <div className="flex flex-col gap-1.5 rounded-2xl border border-amber-200/80 bg-amber-50/50 px-3 py-2.5 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between dark:border-stone-800 dark:bg-stone-800/50">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 shrink-0 text-red-700 dark:text-amber-400" />
              <span className="shrink-0 whitespace-nowrap font-semibold text-stone-700 dark:text-stone-200">
                Năm sinh:
              </span>
              <select
                aria-label="Chọn năm sinh để lọc ngày hợp tuổi"
                value={birthYear}
                onChange={(e) =>
                  setBirthYear(e.target.value ? Number(e.target.value) : '')
                }
                className="min-w-0 flex-1 rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-xs font-bold text-stone-900 sm:flex-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
              >
                <option value="">Tất cả các tuổi</option>
                {Array.from({ length: 111 }, (_, i) => 2030 - i).map((y) => (
                  <option key={y} value={y}>
                    {y} ({getYearCanChi(y).label})
                  </option>
                ))}
              </select>
            </div>
            {ageMeta && (
              <span className="font-semibold text-red-800 dark:text-amber-300">
                {ageMeta.canChi} · {ageMeta.napAm.name} ({ageMeta.napAm.element})
              </span>
            )}
          </div>

          {/* 8 mục đích: cuộn ngang 1 dòng gọn gàng trên mobile, tự xuống dòng trên desktop */}
          <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            {PURPOSES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPurpose(p.id)}
                className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  purpose === p.id
                    ? 'bg-red-700 text-white shadow-2xs dark:bg-red-600'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Khoảng thời gian + số lượng kết quả */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'view-month', label: `Tháng ${viewMonth}/${viewYear}` },
                  { id: 'next-30', label: '30 ngày tới' },
                  { id: 'next-90', label: '90 ngày tới' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRange(opt.id)}
                  className={`whitespace-nowrap rounded-lg border px-2.5 py-1.5 font-semibold transition ${
                    range === opt.id
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-200'
                      : 'border-stone-200 text-stone-600 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <span className="font-bold text-emerald-700 dark:text-emerald-400">
              Tìm thấy {results.length} ngày đẹp
            </span>
          </div>

          {/* Danh sách kết quả ngày đẹp */}
          <ul className="space-y-2 pb-1">
            {results.length === 0 ? (
              <li className="rounded-2xl border border-stone-200 bg-stone-50 p-4 text-center text-xs text-stone-500 dark:border-stone-800 dark:bg-stone-800/40 dark:text-stone-400">
                Không tìm thấy ngày đẹp hợp tuổi trong khoảng này. Hãy mở rộng sang 30 hoặc 90 ngày tới.
              </li>
            ) : (
              results.map(({ info, score, reasons, departure }) => (
                <li key={info.lunar.jd}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectDate(info.solar);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-amber-200/70 bg-amber-50/40 p-3 text-left transition hover:border-emerald-400 hover:bg-emerald-50/50 dark:border-stone-800 dark:bg-stone-800/40 dark:hover:border-emerald-700"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="tabular-nums text-sm font-bold text-stone-900 dark:text-stone-100">
                          {info.weekdayName},{' '}
                          {String(info.solar.day).padStart(2, '0')}/
                          {String(info.solar.month).padStart(2, '0')}/
                          {info.solar.year}
                        </span>
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                          <Star className="h-3 w-3 shrink-0 fill-current" />
                          {score}/5
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs font-medium text-red-700 dark:text-amber-300">
                        Âm lịch: {info.lunar.day}{' '}
                        {formatLunarMonthName(info.lunar.month, info.lunar.isLeapMonth)} · Ngày{' '}
                        {info.astrology.dayCanChi.label} ({info.astrology.nguHanh})
                      </div>
                      {purpose === 'xuat-hanh' && (
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-emerald-800 dark:text-emerald-300">
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <Compass className="h-3 w-3 shrink-0" />
                            Hỷ Thần: {info.astrology.hyThan} · Tài Thần: {info.astrology.taiThan}
                          </span>
                          <span className="text-stone-500 dark:text-stone-400">
                            ({departure.name}: {departure.meaning})
                          </span>
                        </div>
                      )}
                      <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] text-stone-600 dark:text-stone-400">
                        {reasons.map((r) => (
                          <span
                            key={r}
                            className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 shadow-2xs dark:bg-stone-900"
                          >
                            <Sparkles className="h-2.5 w-2.5 shrink-0 text-emerald-600" />
                            {r}
                          </span>
                        ))}
                      </div>
                    </div>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
