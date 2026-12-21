import {
  CheckCircle2,
  Coins,
  Eye,
  Hash,
  HeartHandshake,
  Layers,
  RefreshCw,
  Scale,
  ScrollText,
  ShieldAlert,
  Sparkles,
  Stars,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  calculateBaZiProfile,
  calculateNumerologyProfile,
  castIChingHexagram,
  drawBoiKieu,
  drawPlayingCard,
  drawTarotSpread,
  drawXam,
  evaluateAgeCompatibility,
  getDailyLuckyNumbers,
  getDailyZodiacForecast,
  getWesternZodiac,
  lookupEyeTwitch,
  lookupSneeze,
  type BoiKieuResult,
  type DrawnTarotCard,
  type IChingCastResult,
  type PlayingCardResult,
  type XamResult,
  type XamTradition,
} from '../core/divination';
import {
  CHI,
  getDaysInSolarMonth,
  HOUR_RANGES,
  type Gender,
  type NguHanh,
} from '../core/lunar';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { loadSavedUserProfile } from './HoroscopeModal';

interface DivinationModalProps {
  currentYear: number;
  onClose: () => void;
}

type DivinationTab =
  | 'bazi'
  | 'numerology'
  | 'tarot'
  | 'iching'
  | 'xam'
  | 'folk'
  | 'zodiac'
  | 'compatibility';

