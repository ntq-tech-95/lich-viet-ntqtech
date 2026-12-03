import {
  CheckCircle2,
  Coins,
  Hash,
  HeartHandshake,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Stars,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  calculateNumerologyProfile,
  castIChingHexagram,
  drawTarotSpread,
  evaluateAgeCompatibility,
  getWesternZodiac,
  type DrawnTarotCard,
  type IChingCastResult,
} from '../core/divination';
import { getDaysInSolarMonth, type Gender } from '../core/lunar';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { loadSavedUserProfile } from './HoroscopeModal';

interface DivinationModalProps {
  currentYear: number;
  onClose: () => void;
}

type DivinationTab = 'numerology' | 'tarot' | 'iching' | 'zodiac' | 'compatibility';

const TABS: { id: DivinationTab; label: string; icon: typeof Sparkles }[] = [
  { id: 'numerology', label: 'Thần Số Học', icon: Hash },
  { id: 'tarot', label: 'Bài Tarot', icon: Sparkles },
  { id: 'iching', label: 'Kinh Dịch', icon: Coins },
  { id: 'zodiac', label: 'Hoàng Đạo', icon: Stars },
  { id: 'compatibility', label: 'Hợp Tuổi', icon: HeartHandshake },
];

const ICHING_RATING_BADGE: Record<string, string> = {
  'dai-cat': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200',
  cat: 'bg-teal-100 text-teal-800 dark:bg-teal-950/70 dark:text-teal-200',
  trung: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-200',
  hung: 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-200',
};

const ICHING_RATING_LABEL: Record<string, string> = {
  'dai-cat': 'Đại Cát',
  cat: 'Cát',
  trung: 'Trung Bình',
  hung: 'Cần Cẩn Trọng',
};

