import {
  Baby,
  CheckCircle2,
  Compass,
  DoorOpen,
  Home,
  Ruler,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  evaluateChildBirthYear,
  evaluateHouseBuildingAge,
  evaluateLuBan,
  findBestXongDatAges,
  getHouseFengShui,
  type LuBanRulerType,
} from '../core/divination';
import type { Gender } from '../core/lunar';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { loadSavedUserProfile } from './HoroscopeModal';

interface FengShuiModalProps {
  defaultTargetYear: number;
  onClose: () => void;
}

type FengShuiTab = 'luban' | 'directions' | 'xong-dat' | 'lam-nha' | 'sinh-con';

const TABS: { id: FengShuiTab; label: string; icon: typeof Ruler }[] = [
  { id: 'luban', label: 'Thước Lỗ Ban', icon: Ruler },
  { id: 'directions', label: 'Hướng Nhà & Bếp', icon: Compass },
  { id: 'xong-dat', label: 'Tuổi Xông Đất', icon: DoorOpen },
  { id: 'lam-nha', label: 'Tuổi Làm Nhà', icon: Home },
  { id: 'sinh-con', label: 'Tuổi Sinh Con', icon: Baby },
];

export function FengShuiModal({ defaultTargetYear, onClose }: FengShuiModalProps) {
  useEscapeKey(onClose);

  const saved = useMemo(() => loadSavedUserProfile(), []);
  const [tab, setTab] = useState<FengShuiTab>('luban');

  // Thước Lỗ Ban
  const [lengthCm, setLengthCm] = useState<number>(81);
  const lubanResults = useMemo(() => {
    const types: LuBanRulerType[] = ['52.2', '42.9', '38.8'];
    return types.map((t) => evaluateLuBan(lengthCm, t));
  }, [lengthCm]);

  // Hướng Nhà / Bàn thờ / Bếp / Giường
  const [ownerYear, setOwnerYear] = useState<number>(saved.birthYear);
  const [ownerGender, setOwnerGender] = useState<Gender>(saved.gender);
  const [targetYear, setTargetYear] = useState<number>(defaultTargetYear);

  const houseFengShui = useMemo(
    () => getHouseFengShui(ownerYear, ownerGender),
    [ownerYear, ownerGender],
  );

  // Xông đất
  const xongDatList = useMemo(
    () => findBestXongDatAges(ownerYear, targetYear),
    [ownerYear, targetYear],
  );

  // Làm nhà
  const houseBuilding = useMemo(
    () => evaluateHouseBuildingAge(ownerYear, targetYear),
    [ownerYear, targetYear],
  );

  // Sinh con
  const [fatherYear, setFatherYear] = useState<number>(saved.birthYear);
  const [motherYear, setMotherYear] = useState<number>(Math.min(2005, saved.birthYear + 2));
  const [childYear, setChildYear] = useState<number>(defaultTargetYear);
  const childBirth = useMemo(
    () => evaluateChildBirthYear(fatherYear, motherYear, childYear),
    [fatherYear, motherYear, childYear],
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Phong Thủy, Thước Lỗ Ban & Xem Tuổi"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col rounded-3xl border border-amber-200 bg-white p-4 shadow-xl sm:p-5 dark:border-stone-800 dark:bg-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Ruler className="h-5 w-5 shrink-0 text-red-700 dark:text-amber-400" />
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold text-stone-900 sm:text-lg dark:text-stone-100">
                Phong Thủy, Thước Lỗ Ban &amp; Xem Tuổi
              </h2>
              <p className="hidden text-[11px] text-stone-500 sm:block dark:text-stone-400">
                Thước Lỗ Ban 3 chuẩn · Hướng Nhà/Bàn thờ/Bếp/Giường · Xông đất · Làm nhà · Sinh con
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

        {/* 5 Tabs cuộn ngang gọn trên mobile */}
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
                    : 'bg-stone-100 text-stone-700 hover:bg-amber-50 hover:text-red-800 dark:bg-stone-800 dark:text-stone-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="mt-3 flex-1 space-y-3.5 overflow-y-auto pr-1">
          {/* 1. THƯỚC LỖ BAN */}
          {tab === 'luban' && (
            <>
              <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-3 dark:border-stone-800 dark:bg-stone-800/40">
                <label className="flex items-center gap-2 text-xs font-bold text-stone-700 dark:text-stone-200">
                  Nhập kích thước cần đo (cm):
                  <input
                    type="number"
                    min={1}
                    max={2000}
                    step={0.5}
                    value={lengthCm}
                    onChange={(e) => setLengthCm(Math.max(1, Number(e.target.value) || 1))}
                    className="w-28 rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-sm font-extrabold text-red-800 dark:border-stone-700 dark:bg-stone-900 dark:text-amber-300"
                  />
                </label>
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {[61, 81, 107, 127, 153, 176, 215].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setLengthCm(preset)}
                      className="rounded-lg border border-amber-200 bg-white px-2 py-1 font-semibold text-stone-700 hover:bg-amber-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
                    >
                      {preset} cm
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                {lubanResults.map((r) => (
                  <div
                    key={r.rulerType}
                    className={`rounded-2xl border p-4 ${
                      r.isGood
                        ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/30'
                        : 'border-rose-200 bg-rose-50/60 dark:border-rose-900/60 dark:bg-rose-950/30'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-bold text-stone-700 dark:text-stone-300">
                        {r.rulerName}
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                          r.isGood
                            ? 'bg-emerald-600 text-white'
                            : 'bg-rose-600 text-white'
                        }`}
                      >
                        {r.isGood ? 'CUNG TỐT (ĐỎ)' : 'CUNG XẤU (ĐEN)'}
                      </span>
                    </div>
                    <div className="mt-1.5 text-base font-extrabold text-stone-900 dark:text-stone-100">
                      Cung {r.majorCung} · Khoảng nhỏ: {r.minorCung}
                    </div>
                    <p className="mt-1 text-xs text-stone-700 dark:text-stone-300">
                      {r.meaning}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* 2. HƯỚNG NHÀ, BÀN THỜ, BẾP NẤU, GIƯỜNG NGỦ */}
          {tab === 'directions' && (
            <>
              <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-3 dark:border-stone-800 dark:bg-stone-800/40">
                <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                  Năm sinh gia chủ
                  <select
                    value={ownerYear}
                    onChange={(e) => setOwnerYear(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {Array.from({ length: 91 }, (_, i) => 2015 - i).map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                  Giới tính gia chủ
                  <select
                    value={ownerGender}
                    onChange={(e) => setOwnerGender(e.target.value as Gender)}
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    <option value="male">Nam mạng</option>
                    <option value="female">Nữ mạng</option>
                  </select>
                </label>
              </div>

              <div className="rounded-2xl border border-red-200 bg-red-50/60 p-3.5 text-xs font-bold text-red-900 dark:border-red-900/50 dark:bg-red-950/30 dark:text-amber-200">
                Cung Phi Bát Trạch: Cung {houseFengShui.batTrach.cung} ({houseFengShui.batTrach.element}) ·{' '}
                {houseFengShui.batTrach.group}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {[
                  { title: '1. Xem Hướng Nhà / Cửa chính', text: houseFengShui.houseDirection },
                  { title: '2. Xem Hướng Bàn Thờ', text: houseFengShui.altarDirection },
                  { title: '3. Xem Hướng Bếp Nấu (Tọa Hung Hướng Cát)', text: houseFengShui.kitchenAdvice },
                  { title: '4. Xem Hướng Giường Ngủ', text: houseFengShui.bedDirection },
                ].map((b) => (
                  <div
                    key={b.title}
                    className="rounded-2xl border border-amber-200/80 bg-white p-3.5 text-xs dark:border-stone-800 dark:bg-stone-900/70"
                  >
                    <div className="font-bold text-red-800 dark:text-amber-300">{b.title}</div>
                    <p className="mt-1.5 leading-relaxed text-stone-700 dark:text-stone-300">
                      {b.text}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* 3. XEM TUỔI XÔNG ĐẤT */}
          {tab === 'xong-dat' && (
            <>
              <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-3 dark:border-stone-800 dark:bg-stone-800/40">
                <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                  Năm sinh gia chủ
                  <select
                    value={ownerYear}
                    onChange={(e) => setOwnerYear(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {Array.from({ length: 91 }, (_, i) => 2015 - i).map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                  Năm xông đất
                  <select
                    value={targetYear}
                    onChange={(e) => setTargetYear(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {Array.from({ length: 12 }, (_, i) => 2025 + i).map((y) => (
                      <option key={y} value={y}>
                        Năm {y}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="text-xs font-bold text-stone-700 dark:text-stone-300">
                Top {xongDatList.length} tuổi Xông Đất đẹp nhất năm {targetYear} cho gia chủ {ownerYear}:
              </div>

              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {xongDatList.map((c) => (
                  <li
                    key={c.birthYear}
                    className="rounded-2xl border border-amber-200/70 bg-amber-50/40 p-3 text-xs dark:border-stone-800 dark:bg-stone-800/40"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-stone-900 dark:text-stone-100">
                        {c.birthYear} · {c.canChi}
                      </span>
                      <span className="rounded-lg bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white">
                        {c.score}/10
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-red-700 dark:text-amber-300">
                      {c.napAm}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1 text-[10px] text-stone-600 dark:text-stone-300">
                      {c.highlights.map((h) => (
                        <span
                          key={h}
                          className="rounded bg-white px-1.5 py-0.5 shadow-2xs dark:bg-stone-900"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}

          {/* 4. XEM TUỔI LÀM NHÀ & MƯỢN TUỔI */}
          {tab === 'lam-nha' && (
            <>
              <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-3 dark:border-stone-800 dark:bg-stone-800/40">
                <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                  Năm sinh gia chủ
                  <select
                    value={ownerYear}
                    onChange={(e) => setOwnerYear(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {Array.from({ length: 91 }, (_, i) => 2015 - i).map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                  Năm dự kiến xây nhà
                  <select
                    value={targetYear}
                    onChange={(e) => setTargetYear(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {Array.from({ length: 15 }, (_, i) => 2025 + i).map((y) => (
                      <option key={y} value={y}>
                        Năm {y}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div
                className={`rounded-2xl border p-4 text-xs ${
                  houseBuilding.canBuild
                    ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/30'
                    : 'border-amber-300 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/30'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-extrabold text-stone-900 dark:text-stone-100">
                  {houseBuilding.canBuild ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <ShieldAlert className="h-5 w-5 text-amber-600" />
                  )}
                  {houseBuilding.canBuild ? 'Rất đẹp để tự đứng tên làm nhà!' : 'Nên mượn tuổi làm nhà'}
                </div>
                <p className="mt-1.5 leading-relaxed text-stone-700 dark:text-stone-200">
                  {houseBuilding.verdict}
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {[
                    { name: 'Tam Tai', data: houseBuilding.tamTai },
                    { name: 'Kim Lâu', data: houseBuilding.kimLau },
                    { name: 'Hoang Ốc', data: houseBuilding.hoangOc },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="rounded-xl bg-white/85 p-2.5 dark:bg-stone-900/70"
                    >
                      <div className="font-bold text-stone-500 dark:text-stone-400">
                        {item.name}
                      </div>
                      <div
                        className={`mt-0.5 font-bold ${
                          item.data.isBad
                            ? 'text-rose-700 dark:text-rose-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {item.data.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {houseBuilding.suggestedBorrowAges.length > 0 && (
                <div className="rounded-2xl border border-stone-200 bg-white p-3.5 text-xs dark:border-stone-800 dark:bg-stone-900/70">
                  <div className="flex items-center gap-1.5 font-bold text-stone-800 dark:text-stone-200">
                    <Sparkles className="h-4 w-4 text-emerald-600" />
                    Gợi ý các tuổi đẹp để mượn làm nhà năm {targetYear}:
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {houseBuilding.suggestedBorrowAges.map((a) => (
                      <span
                        key={a.birthYear}
                        className="rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-bold text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200"
                      >
                        {a.birthYear} ({a.canChi} · {a.lunarAge}t)
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* 5. XEM TUỔI SINH CON */}
          {tab === 'sinh-con' && (
            <>
              <div className="grid grid-cols-3 gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-3 dark:border-stone-800 dark:bg-stone-800/40">
                <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                  Năm sinh Bố
                  <select
                    value={fatherYear}
                    onChange={(e) => setFatherYear(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {Array.from({ length: 61 }, (_, i) => 2010 - i).map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                  Năm sinh Mẹ
                  <select
                    value={motherYear}
                    onChange={(e) => setMotherYear(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {Array.from({ length: 61 }, (_, i) => 2010 - i).map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                  Năm sinh Con
                  <select
                    value={childYear}
                    onChange={(e) => setChildYear(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {Array.from({ length: 16 }, (_, i) => 2025 + i).map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="rounded-2xl border border-red-200 bg-gradient-to-r from-red-50 to-amber-50 p-4 dark:border-red-900/50 dark:from-red-950/40 dark:to-amber-950/30">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold text-stone-900 dark:text-stone-100">
                      Bé sinh năm {childYear}: {childBirth.childCanChi} · {childBirth.childNapAm}
                    </div>
                    <p className="mt-1 text-xs text-stone-700 dark:text-stone-200">
                      {childBirth.verdict}
                    </p>
                  </div>
                  <span className="font-display rounded-2xl bg-red-700 px-4 py-2 text-2xl font-black text-white">
                    {childBirth.totalScore}/10
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-2xl border border-stone-200 bg-white p-3.5 text-xs dark:border-stone-800 dark:bg-stone-900/70">
                  <div className="font-bold text-red-800 dark:text-amber-300">
                    Độ hợp Bố ({fatherYear} · {childBirth.fatherCanChi}) & Con
                  </div>
                  <ul className="mt-1.5 space-y-1 text-stone-600 dark:text-stone-300">
                    {childBirth.fatherDetails.map((d) => (
                      <li key={d}>• {d}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-stone-200 bg-white p-3.5 text-xs dark:border-stone-800 dark:bg-stone-900/70">
                  <div className="font-bold text-red-800 dark:text-amber-300">
                    Độ hợp Mẹ ({motherYear} · {childBirth.motherCanChi}) & Con
                  </div>
                  <ul className="mt-1.5 space-y-1 text-stone-600 dark:text-stone-300">
                    {childBirth.motherDetails.map((d) => (
                      <li key={d}>• {d}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
