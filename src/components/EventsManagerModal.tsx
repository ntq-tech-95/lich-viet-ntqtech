import {
  CalendarDays,
  CalendarPlus,
  Pencil,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  convertLunar2Solar,
  convertSolar2Lunar,
  getDaysInLunarMonth,
  getDaysInSolarMonth,
  jdFromDate,
  type PersonalEvent,
  type SolarDate,
} from '../core/lunar';
import { useEscapeKey } from '../hooks/useEscapeKey';

interface EventsManagerModalProps {
  events: PersonalEvent[];
  todaySolar: SolarDate;
  onSelectDate: (solar: SolarDate) => void;
  onAddEvent: () => void;
  onEditEvent: (event: PersonalEvent) => void;
  onRemoveEvent: (id: string) => void;
  onClose: () => void;
}

const CATEGORY_LABELS: Record<PersonalEvent['category'], string> = {
  'gio-chap': 'Giỗ chạp',
  'sinh-nhat': 'Sinh nhật',
  'le-tet': 'Lễ Tết',
  'ca-nhan': 'Cá nhân',
};

function getNextOccurrence(
  ev: PersonalEvent,
  todaySolar: SolarDate,
): { solar: SolarDate; daysUntil: number } | null {
  const todayJd = jdFromDate(todaySolar.day, todaySolar.month, todaySolar.year);

  if (ev.calendarType === 'solar') {
    const baseYear = ev.repeatYearly ? todaySolar.year : (ev.year ?? todaySolar.year);
    const makeDate = (y: number): SolarDate => ({
      day: Math.min(ev.day, getDaysInSolarMonth(ev.month, y)),
      month: ev.month,
      year: y,
    });
    let target = makeDate(baseYear);
    let targetJd = jdFromDate(target.day, target.month, target.year);
    if (ev.repeatYearly && targetJd < todayJd) {
      target = makeDate(baseYear + 1);
      targetJd = jdFromDate(target.day, target.month, target.year);
    }
    return { solar: target, daysUntil: targetJd - todayJd };
  }

  const todayLunar = convertSolar2Lunar(
    todaySolar.day,
    todaySolar.month,
    todaySolar.year,
  );
  const baseLunarYear = ev.repeatYearly
    ? todayLunar.year
    : (ev.year ?? todayLunar.year);

  const resolveLunar = (ly: number): SolarDate | null => {
    const maxDay = getDaysInLunarMonth(ev.month, ly, false);
    if (!maxDay) return null;
    return convertLunar2Solar(Math.min(ev.day, maxDay), ev.month, ly, false);
  };

  let target = resolveLunar(baseLunarYear);
  if (!target) return null;
  let targetJd = jdFromDate(target.day, target.month, target.year);
  if (ev.repeatYearly && targetJd < todayJd) {
    const nextTarget = resolveLunar(baseLunarYear + 1);
    if (nextTarget) {
      target = nextTarget;
      targetJd = jdFromDate(target.day, target.month, target.year);
    }
  }
  return { solar: target, daysUntil: targetJd - todayJd };
}