const TABS: { id: DivinationTab; label: string; icon: typeof Sparkles }[] = [
  { id: 'bazi', label: 'Tứ Trụ & Cân Xương', icon: Layers },
  { id: 'numerology', label: 'Thần Số Học', icon: Hash },
  { id: 'xam', label: 'Xin Xăm', icon: ScrollText },
  { id: 'iching', label: 'Kinh Dịch', icon: Coins },
  { id: 'tarot', label: 'Bài Tarot', icon: Sparkles },
  { id: 'folk', label: 'Bói Dân Gian', icon: Eye },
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

const ELEMENT_COLORS: Record<NguHanh, string> = {
  Kim: 'bg-slate-400 text-slate-900',
  Mộc: 'bg-emerald-500 text-white',
  Thủy: 'bg-sky-500 text-white',
  Hỏa: 'bg-rose-500 text-white',
  Thổ: 'bg-amber-500 text-white',
};

export function DivinationModal({ currentYear, onClose }: DivinationModalProps) {
  useEscapeKey(onClose);

  const savedProfile = useMemo(() => loadSavedUserProfile(), []);
  const [tab, setTab] = useState<DivinationTab>('bazi');

  // State Ngày/Tháng/Năm/Giờ sinh Dương lịch (dùng chung cho Tứ Trụ, Thần Số Học, Hoàng Đạo)
  const [birthDay, setBirthDay] = useState<number>(24);
  const [birthMonth, setBirthMonth] = useState<number>(11);
  const [birthYear, setBirthYear] = useState<number>(savedProfile.birthYear);
  const [birthHourChi, setBirthHourChi] = useState<number>(4); // Giờ Thìn (07:00 - 09:00)
  const [fullName, setFullName] = useState<string>('');

  const maxBirthDays = getDaysInSolarMonth(birthMonth, birthYear);
  const safeBirthDay = Math.min(birthDay, maxBirthDays);

  const bazi = useMemo(
    () => calculateBaZiProfile(safeBirthDay, birthMonth, birthYear, birthHourChi),
    [safeBirthDay, birthMonth, birthYear, birthHourChi],
  );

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
  const dailyZodiac = useMemo(() => {
    const now = new Date();
    return getDailyZodiacForecast(
      zodiac.id,
      now.getDate(),
      now.getMonth() + 1,
      now.getFullYear(),
    );
  }, [zodiac.id]);

  const dailyLucky = useMemo(
    () => getDailyLuckyNumbers(birthYear),
    [birthYear],
  );

  // State Tarot
  const [tarotMode, setTarotMode] = useState<
    'single' | 'three-time' | 'three-life' | 'five-cross'
  >('three-time');
  const [tarotCards, setTarotCards] = useState<DrawnTarotCard[] | null>(null);

  // State Kinh Dịch
  const [ichingQuestion, setIchingQuestion] = useState<string>('');
  const [ichingResult, setIchingResult] = useState<IChingCastResult | null>(null);

  // State Xin Xăm
  const [xamTradition, setXamTradition] = useState<XamTradition>('quan-am');
  const [xamResult, setXamResult] = useState<XamResult | null>(null);

  // State Bói Dân Gian (Bói Kiều, Bài Tây 52 lá, Nháy mắt, Hắt xì hơi)
  const [kieuResult, setKieuResult] = useState<BoiKieuResult | null>(null);
  const [cardResult, setCardResult] = useState<PlayingCardResult | null>(null);
  const [signHourChi, setSignHourChi] = useState<number>(() =>
    Math.floor(((new Date().getHours() + 1) % 24) / 2),
  );
  const [twitchEye, setTwitchEye] = useState<'left' | 'right'>('left');
  const eyeTwitchInfo = useMemo(
    () => lookupEyeTwitch(signHourChi, twitchEye),
    [signHourChi, twitchEye],
  );
  const sneezeInfo = useMemo(() => lookupSneeze(signHourChi), [signHourChi]);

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
      aria-label="Góc Huyền Học Đa Luồng Chuyên Sâu"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col rounded-3xl border border-amber-200 bg-white p-4 shadow-xl sm:p-5 dark:border-stone-800 dark:bg-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Stars className="h-5 w-5 shrink-0 text-red-700 dark:text-amber-400" />
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold text-stone-900 sm:text-lg dark:text-stone-100">
                Góc Huyền Học Chuyên Sâu
              </h2>
              <p className="hidden text-[11px] text-stone-500 sm:block dark:text-stone-400">
                Tứ Trụ Bát Tự · Cân Xương · Thần Số Học Pitago · Tarot · 64 Quẻ Kinh Dịch · Hoàng Đạo · Hợp Tuổi
              </p>
            </div>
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

        {/* Thanh Tab cuộn ngang gọn trên mobile */}
        <div className="mt-2.5 flex shrink-0 gap-1.5 overflow-x-auto border-b border-amber-200/70 pb-2.5 sm:flex-wrap sm:overflow-visible dark:border-stone-800">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-red-700 text-white shadow-xs dark:bg-red-600'
                    : 'bg-stone-100 text-stone-700 hover:bg-amber-50 hover:text-red-800 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Nội dung chính */}
        <div className="mt-3 flex-1 space-y-4 overflow-y-auto pr-1">
          {/* 1. TỨ TRỤ BÁT TỰ & CÂN XƯƠNG TÍNH SỐ */}
          {tab === 'bazi' && (
            <>
              <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-3 sm:grid-cols-4 dark:border-stone-800 dark:bg-stone-800/40">
                <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                  Ngày sinh (DL)
                  <select
                    value={safeBirthDay}
                    onChange={(e) => setBirthDay(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {Array.from({ length: maxBirthDays }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        Ngày {d}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                  Tháng sinh (DL)
                  <select
                    value={birthMonth}
                    onChange={(e) => setBirthMonth(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>
                        Tháng {m}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                  Năm sinh (DL)
                  <select
                    value={birthYear}
                    onChange={(e) => setBirthYear(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {Array.from({ length: 111 }, (_, i) => 2030 - i).map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                  Giờ sinh (Địa Chi)
                  <select
                    value={birthHourChi}
                    onChange={(e) => setBirthHourChi(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {CHI.map((chi, idx) => (
                      <option key={chi} value={idx}>
                        Giờ {chi} ({HOUR_RANGES[idx]})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* 4 Trụ Bát Tự */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {Object.values(bazi.pillars).map((p) => (
                  <div
                    key={p.label}
                    className="rounded-2xl border border-amber-200 bg-gradient-to-b from-amber-50/70 to-white p-3 text-center shadow-2xs dark:border-stone-800 dark:from-stone-900 dark:to-stone-950"
                  >
                    <div className="text-[11px] font-bold text-stone-500 dark:text-stone-400">
                      {p.label}
                    </div>
                    <div className="mt-1.5 text-lg font-extrabold text-red-800 dark:text-amber-200">
                      {p.canChi.label}
                    </div>
                    <div className="mt-1.5 flex justify-center gap-1 text-[10px] font-bold">
                      <span className={`rounded px-1.5 py-0.5 ${ELEMENT_COLORS[p.canElement]}`}>
                        Can: {p.canElement}
                      </span>
                      <span className={`rounded px-1.5 py-0.5 ${ELEMENT_COLORS[p.chiElement]}`}>
                        Chi: {p.chiElement}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Luận giải Nhật Chủ + Cân bằng Ngũ Hành */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="rounded-2xl border border-red-200 bg-red-50/60 p-4 sm:col-span-7 dark:border-red-900/50 dark:bg-red-950/30">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-red-700 dark:text-amber-300">
                    Luận giải Nhật Chủ (Bản chất cốt lõi) · {bazi.dayMaster.yinYang}{' '}
                    {bazi.dayMaster.element}
                  </div>
                  <div className="mt-1 text-base font-extrabold text-stone-900 dark:text-stone-100">
                    {bazi.dayMaster.title}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-stone-700 dark:text-stone-200">
                    <strong>Tính cách:</strong> {bazi.dayMaster.personality}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-stone-700 dark:text-stone-200">
                    <strong>Sự nghiệp:</strong> {bazi.dayMaster.career}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-stone-700 dark:text-stone-200">
                    <strong>Tình duyên:</strong> {bazi.dayMaster.love}
                  </p>
                </div>

                <div className="rounded-2xl border border-amber-200 bg-white p-4 sm:col-span-5 dark:border-stone-800 dark:bg-stone-900/70">
                  <div className="text-xs font-bold text-stone-800 dark:text-stone-200">
                    Cân bằng Ngũ Hành Tứ Trụ (8 chữ)
                  </div>
                  <div className="mt-2.5 space-y-2">
                    {(['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'] as NguHanh[]).map((el) => {
                      const count = bazi.elementCounts[el];
                      return (
                        <div key={el} className="flex items-center gap-2 text-xs">
                          <span className="w-10 font-bold text-stone-700 dark:text-stone-300">
                            {el}
                          </span>
                          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                            <div
                              style={{ width: `${Math.min(100, (count / 5) * 100)}%` }}
                              className={`h-full rounded-full ${ELEMENT_COLORS[el]}`}
                            />
                          </div>
                          <span className="w-6 text-right font-bold text-stone-600 dark:text-stone-300">
                            {count}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-3 rounded-xl bg-amber-50/80 p-2.5 text-[11px] leading-relaxed text-stone-700 dark:bg-stone-800/70 dark:text-stone-300">
                    <strong>Gợi ý Dụng Thần:</strong> {bazi.dungThanAdvice}
                  </p>
                </div>
              </div>

              {/* Cân Xương Tính Số Viên Thiên Cương */}
              <div className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50/70 p-4 dark:border-amber-900/60 dark:from-amber-950/30 dark:to-stone-900">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Scale className="h-5 w-5 text-red-700 dark:text-amber-400" />
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-red-700 dark:text-amber-300">
                        Cân Xương Tính Số (Viên Thiên Cương)
                      </div>
                      <div className="text-xs text-stone-600 dark:text-stone-400">
                        Năm ({(bazi.boneWeight.breakdown.year / 10).toFixed(1)}) + Tháng (
                        {(bazi.boneWeight.breakdown.month / 10).toFixed(1)}) + Ngày (
                        {(bazi.boneWeight.breakdown.day / 10).toFixed(1)}) + Giờ (
                        {(bazi.boneWeight.breakdown.hour / 10).toFixed(1)})
                      </div>
                    </div>
                  </div>
                  <span className="font-display rounded-2xl bg-red-700 px-4 py-1.5 text-lg font-black text-white shadow-xs">
                    {bazi.boneWeight.formatted}
                  </span>
                </div>
                <p className="mt-2.5 text-xs font-bold italic text-red-900 dark:text-amber-200">
                  “{bazi.boneWeight.verse}”
                </p>
                <p className="mt-1 text-xs leading-relaxed text-stone-700 dark:text-stone-300">
                  {bazi.boneWeight.meaning}
                </p>
              </div>
            </>
          )}

          {/* 2. THẦN SỐ HỌC PITAGO CHUYÊN SÂU */}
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
                  Họ và tên (tính Sứ mệnh, Linh hồn, Nhân cách, Trưởng thành)
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ví dụ: Nguyễn Văn An"
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-3 py-1.5 text-sm text-stone-900 outline-none focus:border-red-500 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  />
                </label>
              </div>

              {/* Số Chủ Đạo & Năm Cá Nhân + Biểu đồ 3x3 */}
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
                  {numerology.lifePath.careers && (
                    <p className="mt-1 text-xs leading-relaxed text-stone-700 dark:text-stone-200">
                      <strong>Nghề nghiệp hợp:</strong> {numerology.lifePath.careers}
                    </p>
                  )}
                  <p className="mt-1 text-xs leading-relaxed text-emerald-800 dark:text-emerald-300">
                    <strong>Lời khuyên:</strong> {numerology.lifePath.advice}
                  </p>

                  {/* Chỉ số bổ trợ nhanh: Thái Độ & Ngày Sinh */}
                  <div className="mt-3 grid grid-cols-2 gap-2 border-t border-red-200/60 pt-2.5 text-[11px] dark:border-red-900/40">
                    <div className="rounded-xl bg-white/80 p-2 dark:bg-stone-900/70">
                      <span className="font-bold text-red-700 dark:text-amber-300">
                        Số Thái Độ: {numerology.attitude.number}
                      </span>
                      <div className="text-stone-600 dark:text-stone-300">
                        {numerology.attitude.title}
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/80 p-2 dark:bg-stone-900/70">
                      <span className="font-bold text-red-700 dark:text-amber-300">
                        Số Ngày Sinh: {numerology.birthday.number}
                      </span>
                      <div className="text-stone-600 dark:text-stone-300">
                        {numerology.birthday.title}
                      </div>
                    </div>
                  </div>
                </div>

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

                  {/* Biểu đồ Ngày sinh 3x3 + Mũi tên sức mạnh & Mũi tên trống */}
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
                            <strong>✓ {a.name} ({a.numbers.join('-')}):</strong> {a.meaning}
                          </div>
                        ))}
                      </div>
                    )}
                    {numerology.emptyArrows.length > 0 && (
                      <div className="mt-1.5 space-y-1 border-t border-stone-100 pt-1.5 dark:border-stone-800">
                        {numerology.emptyArrows.map((a) => (
                          <div
                            key={a.id}
                            className="text-[11px] text-amber-800 dark:text-amber-300"
                          >
                            <strong>△ {a.name}:</strong> {a.meaning}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 4 Đỉnh Cao Cuộc Đời (Kim Tự Tháp Pitago) */}
              <div className="rounded-2xl border border-amber-200/80 bg-white p-3.5 dark:border-stone-800 dark:bg-stone-900/70">
                <div className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                  4 Đỉnh Cao Cuộc Đời (Kim Tự Tháp Pitago) & Thử Thách
                </div>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {numerology.pinnacles.map((p) => (
                    <div
                      key={p.index}
                      className={`rounded-xl border p-2.5 text-xs ${
                        p.isCurrent
                          ? 'border-red-500 bg-red-50/70 ring-1 ring-red-400/40 dark:border-amber-500 dark:bg-amber-950/30'
                          : 'border-stone-200 bg-stone-50/60 dark:border-stone-800 dark:bg-stone-800/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-800 dark:text-stone-200">
                          Đỉnh {p.index} {p.isCurrent ? '(Hiện tại)' : ''}
                        </span>
                        <span className="rounded-md bg-red-700 px-1.5 py-0.5 text-[11px] font-black text-white">
                          {p.number}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                        {p.ageRange} · Thử thách: {p.challengeNumber}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-stone-600 dark:text-stone-400">
                        {p.theme}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chỉ số từ Họ Tên */}
              {numerology.expression && (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: 'Số Sứ Mệnh', data: numerology.expression },
                    { label: 'Số Linh Hồn', data: numerology.soulUrge },
                    { label: 'Số Nhân Cách', data: numerology.personality },
                    { label: 'Số Trưởng Thành', data: numerology.maturity },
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

          {/* 3. BÀI TAROT (22 LÁ ẨN CHÍNH — 4 KHÍA CẠNH) */}
          {tab === 'tarot' && (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-3 dark:border-stone-800 dark:bg-stone-800/40">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'single', label: '1 lá (Nhanh)' },
                      { id: 'three-time', label: '3 lá (Quá khứ · Hiện tại · Tương lai)' },
                      { id: 'three-life', label: '3 lá (Tình · Việc · Khuyên)' },
                      { id: 'five-cross', label: '5 lá (Chữ Thập Nhỏ)' },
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
                    Tarot 22 Lá Ẩn Chính (Rider-Waite-Smith) — Luận 4 Khía Cạnh
                  </p>
                  <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                    Hít thở sâu, nghĩ về điều bạn quan tâm rồi nhấn <strong>Rút bài</strong> để nhận luận giải chi tiết Xuôi / Ngược.
                  </p>
                </div>
              ) : (
                <div
                  className={`grid grid-cols-1 gap-3 ${
                    tarotCards.length === 1
                      ? 'max-w-lg mx-auto'
                      : tarotCards.length === 3
                        ? 'sm:grid-cols-3'
                        : 'sm:grid-cols-2 lg:grid-cols-3'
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
                        <div className="my-2.5 flex flex-col items-center">
                          <div
                            className={`flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-200 bg-white text-3xl shadow-xs dark:border-stone-700 dark:bg-stone-800 ${
                              item.isReversed ? 'rotate-180' : ''
                            }`}
                          >
                            {item.card.symbol}
                          </div>
                          <div className="mt-1.5 text-center">
                            <div className="text-[11px] font-bold text-stone-500 dark:text-stone-400">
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
                        <p className="mt-2 text-xs leading-relaxed text-stone-800 dark:text-stone-200">
                          <strong>Tổng quan:</strong> {meaning}
                        </p>
                        <div className="mt-2 space-y-1 border-t border-amber-200/60 pt-2 text-[11px] leading-relaxed text-stone-600 dark:border-stone-800 dark:text-stone-400">
                          <div>
                            <strong className="text-rose-700 dark:text-rose-300">Tình cảm:</strong>{' '}
                            {item.aspects.love}
                          </div>
                          <div>
                            <strong className="text-amber-800 dark:text-amber-300">Công việc:</strong>{' '}
                            {item.aspects.career}
                          </div>
                          <div>
                            <strong className="text-emerald-700 dark:text-emerald-300">Lời khuyên:</strong>{' '}
                            {item.aspects.advice}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 4. KINH DỊCH — 64 QUẺ CHU DỊCH (QUẺ CHỦ · QUẺ HỖ · QUẺ BIẾN) */}
          {tab === 'iching' && (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-3 dark:border-stone-800 dark:bg-stone-800/40">
                <input
                  type="text"
                  value={ichingQuestion}
                  onChange={(e) => setIchingQuestion(e.target.value)}
                  placeholder="Nhập việc bạn muốn hỏi quẻ (ví dụ: Công việc sắp tới, Đầu tư, Hôn nhân, Đi xa...)"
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
                    Kinh Dịch Lục Hào — 64 Quẻ Chu Dịch (Chủ · Hỗ · Biến)
                  </p>
                  <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                    Mô phỏng chuẩn phép gieo 3 đồng tiền × 6 hào, tự động lập Quẻ Chủ, Quẻ Hỗ (nội tại) và Quẻ Biến (kết cục).
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    {/* Vẽ 6 hào */}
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

                    {/* Quẻ Chủ + Quẻ Hỗ + Quẻ Biến */}
                    <div className="space-y-2.5 sm:col-span-8">
                      <div className="rounded-2xl border border-red-200 bg-red-50/60 p-3.5 dark:border-red-900/50 dark:bg-red-950/30">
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
                        <p className="mt-1.5 text-xs leading-relaxed text-stone-700 dark:text-stone-200">
                          <strong>Quái từ:</strong> {ichingResult.primary.judgment}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-emerald-800 dark:text-emerald-300">
                          <strong>Lời khuyên:</strong> {ichingResult.primary.advice}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-3 text-xs dark:border-stone-800 dark:bg-stone-800/40">
                        <div className="font-bold text-stone-800 dark:text-stone-200">
                          Quẻ Hỗ (Diễn biến ẩn bên trong):{' '}
                          <span className="text-amber-800 dark:text-amber-300">
                            Quẻ {ichingResult.nuclear.number} · {ichingResult.nuclear.name}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-stone-600 dark:text-stone-300">
                          {ichingResult.nuclear.judgment}
                        </p>
                      </div>

                      {ichingResult.changed ? (
                        <div className="rounded-2xl border border-amber-200 bg-white p-3 text-xs dark:border-stone-800 dark:bg-stone-900/70">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="font-bold text-stone-800 dark:text-stone-200">
                              Quẻ Biến (Động Hào {ichingResult.movingLineIndices.join(', ')}):{' '}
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
                          <p className="mt-1 text-[11px] text-stone-600 dark:text-stone-300">
                            {ichingResult.changed.judgment} {ichingResult.changed.advice}
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-stone-500 dark:text-stone-400">
                          Quẻ tĩnh (không có hào động) — luận chính theo Quẻ Chủ & Quẻ Hỗ.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Luận giải 4 lĩnh vực */}
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {[
                      { label: 'Công danh & Sự nghiệp', text: ichingResult.aspects.career },
                      { label: 'Tài lộc & Đầu tư', text: ichingResult.aspects.wealth },
                      { label: 'Tình duyên & Gia đạo', text: ichingResult.aspects.love },
                      { label: 'Xuất hành & Đi xa', text: ichingResult.aspects.travel },
                    ].map((a) => (
                      <div
                        key={a.label}
                        className="rounded-xl border border-stone-200 bg-stone-50/70 p-2.5 text-xs dark:border-stone-800 dark:bg-stone-800/40"
                      >
                        <div className="font-bold text-stone-900 dark:text-stone-100">{a.label}</div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-stone-600 dark:text-stone-300">
                          {a.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* XIN XĂM QUAN ÂM / QUAN THÁNH / TẢ QUÂN / KHỔNG MINH */}
          {tab === 'xam' && (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-3 dark:border-stone-800 dark:bg-stone-800/40">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'quan-am', label: 'Xăm Quan Âm' },
                      { id: 'quan-thanh', label: 'Xăm Quan Thánh' },
                      { id: 'ta-quan', label: 'Xăm Tả Quân' },
                      { id: 'khong-minh', label: 'Xăm Khổng Minh' },
                    ] as const
                  ).map((tr) => (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => setXamTradition(tr.id)}
                      className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                        xamTradition === tr.id
                          ? 'bg-red-700 text-white'
                          : 'bg-white text-stone-700 hover:bg-stone-100 dark:bg-stone-900 dark:text-stone-300'
                      }`}
                    >
                      {tr.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setXamResult(drawXam(xamTradition))}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-red-700 to-amber-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:from-red-800 hover:to-amber-700"
                >
                  <ScrollText className="h-4 w-4" />
                  {xamResult ? 'Xin quẻ xăm mới' : 'Thành tâm lắc ống xăm'}
                </button>
              </div>

              {!xamResult ? (
                <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50/30 p-8 text-center dark:border-stone-700 dark:bg-stone-800/30">
                  <div className="text-3xl">🎋</div>
                  <p className="mt-2 text-sm font-bold text-stone-800 dark:text-stone-200">
                    Xin Xăm Cổ Truyền (100 Quẻ Linh Xăm)
                  </p>
                  <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                    Chọn dòng xăm, thành tâm khấn nguyện điều muốn hỏi rồi nhấn <strong>Lắc ống xăm</strong>.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 rounded-2xl border border-red-200 bg-gradient-to-br from-red-50/80 to-amber-50/70 p-4 dark:border-red-900/50 dark:from-red-950/35 dark:to-stone-900">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-bold uppercase text-red-700 dark:text-amber-300">
                        {xamResult.traditionName} · Quẻ số {xamResult.number}
                      </div>
                      <div className="text-base font-extrabold text-stone-900 dark:text-stone-100">
                        {xamResult.title}
                      </div>
                    </div>
                    <span className="rounded-full bg-red-700 px-3 py-1 text-xs font-extrabold text-white">
                      {xamResult.rank}
                    </span>
                  </div>
                  <pre className="rounded-xl bg-white/85 p-3 font-serif text-xs leading-relaxed whitespace-pre-wrap italic text-red-900 dark:bg-stone-900/70 dark:text-amber-200">
                    {xamResult.poem}
                  </pre>
                  <p className="text-xs leading-relaxed text-stone-700 dark:text-stone-200">
                    <strong>Giải nghĩa:</strong> {xamResult.meaning}
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                    <div className="rounded-xl bg-white/80 p-2.5 dark:bg-stone-900/60">
                      <strong>Công danh:</strong> {xamResult.details.career}
                    </div>
                    <div className="rounded-xl bg-white/80 p-2.5 dark:bg-stone-900/60">
                      <strong>Tài lộc:</strong> {xamResult.details.wealth}
                    </div>
                    <div className="rounded-xl bg-white/80 p-2.5 dark:bg-stone-900/60">
                      <strong>Tình duyên:</strong> {xamResult.details.love}
                    </div>
                    <div className="rounded-xl bg-white/80 p-2.5 dark:bg-stone-900/60">
                      <strong>Sức khỏe:</strong> {xamResult.details.health}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* BÓI DÂN GIAN: BÓI KIỀU · BÀI TÂY 52 LÁ · NHÁY MẮT · HẮT XÌ HƠI */}
          {tab === 'folk' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* Bói Kiều */}
                <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 dark:border-stone-800 dark:bg-stone-800/40">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-extrabold text-red-900 dark:text-amber-200">
                      📖 Bói Kiều (Truyện Kiều)
                    </div>
                    <button
                      type="button"
                      onClick={() => setKieuResult(drawBoiKieu())}
                      className="rounded-xl bg-red-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-800"
                    >
                      Rút câu Kiều
                    </button>
                  </div>
                  {kieuResult ? (
                    <div className="mt-3 space-y-1.5">
                      <span className="inline-block rounded-md bg-amber-200/80 px-2 py-0.5 text-[10px] font-bold text-amber-950">
                        Đánh giá: {kieuResult.rating}
                      </span>
                      <p className="whitespace-pre-line font-serif text-xs font-bold italic text-red-900 dark:text-amber-200">
                        “{kieuResult.verses}”
                      </p>
                      <p className="text-xs leading-relaxed text-stone-700 dark:text-stone-300">
                        {kieuResult.meaning}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">
                      Nghĩ về điều đang băn khoăn rồi nhấn <strong>Rút câu Kiều</strong> để nhận lời ứng nghiệm từ Truyện Kiều.
                    </p>
                  )}
                </div>

                {/* Bói Bài Tây 52 Lá */}
                <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 dark:border-stone-800 dark:bg-stone-800/40">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-extrabold text-red-900 dark:text-amber-200">
                      🃏 Bói Bài Tây 52 Lá (Hàng ngày)
                    </div>
                    <button
                      type="button"
                      onClick={() => setCardResult(drawPlayingCard())}
                      className="rounded-xl bg-red-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-800"
                    >
                      Rút 1 lá bài
                    </button>
                  </div>
                  {cardResult ? (
                    <div className="mt-3 space-y-1.5">
                      <div
                        className={`text-lg font-black ${
                          cardResult.isRed
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-stone-900 dark:text-stone-100'
                        }`}
                      >
                        {cardResult.label}
                      </div>
                      <p className="text-xs leading-relaxed text-stone-700 dark:text-stone-300">
                        {cardResult.meaning}
                      </p>
                      <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        Lời khuyên: {cardResult.advice}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">
                      Rút ngẫu nhiên 1 trong 52 lá bài Tây để xem thông điệp tình cảm, tài lộc, công việc trong ngày.
                    </p>
                  )}
                </div>
              </div>

              {/* Con số may mắn hôm nay (Hà Đồ Ngũ Hành) */}
              <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50/70 to-amber-50/60 p-4 dark:border-emerald-900/50 dark:from-emerald-950/30 dark:to-stone-900">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold text-emerald-900 dark:text-emerald-200">
                      🍀 Con Số May Mắn Hôm Nay (Tuổi {birthYear} · Mệnh {dailyLucky.birthElement})
                    </div>
                    <p className="mt-0.5 text-[11px] text-stone-600 dark:text-stone-300">
                      {dailyLucky.note}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {dailyLucky.haDoBaseNumbers.map((n) => (
                      <span
                        key={n}
                        className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-700 text-sm font-black text-white shadow-xs"
                      >
                        {n}
                      </span>
                    ))}
                    {dailyLucky.luckyPairs.map((pair) => (
                      <span
                        key={pair}
                        className="rounded-xl border border-emerald-300 bg-white px-2.5 py-1 text-xs font-extrabold text-emerald-800 dark:border-emerald-800 dark:bg-stone-900 dark:text-emerald-300"
                      >
                        {pair}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-2 text-[11px] text-stone-600 dark:text-stone-400">
                  <strong>Màu sắc cát lợi hôm nay:</strong> {dailyLucky.luckyColor}
                </div>
              </div>

              {/* Bói Nháy Mắt & Hắt Xì Hơi theo 12 khung giờ */}
              <div className="rounded-2xl border border-amber-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900/70">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-extrabold text-stone-900 dark:text-stone-100">
                    👁️ Bói Nháy Mắt & Hắt Xì Hơi (12 Khung Giờ)
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={signHourChi}
                      onChange={(e) => setSignHourChi(Number(e.target.value))}
                      className="rounded-xl border border-amber-200 bg-stone-50 px-2.5 py-1 text-xs font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                    >
                      {CHI.map((c, idx) => (
                        <option key={c} value={idx}>
                          Giờ {c} ({HOUR_RANGES[idx]})
                        </option>
                      ))}
                    </select>
                    <div className="flex rounded-xl bg-stone-100 p-0.5 text-xs dark:bg-stone-800">
                      <button
                        type="button"
                        onClick={() => setTwitchEye('left')}
                        className={`rounded-lg px-2.5 py-1 font-bold ${
                          twitchEye === 'left'
                            ? 'bg-red-700 text-white'
                            : 'text-stone-600 dark:text-stone-300'
                        }`}
                      >
                        Mắt Trái
                      </button>
                      <button
                        type="button"
                        onClick={() => setTwitchEye('right')}
                        className={`rounded-lg px-2.5 py-1 font-bold ${
                          twitchEye === 'right'
                            ? 'bg-red-700 text-white'
                            : 'text-stone-600 dark:text-stone-300'
                        }`}
                      >
                        Mắt Phải
                      </button>
                    </div>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl bg-amber-50/70 p-3 dark:bg-stone-800/50">
                    <div className="font-bold text-red-800 dark:text-amber-300">
                      Điềm Nháy {twitchEye === 'left' ? 'Mắt Trái' : 'Mắt Phải'} · {eyeTwitchInfo.hourLabel}
                    </div>
                    <p className="mt-1 leading-relaxed text-stone-700 dark:text-stone-300">
                      {eyeTwitchInfo.meaning}
                    </p>
                  </div>
                  <div className="rounded-xl bg-amber-50/70 p-3 dark:bg-stone-800/50">
                    <div className="font-bold text-red-800 dark:text-amber-300">
                      Điềm Hắt Xì Hơi (Nhảy mũi) · {sneezeInfo.hourLabel}
                    </div>
                    <p className="mt-1 leading-relaxed text-stone-700 dark:text-stone-300">
                      {sneezeInfo.meaning}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 5. CUNG HOÀNG ĐẠO PHƯƠNG TÂY CHUYÊN SÂU */}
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
                      {zodiac.dateRange} · Nguyên tố: {zodiac.element} · {zodiac.modality} · Chủ tinh:{' '}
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

                <div className="mt-4 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                  <div className="rounded-xl bg-white/85 p-3 dark:bg-stone-900/70">
                    <div className="font-bold text-rose-700 dark:text-rose-300">
                      Tình yêu & Quan hệ
                    </div>
                    <p className="mt-1 leading-relaxed text-stone-600 dark:text-stone-300">
                      {zodiac.loveDetail}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/85 p-3 dark:bg-stone-900/70">
                    <div className="font-bold text-emerald-700 dark:text-emerald-300">
                      Sự nghiệp & Thế mạnh
                    </div>
                    <p className="mt-1 leading-relaxed text-stone-600 dark:text-stone-300">
                      {zodiac.careerDetail}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/85 p-3 dark:bg-stone-900/70">
                    <div className="font-bold text-amber-800 dark:text-amber-300">
                      Điểm cần khắc phục
                    </div>
                    <p className="mt-1 leading-relaxed text-stone-600 dark:text-stone-300">
                      {zodiac.watchOut}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/85 p-3 dark:bg-stone-900/70">
                    <div className="font-bold text-stone-800 dark:text-stone-200">
                      Yếu tố may mắn & Hợp cung
                    </div>
                    <p className="mt-1 leading-relaxed text-stone-600 dark:text-stone-300">
                      <strong>Số may mắn:</strong> {zodiac.luckyNumbers} ·{' '}
                      <strong>Màu hợp:</strong> {zodiac.luckyColors}
                      <br />
                      <strong>Cung hợp nhất:</strong> {zodiac.compatibleSigns.join(', ')}
                    </p>
                  </div>
                </div>

                {/* Dự báo Cung Hoàng Đạo hàng ngày */}
                <div className="mt-4 rounded-2xl border border-amber-200/80 bg-white/90 p-3.5 text-xs dark:border-stone-800 dark:bg-stone-900/80">
                  <div className="font-bold text-red-800 dark:text-amber-300">
                    ✨ Dự báo {zodiac.name} Hôm Nay
                  </div>
                  <p className="mt-1 leading-relaxed text-stone-700 dark:text-stone-200">
                    {dailyZodiac.dailyMessage}
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[
                      { label: 'Tình duyên', val: dailyZodiac.loveScore },
                      { label: 'Công việc', val: dailyZodiac.careerScore },
                      { label: 'Tài chính', val: dailyZodiac.wealthScore },
                      { label: 'Sức khỏe', val: dailyZodiac.healthScore },
                    ].map((s) => (
                      <div key={s.label} className="rounded-xl bg-amber-50/70 p-2 dark:bg-stone-800/60">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span className="text-stone-600 dark:text-stone-300">{s.label}</span>
                          <span className="text-red-700 dark:text-amber-300">{s.val}%</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-amber-200/70 dark:bg-stone-700">
                          <div
                            style={{ width: `${s.val}%` }}
                            className="h-full rounded-full bg-gradient-to-r from-red-600 to-amber-500"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 6. XEM HỢP TUỔI (VỢ CHỒNG / LÀM ĂN) */}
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
