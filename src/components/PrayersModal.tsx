import { BookOpen, Check, Copy, Minus, Plus, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { VIETNAMESE_PRAYERS, type PrayerItem } from '../data/prayers';
import { useEscapeKey } from '../hooks/useEscapeKey';

interface PrayersModalProps {
  onClose: () => void;
}

const CATEGORY_TABS: { id: 'all' | PrayerItem['category']; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'hang-thang', label: 'Mùng 1 & Rằm' },
  { id: 'gio-chap', label: 'Giỗ chạp' },
  { id: 'tet', label: 'Lễ Tết' },
  { id: 'khai-truong', label: 'Khai trương' },
];

export function PrayersModal({ onClose }: PrayersModalProps) {
  useEscapeKey(onClose);

  const [category, setCategory] = useState<'all' | PrayerItem['category']>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(VIETNAMESE_PRAYERS[0].id);
  const [fontSize, setFontSize] = useState<number>(14);
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VIETNAMESE_PRAYERS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.occasion.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const activePrayer =
    filtered.find((p) => p.id === selectedId) ?? filtered[0] ?? VIETNAMESE_PRAYERS[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${activePrayer.title}\n\n${activePrayer.content}`,
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Bỏ qua nếu môi trường không hỗ trợ clipboard
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Văn khấn cổ truyền Việt Nam"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-3xl border border-amber-200 bg-white p-4 shadow-xl sm:p-5 dark:border-stone-800 dark:bg-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <BookOpen className="h-5 w-5 shrink-0 text-red-700 dark:text-amber-400" />
            <h2 className="truncate text-base font-bold text-stone-900 sm:text-lg dark:text-stone-100">
              Văn khấn cổ truyền Việt Nam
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

        {/* Tìm kiếm & Bộ lọc */}
        <div className="mt-2.5 flex shrink-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm bài văn khấn (Rằm, Giỗ, Giao Thừa, Ông Táo...)"
              className="w-full rounded-xl border border-stone-200 bg-stone-50 py-1.5 pr-3 pl-9 text-xs text-stone-900 outline-none focus:border-red-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>
          <div className="flex gap-1 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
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

        {/* Nội dung 2 cột */}
        <div className="mt-2.5 grid min-h-0 flex-1 grid-cols-1 gap-2.5 overflow-hidden md:grid-cols-12 md:gap-3">
          {/* Danh sách bài văn khấn */}
          <ul className="max-h-28 space-y-1.5 overflow-y-auto pr-1 md:col-span-4 md:max-h-none">
            {filtered.map((item) => {
              const isSelected = item.id === activePrayer.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full rounded-xl border p-2.5 text-left transition ${
                      isSelected
                        ? 'border-red-500 bg-red-50/80 dark:border-amber-600 dark:bg-amber-950/40'
                        : 'border-stone-200/80 bg-stone-50/60 hover:border-amber-300 dark:border-stone-800 dark:bg-stone-800/40'
                    }`}
                  >
                    <div className="text-xs font-bold text-stone-900 dark:text-stone-100">
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                      {item.occasion}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Chi tiết bài văn khấn */}
          <div className="flex min-h-0 flex-col rounded-2xl border border-amber-200/80 bg-amber-50/35 p-4 md:col-span-8 dark:border-stone-800 dark:bg-stone-950/60">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-amber-200/70 pb-3 dark:border-stone-800">
              <div>
                <h3 className="text-base font-bold text-red-900 dark:text-amber-200">
                  {activePrayer.title}
                </h3>
                <p className="mt-0.5 text-xs text-stone-600 dark:text-stone-400">
                  {activePrayer.summary}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFontSize((s) => Math.max(12, s - 1))}
                  aria-label="Giảm cỡ chữ"
                  className="rounded-lg border border-amber-200 bg-white p-1.5 text-stone-700 hover:bg-amber-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setFontSize((s) => Math.min(22, s + 1))}
                  aria-label="Tăng cỡ chữ"
                  className="rounded-lg border border-amber-200 bg-white p-1.5 text-stone-700 hover:bg-amber-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 rounded-lg bg-red-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Đã chép' : 'Sao chép'}
                </button>
              </div>
            </div>

            <div
              style={{ fontSize: `${fontSize}px` }}
              className="mt-3 flex-1 overflow-y-auto whitespace-pre-line leading-relaxed text-stone-800 dark:text-stone-200"
            >
              {activePrayer.content}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