export function DivinationModal({ currentYear, onClose }: DivinationModalProps) {
  useEscapeKey(onClose);

  const savedProfile = useMemo(() => loadSavedUserProfile(), []);
  const [tab, setTab] = useState<DivinationTab>('numerology');

  // State Thần Số Học & Cung Hoàng Đạo (Dương lịch)
  const [birthDay, setBirthDay] = useState<number>(24);
  const [birthMonth, setBirthMonth] = useState<number>(11);
  const [birthYear, setBirthYear] = useState<number>(savedProfile.birthYear);
  const [fullName, setFullName] = useState<string>('');

  const maxBirthDays = getDaysInSolarMonth(birthMonth, birthYear);
  const safeBirthDay = Math.min(birthDay, maxBirthDays);

  const numerology = useMemo(
    () =>
      calculateNumerologyProfile(
        safeBirthDay,
        birthMonth,
        birthYear,
        fullName,
        currentYear,
      ),
    [safeBirthDay, birthMonth, birthYear, fullName, currentYear],
  );

  const zodiac = useMemo(
    () => getWesternZodiac(safeBirthDay, birthMonth),
    [safeBirthDay, birthMonth],
  );

  // State Tarot
  const [tarotMode, setTarotMode] = useState<'single' | 'three-time' | 'three-life'>(
    'three-time',
  );
  const [tarotCards, setTarotCards] = useState<DrawnTarotCard[] | null>(null);

  // State Kinh Dịch
  const [ichingQuestion, setIchingQuestion] = useState<string>('');
  const [ichingResult, setIchingResult] = useState<IChingCastResult | null>(null);

  // State Xem Hợp Tuổi
  const [yearA, setYearA] = useState<number>(savedProfile.birthYear);
  const [genderA, setGenderA] = useState<Gender>(savedProfile.gender);
  const [yearB, setYearB] = useState<number>(1997);
  const [genderB, setGenderB] = useState<Gender>(
    savedProfile.gender === 'male' ? 'female' : 'male',
  );

  const compatibility = useMemo(
    () => evaluateAgeCompatibility(yearA, genderA, yearB, genderB),
    [yearA, genderA, yearB, genderB],
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Góc Huyền Học Đa Luồng"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col rounded-3xl border border-amber-200 bg-white p-4 shadow-xl sm:p-5 dark:border-stone-800 dark:bg-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Stars className="h-5 w-5 text-red-700 dark:text-amber-400" />
            <div>
              <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                Góc Huyền Học Đa Luồng
              </h2>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                Thần Số Học Pitago · Tarot · 64 Quẻ Kinh Dịch · Cung Hoàng Đạo · Xem Hợp Tuổi
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Thanh 5 Tab */}
        <div className="mt-3 flex flex-wrap gap-1.5 border-b border-amber-200/70 pb-3 dark:border-stone-800">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-red-700 text-white shadow-xs dark:bg-red-600'
                    : 'bg-stone-100 text-stone-700 hover:bg-amber-50 hover:text-red-800 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Nội dung chính */}
        <div className="mt-3 flex-1 space-y-4 overflow-y-auto pr-1">
          {/* 1. THẦN SỐ HỌC PITAGO */}
          {tab === 'numerology' && (
            <>
              <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-3 sm:grid-cols-12 dark:border-stone-800 dark:bg-stone-800/40">
                <label className="text-xs font-semibold text-stone-600 sm:col-span-2 dark:text-stone-300">
                  Ngày sinh
                  <select
                    value={safeBirthDay}
                    onChange={(e) => setBirthDay(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {Array.from({ length: maxBirthDays }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-stone-600 sm:col-span-2 dark:text-stone-300">
                  Tháng
                  <select
                    value={birthMonth}
                    onChange={(e) => setBirthMonth(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>
                        T{m}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-stone-600 sm:col-span-3 dark:text-stone-300">
                  Năm (Dương lịch)
                  <select
                    value={birthYear}
                    onChange={(e) => setBirthYear(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {Array.from({ length: 111 }, (_, i) => 2030 - i).map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-stone-600 sm:col-span-5 dark:text-stone-300">
                  Họ và tên (tùy chọn — tính Sứ mệnh, Linh hồn)
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ví dụ: Nguyễn Văn An"
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-3 py-1.5 text-sm text-stone-900 outline-none focus:border-red-500 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  />
                </label>
              </div>

              {/* Số Chủ Đạo & Năm Cá Nhân */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="rounded-2xl border border-red-200 bg-gradient-to-br from-red-50 to-amber-50 p-4 sm:col-span-7 dark:border-red-900/50 dark:from-red-950/40 dark:to-amber-950/30">
                  <div className="flex items-center gap-3">
                    <span className="font-display flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-red-700 text-3xl font-black text-white shadow-sm">
                      {numerology.lifePath.number}
                    </span>
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-red-700 dark:text-amber-300">
                        Con Số Chủ Đạo (Life Path)
                      </div>
                      <div className="text-base font-extrabold text-stone-900 dark:text-stone-100">
                        {numerology.lifePath.title}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {numerology.lifePath.keywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-red-800 shadow-2xs dark:bg-stone-900 dark:text-amber-300"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-stone-700 dark:text-stone-200">
                    <strong>Điểm mạnh:</strong> {numerology.lifePath.strengths}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                    <strong>Thử thách:</strong> {numerology.lifePath.challenges}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-800 dark:text-emerald-300">
                    <strong>Lời khuyên:</strong> {numerology.lifePath.advice}
                  </p>
                </div>

                {/* Năm Cá Nhân + Biểu đồ 3x3 */}
                <div className="space-y-3 sm:col-span-5">
                  <div className="rounded-2xl border border-amber-200/80 bg-white p-3.5 dark:border-stone-800 dark:bg-stone-900/70">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-stone-700 dark:text-stone-300">
                        Năm Cá Nhân {numerology.personalYear.year}
                      </span>
                      <span className="rounded-xl bg-amber-100 px-2.5 py-0.5 text-sm font-black text-amber-900 dark:bg-amber-900/60 dark:text-amber-200">
                        Số {numerology.personalYear.number}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-bold text-red-800 dark:text-amber-300">
                      {numerology.personalYear.theme}
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-stone-600 dark:text-stone-400">
                      {numerology.personalYear.advice}
                    </p>
                  </div>

                  {/* Biểu đồ Ngày sinh 3x3 Pitago (3-6-9 trên, 2-5-8 giữa, 1-4-7 dưới) */}
                  <div className="rounded-2xl border border-amber-200/80 bg-white p-3.5 dark:border-stone-800 dark:bg-stone-900/70">
                    <div className="text-xs font-bold text-stone-700 dark:text-stone-300">
                      Biểu đồ Ngày Sinh (Pitago)
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
                      {[3, 6, 9, 2, 5, 8, 1, 4, 7].map((num) => {
                        const count = numerology.birthChartCounts[num];
                        return (
                          <div
                            key={num}
                            className={`rounded-xl border py-2 text-xs font-extrabold ${
                              count > 0
                                ? 'border-amber-300 bg-amber-50 text-red-800 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200'
                                : 'border-stone-200/70 bg-stone-50/50 text-stone-300 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-700'
                            }`}
                          >
                            {count > 0 ? String(num).repeat(count) : '·'}
                          </div>
                        );
                      })}
                    </div>
                    {numerology.arrows.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {numerology.arrows.map((a) => (
                          <div
                            key={a.id}
                            className="text-[11px] text-emerald-800 dark:text-emerald-300"
                          >
                            <strong>{a.name} ({a.numbers.join('-')}):</strong> {a.meaning}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Chỉ số từ Họ Tên */}
              {numerology.expression && (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {[
                    { label: 'Số Sứ Mệnh (Họ tên)', data: numerology.expression },
                    { label: 'Số Linh Hồn (Nguyên âm)', data: numerology.soulUrge },
                    { label: 'Số Nhân Cách (Phụ âm)', data: numerology.personality },
                  ].map(
                    (block) =>
                      block.data && (
                        <div
                          key={block.label}
                          className="rounded-2xl border border-stone-200 bg-stone-50/70 p-3 text-xs dark:border-stone-800 dark:bg-stone-800/40"
                        >
                          <div className="flex items-center justify-between font-bold text-stone-700 dark:text-stone-300">
                            <span>{block.label}</span>
                            <span className="rounded-lg bg-red-700 px-2 py-0.5 text-white">
                              {block.data.number}
                            </span>
                          </div>
                          <div className="mt-1 font-bold text-stone-900 dark:text-stone-100">
                            {block.data.title}
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-stone-600 dark:text-stone-400">
                            {block.data.strengths}
                          </p>
                        </div>
                      ),
                  )}
                </div>
              )}
            </>
          )}

          {/* 2. BÀI TAROT (22 LÁ ẨN CHÍNH) */}
          {tab === 'tarot' && (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-3 dark:border-stone-800 dark:bg-stone-800/40">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'single', label: 'Rút 1 lá (Thông điệp)' },
                      { id: 'three-time', label: '3 lá (Quá khứ · Hiện tại · Tương lai)' },
                      { id: 'three-life', label: '3 lá (Tình cảm · Công việc · Lời khuyên)' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setTarotMode(m.id)}
                      className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                        tarotMode === m.id
                          ? 'bg-red-700 text-white'
                          : 'bg-white text-stone-700 hover:bg-stone-100 dark:bg-stone-900 dark:text-stone-300'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setTarotCards(drawTarotSpread(tarotMode))}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-red-700 to-amber-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:from-red-800 hover:to-amber-700 active:scale-[0.98]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {tarotCards ? 'Xáo & Rút lại' : 'Tập trung câu hỏi & Rút bài'}
                </button>
              </div>

              {!tarotCards ? (
                <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50/30 p-8 text-center dark:border-stone-700 dark:bg-stone-800/30">
                  <div className="text-3xl">🔮</div>
                  <p className="mt-2 text-sm font-bold text-stone-800 dark:text-stone-200">
                    Bộ bài Tarot 22 Lá Ẩn Chính (Rider-Waite-Smith)
                  </p>
                  <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                    Hãy hít thở sâu, nghĩ về câu hỏi trong lòng rồi nhấn <strong>Rút bài</strong> để nhận thông điệp chuẩn Xuôi / Ngược.
                  </p>
                </div>
              ) : (
                <div
                  className={`grid grid-cols-1 gap-3 ${
                    tarotCards.length > 1 ? 'sm:grid-cols-3' : 'max-w-md mx-auto'
                  }`}
                >
                  {tarotCards.map((item) => {
                    const keywords = item.isReversed
                      ? item.card.reversedKeywords
                      : item.card.uprightKeywords;
                    const meaning = item.isReversed
                      ? item.card.reversedMeaning
                      : item.card.uprightMeaning;
                    return (
                      <div
                        key={item.card.id}
                        className="flex flex-col rounded-2xl border border-amber-300/80 bg-gradient-to-b from-amber-50/70 to-white p-4 shadow-xs dark:border-amber-900/50 dark:from-stone-900 dark:to-stone-950"
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-red-700 dark:text-amber-300">
                          <span>{item.positionLabel}</span>
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                              item.isReversed
                                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-200'
                                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200'
                            }`}
                          >
                            {item.isReversed ? 'Lá Ngược' : 'Lá Xuôi'}
                          </span>
                        </div>
                        <div className="my-3 flex flex-col items-center">
                          <div
                            className={`flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-200 bg-white text-3xl shadow-xs dark:border-stone-700 dark:bg-stone-800 ${
                              item.isReversed ? 'rotate-180' : ''
                            }`}
                          >
                            {item.card.symbol}
                          </div>
                          <div className="mt-2 text-center">
                            <div className="text-xs font-bold text-stone-500 dark:text-stone-400">
                              {item.card.numeral} · {item.card.name}
                            </div>
                            <div className="text-sm font-extrabold text-stone-900 dark:text-stone-100">
                              {item.card.vietnameseName}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-wrap justify-center gap-1">
                          {keywords.map((kw) => (
                            <span
                              key={kw}
                              className="rounded-full bg-amber-100/80 px-2 py-0.5 text-[10px] font-semibold text-amber-900 dark:bg-stone-800 dark:text-amber-200"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                        <p className="mt-2.5 text-xs leading-relaxed text-stone-700 dark:text-stone-300">
                          {meaning}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 3. KINH DỊCH — 64 QUẺ CHU DỊCH */}
          {tab === 'iching' && (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-3 dark:border-stone-800 dark:bg-stone-800/40">
                <input
                  type="text"
                  value={ichingQuestion}
                  onChange={(e) => setIchingQuestion(e.target.value)}
                  placeholder="Nhập việc bạn muốn hỏi quẻ (ví dụ: Công việc sắp tới, Đầu tư, Đi xa...)"
                  className="min-w-[220px] flex-1 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs text-stone-900 outline-none focus:border-red-500 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                />
                <button
                  type="button"
                  onClick={() => setIchingResult(castIChingHexagram())}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-red-700 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-red-800 active:scale-[0.98]"
                >
                  <Coins className="h-4 w-4" />
                  {ichingResult ? 'Gieo lại quẻ mới' : 'Gieo Quẻ Lục Hào'}
                </button>
              </div>

              {!ichingResult ? (
                <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50/30 p-8 text-center dark:border-stone-700 dark:bg-stone-800/30">
                  <div className="text-3xl">☯️</div>
                  <p className="mt-2 text-sm font-bold text-stone-800 dark:text-stone-200">
                    Kinh Dịch Lục Hào — 64 Quẻ Chu Dịch
                  </p>
                  <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                    Mô phỏng chuẩn phép gieo 3 đồng tiền × 6 lần (từ Hào 1 lên Hào 6), tự động xác định Quẻ Chủ, Hào Động và Quẻ Biến.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  {/* Vẽ 6 hào từ trên xuống dưới (Hào 6 -> Hào 1) */}
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50/40 p-4 sm:col-span-4 dark:border-stone-800 dark:bg-stone-800/40">
                    <div className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300">
                      Tượng Quẻ #{ichingResult.primary.number}
                    </div>
                    <div className="mt-3 w-full max-w-[160px] space-y-2">
                      {[...ichingResult.lines].reverse().map((val, revIdx) => {
                        const lineNum = 6 - revIdx;
                        const isYang = val === 7 || val === 9;
                        const isMoving = val === 6 || val === 9;
                        return (
                          <div key={lineNum} className="flex items-center gap-2">
                            <span className="w-5 text-[10px] font-bold text-stone-400">
                              H{lineNum}
                            </span>
                            {isYang ? (
                              <div
                                className={`h-2.5 flex-1 rounded-xs ${
                                  isMoving ? 'bg-red-600' : 'bg-stone-800 dark:bg-amber-200'
                                }`}
                              />
                            ) : (
                              <div className="flex flex-1 gap-2">
                                <div
                                  className={`h-2.5 flex-1 rounded-xs ${
                                    isMoving ? 'bg-red-600' : 'bg-stone-800 dark:bg-amber-200'
                                  }`}
                                />
                                <div
                                  className={`h-2.5 flex-1 rounded-xs ${
                                    isMoving ? 'bg-red-600' : 'bg-stone-800 dark:bg-amber-200'
                                  }`}
                                />
                              </div>
                            )}
                            <span className="w-4 text-center text-[11px] font-bold text-red-600">
                              {val === 9 ? '○' : val === 6 ? '×' : ''}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-3 text-center text-[11px] text-stone-500 dark:text-stone-400">
                      Thượng: <strong>{ichingResult.upperTrigram}</strong>
                      <br />
                      Hạ: <strong>{ichingResult.lowerTrigram}</strong>
                    </div>
                  </div>

                  {/* Luận giải Quẻ Chủ & Quẻ Biến */}
                  <div className="space-y-3 sm:col-span-8">
                    <div className="rounded-2xl border border-red-200 bg-red-50/60 p-4 dark:border-red-900/50 dark:bg-red-950/30">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-bold uppercase text-red-700 dark:text-amber-300">
                            Quẻ Chủ (Bản Quái) · Quẻ số {ichingResult.primary.number}
                          </div>
                          <div className="text-base font-extrabold text-stone-900 dark:text-stone-100">
                            {ichingResult.primary.name} ({ichingResult.primary.hanViet})
                          </div>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            ICHING_RATING_BADGE[ichingResult.primary.rating]
                          }`}
                        >
                          {ICHING_RATING_LABEL[ichingResult.primary.rating]}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-stone-700 dark:text-stone-200">
                        <strong>Quái từ:</strong> {ichingResult.primary.judgment}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-emerald-800 dark:text-emerald-300">
                        <strong>Lời khuyên:</strong> {ichingResult.primary.advice}
                      </p>
                    </div>

                    {ichingResult.changed ? (
                      <div className="rounded-2xl border border-amber-200 bg-white p-3.5 dark:border-stone-800 dark:bg-stone-900/70">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs font-bold text-stone-800 dark:text-stone-200">
                            Quẻ Biến (Chi Quái — động Hào{' '}
                            {ichingResult.movingLineIndices.join(', ')}):{' '}
                            <span className="text-red-700 dark:text-amber-300">
                              Quẻ {ichingResult.changed.number} · {ichingResult.changed.name}
                            </span>
                          </div>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              ICHING_RATING_BADGE[ichingResult.changed.rating]
                            }`}
                          >
                            {ICHING_RATING_LABEL[ichingResult.changed.rating]}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-stone-600 dark:text-stone-300">
                          <strong>Xu hướng biến chuyển:</strong> {ichingResult.changed.judgment}{' '}
                          {ichingResult.changed.advice}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs text-stone-500 dark:text-stone-400">
                        Quẻ tĩnh (không có hào động) — luận chính theo Quẻ Chủ.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. CUNG HOÀNG ĐẠO PHƯƠNG TÂY */}
          {tab === 'zodiac' && (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-3 dark:border-stone-800 dark:bg-stone-800/40">
                <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                  Ngày sinh Dương lịch
                  <select
                    value={safeBirthDay}
                    onChange={(e) => setBirthDay(Number(e.target.value))}
                    className="ml-2 rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {Array.from({ length: maxBirthDays }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                  Tháng
                  <select
                    value={birthMonth}
                    onChange={(e) => setBirthMonth(Number(e.target.value))}
                    className="ml-2 rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>
                        Tháng {m}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/80 to-red-50/60 p-5 dark:border-stone-800 dark:from-stone-900 dark:to-red-950/30">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-700 text-4xl text-amber-100 shadow-sm">
                    {zodiac.symbol}
                  </div>
                  <div>
                    <div className="text-xl font-extrabold text-stone-900 dark:text-stone-100">
                      {zodiac.name} ({zodiac.englishName})
                    </div>
                    <div className="text-xs font-semibold text-red-700 dark:text-amber-300">
                      {zodiac.dateRange} · Nguyên tố: {zodiac.element} · Chủ tinh:{' '}
                      {zodiac.rulingPlanet}
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-stone-700 dark:text-stone-200">
                  {zodiac.summary}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {zodiac.traits.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-stone-800 shadow-2xs dark:bg-stone-800 dark:text-amber-200"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <div className="mt-3 text-xs text-stone-600 dark:text-stone-300">
                  <strong>Cung hợp nhất:</strong> {zodiac.compatibleSigns.join(', ')}
                </div>
              </div>
            </div>
          )}

          {/* 5. XEM HỢP TUỔI (VỢ CHỒNG / LÀM ĂN) */}
          {tab === 'compatibility' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-3 dark:border-stone-800 dark:bg-stone-800/40">
                  <div className="text-xs font-bold text-red-800 dark:text-amber-300">
                    Người thứ nhất (Chồng / Đối tác A)
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <select
                      value={yearA}
                      onChange={(e) => setYearA(Number(e.target.value))}
                      className="rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                    >
                      {Array.from({ length: 111 }, (_, i) => 2030 - i).map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                    <select
                      value={genderA}
                      onChange={(e) => setGenderA(e.target.value as Gender)}
                      className="rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                    >
                      <option value="male">Nam</option>
                      <option value="female">Nữ</option>
                    </select>
                  </div>
                  <div className="mt-1.5 text-[11px] text-stone-600 dark:text-stone-400">
                    {compatibility.personA.canChi} · {compatibility.personA.napAm} · Cung{' '}
                    {compatibility.personA.cung}
                  </div>
                </div>

                <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-3 dark:border-stone-800 dark:bg-stone-800/40">
                  <div className="text-xs font-bold text-red-800 dark:text-amber-300">
                    Người thứ hai (Vợ / Đối tác B)
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <select
                      value={yearB}
                      onChange={(e) => setYearB(Number(e.target.value))}
                      className="rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                    >
                      {Array.from({ length: 111 }, (_, i) => 2030 - i).map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                    <select
                      value={genderB}
                      onChange={(e) => setGenderB(e.target.value as Gender)}
                      className="rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                    >
                      <option value="male">Nam</option>
                      <option value="female">Nữ</option>
                    </select>
                  </div>
                  <div className="mt-1.5 text-[11px] text-stone-600 dark:text-stone-400">
                    {compatibility.personB.canChi} · {compatibility.personB.napAm} · Cung{' '}
                    {compatibility.personB.cung}
                  </div>
                </div>
              </div>

              {/* Tổng điểm */}
              <div className="rounded-2xl border border-red-200 bg-gradient-to-r from-red-50 to-amber-50 p-4 dark:border-red-900/50 dark:from-red-950/40 dark:to-amber-950/30">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-red-700 dark:text-amber-300">
                      Kết quả chấm điểm hợp tuổi (5 tiêu chí cổ truyền)
                    </div>
                    <p className="mt-1 text-xs font-medium text-stone-700 dark:text-stone-200">
                      {compatibility.verdict}
                    </p>
                  </div>
                  <div className="font-display rounded-2xl bg-red-700 px-4 py-2 text-2xl font-black text-white shadow-xs">
                    {compatibility.totalScore}/10
                  </div>
                </div>
              </div>

              {/* Chi tiết 5 tiêu chí */}
              <ul className="space-y-2">
                {compatibility.criteria.map((c) => (
                  <li
                    key={c.name}
                    className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-3 text-xs dark:border-stone-800 dark:bg-stone-900/70"
                  >
                    <div className="flex items-start gap-2">
                      {c.status === 'good' ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      ) : c.status === 'bad' ? (
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      ) : (
                        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                      )}
                      <div>
                        <div className="font-bold text-stone-900 dark:text-stone-100">
                          {c.name}
                        </div>
                        <div className="text-stone-600 dark:text-stone-400">{c.detail}</div>
                      </div>
                    </div>
                    <span className="tabular-nums shrink-0 rounded-lg bg-stone-100 px-2 py-1 font-bold text-stone-800 dark:bg-stone-800 dark:text-stone-200">
                      {c.score}/{c.maxScore}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