export function EventsManagerModal({
  events,
  todaySolar,
  onSelectDate,
  onAddEvent,
  onEditEvent,
  onRemoveEvent,
  onClose,
}: EventsManagerModalProps) {
  useEscapeKey(onClose);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | PersonalEvent['category']>('all');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events
      .filter((ev) => {
        if (category !== 'all' && ev.category !== category) return false;
        if (!q) return true;
        return (
          ev.title.toLowerCase().includes(q) ||
          (ev.note ?? '').toLowerCase().includes(q)
        );
      })
      .map((ev) => ({
        ev,
        next: getNextOccurrence(ev, todaySolar),
      }))
      .sort((a, b) => {
        const da = a.next?.daysUntil ?? 99999;
        const db = b.next?.daysUntil ?? 99999;
        // Ưu tiên các sự kiện sắp tới (>= 0) trước các sự kiện đã qua (< 0)
        const aFuture = da >= 0 ? 0 : 1;
        const bFuture = db >= 0 ? 0 : 1;
        if (aFuture !== bFuture) return aFuture - bFuture;
        return da - db;
      });
  }, [events, todaySolar, query, category]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quản lý toàn bộ sự kiện và giỗ chạp"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-xl flex-col rounded-3xl border border-amber-200 bg-white p-5 shadow-xl dark:border-stone-800 dark:bg-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <CalendarDays className="h-5 w-5 shrink-0 text-red-700 dark:text-amber-400" />
            <h2 className="truncate text-base font-bold text-stone-900 sm:text-lg dark:text-stone-100">
              Sự kiện &amp; Giỗ chạp ({events.length})
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onAddEvent();
              }}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
            >
              <CalendarPlus className="h-3.5 w-3.5 shrink-0" />
              Thêm mới
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tìm kiếm & Lọc nhóm */}
        <div className="mt-2.5 shrink-0 space-y-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên sự kiện, ngày giỗ, ghi chú..."
              className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pr-3 pl-9 text-xs text-stone-900 outline-none focus:border-red-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {(
              [
                { id: 'all', label: 'Tất cả' },
                { id: 'gio-chap', label: 'Giỗ chạp' },
                { id: 'sinh-nhat', label: 'Sinh nhật' },
                { id: 'le-tet', label: 'Lễ Tết' },
                { id: 'ca-nhan', label: 'Cá nhân' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  category === tab.id
                    ? 'bg-red-700 text-white dark:bg-red-600'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Danh sách sự kiện kèm đếm ngược */}
        <ul className="mt-3 flex-1 space-y-2 overflow-y-auto pr-1">
          {rows.length === 0 ? (
            <li className="rounded-2xl border border-stone-200 bg-stone-50 p-6 text-center text-xs text-stone-500 dark:border-stone-800 dark:bg-stone-800/40 dark:text-stone-400">
              {events.length === 0
                ? 'Bạn chưa lưu sự kiện hay ngày giỗ nào. Nhấn "Thêm mới" để bắt đầu.'
                : 'Không tìm thấy sự kiện phù hợp với bộ lọc.'}
            </li>
          ) : (
            rows.map(({ ev, next }) => {
              const countdownText = !next
                ? ''
                : next.daysUntil === 0
                  ? 'Hôm nay'
                  : next.daysUntil === 1
                    ? 'Ngày mai'
                    : next.daysUntil > 1
                      ? `Còn ${next.daysUntil} ngày`
                      : `Đã qua ${Math.abs(next.daysUntil)} ngày`;

              return (
                <li
                  key={ev.id}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-amber-200/70 bg-amber-50/40 p-3 dark:border-stone-800 dark:bg-stone-800/40"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (next) {
                        onSelectDate(next.solar);
                        onClose();
                      }
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-bold text-stone-900 dark:text-stone-100">
                        {ev.title}
                      </span>
                      <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900 dark:bg-amber-900/60 dark:text-amber-200">
                        {CATEGORY_LABELS[ev.category]}
                      </span>
                      {countdownText && (
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                            next && next.daysUntil >= 0 && next.daysUntil <= 7
                              ? 'bg-red-100 text-red-700 dark:bg-red-900/60 dark:text-red-300'
                              : 'bg-white text-stone-600 dark:bg-stone-900 dark:text-stone-300'
                          }`}
                        >
                          {countdownText}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                      {ev.day}/{ev.month}{' '}
                      {ev.calendarType === 'lunar' ? 'Âm lịch' : 'Dương lịch'}
                      {next
                        ? ` · Dương lịch tới: ${String(next.solar.day).padStart(2, '0')}/${String(next.solar.month).padStart(2, '0')}/${next.solar.year}`
                        : ''}
                      {ev.note ? ` · ${ev.note}` : ''}
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onEditEvent(ev);
                      }}
                      aria-label={`Sửa ${ev.title}`}
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-amber-100 hover:text-amber-700 dark:hover:bg-amber-950/50 dark:hover:text-amber-300"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveEvent(ev.id)}
                      aria-label={`Xóa ${ev.title}`}
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
