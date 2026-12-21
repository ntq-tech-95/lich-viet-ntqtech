import {
  AlertTriangle,
  CalendarCheck2,
  CheckCircle2,
  Compass,
  ShieldAlert,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  getHoroscopeProfile,
  type Gender,
  type GoodDayPurpose,
} from '../core/lunar';
import { TU_VI_14_MAIN_STARS } from '../data/tuviStars';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { ZODIAC_CHIBI_SYMBOLS } from './VietnameseArt';

const PROFILE_STORAGE_KEY = 'lich-viet-user-profile-v1';

export interface SavedUserProfile {
  birthYear: number;
  gender: Gender;
}

export function loadSavedUserProfile(): SavedUserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return { birthYear: 1995, gender: 'male' };
    const parsed = JSON.parse(raw);
    const y = Number(parsed?.birthYear);
    const g = parsed?.gender === 'female' ? 'female' : 'male';
    return {
      birthYear: Number.isFinite(y) && y >= 1900 && y <= 2030 ? y : 1995,
      gender: g,
    };
  } catch {
    return { birthYear: 1995, gender: 'male' };
  }
}

export function saveUserProfile(profile: SavedUserProfile): void {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage error
  }
}

interface HoroscopeModalProps {
  defaultTargetYear: number;
  onOpenGoodDaysForAge: (birthYear: number, purpose?: GoodDayPurpose) => void;
  onClose: () => void;
}

const SAO_BADGE: Record<string, string> = {
  'dai-cat':
    'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200',
  cat: 'border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200',
  trung:
    'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200',
  hung: 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200',
};

const SAO_QUALITY_LABEL: Record<string, string> = {
  'dai-cat': 'Đại Cát Tinh',
  cat: 'Cát Tinh',
  trung: 'Trung Tinh',
  hung: 'Hung Tinh (Cần cẩn trọng)',
};

export function HoroscopeModal({
  defaultTargetYear,
  onOpenGoodDaysForAge,
  onClose,
}: HoroscopeModalProps) {
  useEscapeKey(onClose);

  const initial = useMemo(() => loadSavedUserProfile(), []);
  const [birthYear, setBirthYear] = useState<number>(initial.birthYear);
  const [gender, setGender] = useState<Gender>(initial.gender);
  const [targetYear, setTargetYear] = useState<number>(defaultTargetYear);

  useEffect(() => {
    saveUserProfile({ birthYear, gender });
  }, [birthYear, gender]);

  const profile = useMemo(
    () => getHoroscopeProfile(birthYear, gender, Math.max(birthYear, targetYear)),
    [birthYear, gender, targetYear],
  );

  const zodiacIcon = ZODIAC_CHIBI_SYMBOLS[profile.birthCanChi.chiIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Xem Tử Vi & Vận Hạn theo tuổi"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-3xl border border-amber-200 bg-white p-4 shadow-xl sm:p-5 dark:border-stone-800 dark:bg-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-amber-200/70 pb-2.5 dark:border-stone-800">
          <div className="flex min-w-0 items-center gap-2">
            <Sparkles className="h-5 w-5 shrink-0 text-red-700 dark:text-amber-400" />
            <h2 className="truncate text-base font-bold text-stone-900 sm:text-lg dark:text-stone-100">
              Tử Vi, Bản Mệnh &amp; Vận Hạn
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

        {/* Nội dung cuộn chung (gồm cả bộ chọn năm sinh trên mobile để không tốn diện tích cố định) */}
        <div className="mt-3 flex-1 space-y-3.5 overflow-y-auto pr-1">
          {/* Bộ chọn Năm sinh, Giới tính, Năm xem */}
          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-2.5 sm:p-3 dark:border-stone-800 dark:bg-stone-800/40">
            <label className="text-[11px] font-semibold text-stone-600 sm:text-xs dark:text-stone-300">
              Năm sinh (ÂL)
              <select
                value={birthYear}
                onChange={(e) => setBirthYear(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2 py-1.5 text-xs font-bold text-stone-900 sm:px-2.5 sm:text-sm dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
              >
                {Array.from({ length: 111 }, (_, i) => 2030 - i).map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-[11px] font-semibold text-stone-600 sm:text-xs dark:text-stone-300">
              Giới tính
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2 py-1.5 text-xs font-bold text-stone-900 sm:px-2.5 sm:text-sm dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
              >
                <option value="male">Nam mạng</option>
                <option value="female">Nữ mạng</option>
              </select>
            </label>

            <label className="text-[11px] font-semibold text-stone-600 sm:text-xs dark:text-stone-300">
              Năm xem hạn
              <select
                value={targetYear}
                onChange={(e) => setTargetYear(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-2 py-1.5 text-xs font-bold text-stone-900 sm:px-2.5 sm:text-sm dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
              >
                {Array.from({ length: 21 }, (_, i) => 2020 + i).map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {/* 1. Tổng quan Bản Mệnh */}
          <div className="rounded-2xl border border-red-200 bg-gradient-to-br from-red-50/90 to-amber-50/80 p-4 dark:border-red-900/50 dark:from-red-950/40 dark:to-amber-950/30">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-2xl shadow-xs dark:bg-stone-900">
                  {zodiacIcon}
                </span>
                <div>
                  <div className="text-base font-extrabold text-red-900 dark:text-amber-100">
                    Tuổi {profile.birthCanChi.label} ({profile.birthYear}) ·{' '}
                    {gender === 'male' ? 'Nam' : 'Nữ'}
                  </div>
                  <div className="text-xs font-medium text-stone-600 dark:text-stone-300">
                    Mệnh <strong>{profile.napAm}</strong> ({profile.element}) ·{' '}
                    <strong>{profile.lunarAge} tuổi mụ</strong> năm {profile.targetYear}
                  </div>
                </div>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-red-800 shadow-2xs dark:bg-stone-900 dark:text-amber-300">
                Cung {profile.batTrach.cung} · {profile.batTrach.group}
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-stone-700 dark:text-stone-200">
              {profile.overallSummary}
            </p>

            <div className="mt-2.5 flex flex-wrap gap-2 text-[11px]">
              <span className="rounded-lg bg-emerald-100/90 px-2 py-0.5 font-semibold text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200">
                Tuổi hợp: {profile.compatibleAges.join(', ')}
              </span>
              <span className="rounded-lg bg-rose-100/90 px-2 py-0.5 font-semibold text-rose-900 dark:bg-rose-950/70 dark:text-rose-200">
                Tuổi xung/hại: {profile.conflictingAges.join(', ')}
              </span>
              <span className="rounded-lg bg-white/90 px-2 py-0.5 font-semibold text-stone-700 dark:bg-stone-900 dark:text-stone-300">
                Với năm {profile.targetCanChi.label}: {profile.yearRelation.label}
              </span>
            </div>
          </div>

          {/* 2. Sao Chiếu Mệnh (Cửu Diệu) */}
          <div className="rounded-2xl border border-amber-200/80 bg-white p-3.5 dark:border-stone-800 dark:bg-stone-900/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                <User className="h-3.5 w-3.5 text-amber-600" />
                Sao Chiếu Mệnh năm {profile.targetYear} (Cửu Diệu)
              </div>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                  SAO_BADGE[profile.saoChieuMenh.quality]
                }`}
              >
                Sao {profile.saoChieuMenh.name} ·{' '}
                {SAO_QUALITY_LABEL[profile.saoChieuMenh.quality]}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
              {profile.saoChieuMenh.summary}
            </p>
            <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-stone-600 dark:text-stone-400">
              <span>
                <strong className="text-emerald-700 dark:text-emerald-400">
                  Tháng tốt:
                </strong>{' '}
                {profile.saoChieuMenh.goodMonths}
              </span>
              <span>
                <strong className="text-rose-700 dark:text-rose-400">
                  Tháng lưu ý:
                </strong>{' '}
                {profile.saoChieuMenh.cautionMonths}
              </span>
            </div>
          </div>

          {/* 3. Hạn Tam Tai - Kim Lâu - Hoang Ốc */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div
              className={`rounded-2xl border p-3 text-xs ${
                profile.tamTai.isTamTai
                  ? 'border-rose-200 bg-rose-50/70 dark:border-rose-900/50 dark:bg-rose-950/30'
                  : 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/50 dark:bg-emerald-950/30'
              }`}
            >
              <div className="flex items-center justify-between font-bold">
                <span>Tam Tai</span>
                {profile.tamTai.isTamTai ? (
                  <ShieldAlert className="h-4 w-4 text-rose-600" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                )}
              </div>
              <div className="mt-1 font-semibold text-stone-900 dark:text-stone-100">
                {profile.tamTai.isTamTai
                  ? `Phạm · ${profile.tamTai.stage}`
                  : 'Không phạm'}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-stone-600 dark:text-stone-300">
                {profile.tamTai.note}
              </p>
            </div>

            <div
              className={`rounded-2xl border p-3 text-xs ${
                profile.kimLau.isKimLau
                  ? 'border-amber-300 bg-amber-50/70 dark:border-amber-900/50 dark:bg-amber-950/30'
                  : 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/50 dark:bg-emerald-950/30'
              }`}
            >
              <div className="flex items-center justify-between font-bold">
                <span>Kim Lâu</span>
                {profile.kimLau.isKimLau ? (
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                )}
              </div>
              <div className="mt-1 font-semibold text-stone-900 dark:text-stone-100">
                {profile.kimLau.isKimLau ? profile.kimLau.kind : 'Không phạm'}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-stone-600 dark:text-stone-300">
                {profile.kimLau.note}
              </p>
            </div>

            <div
              className={`rounded-2xl border p-3 text-xs ${
                !profile.hoangOc.isGood
                  ? 'border-amber-300 bg-amber-50/70 dark:border-amber-900/50 dark:bg-amber-950/30'
                  : 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/50 dark:bg-emerald-950/30'
              }`}
            >
              <div className="flex items-center justify-between font-bold">
                <span>Hoang Ốc</span>
                {!profile.hoangOc.isGood ? (
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                )}
              </div>
              <div className="mt-1 font-semibold text-stone-900 dark:text-stone-100">
                {profile.hoangOc.name} ({profile.hoangOc.isGood ? 'Tốt' : 'Phạm'})
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-stone-600 dark:text-stone-300">
                {profile.hoangOc.note}
              </p>
            </div>
          </div>

          {/* 4. Hướng Bát Trạch (Nhà cửa / Bàn làm việc / Xuất hành) */}
          <div className="rounded-2xl border border-amber-200/80 bg-white p-3.5 dark:border-stone-800 dark:bg-stone-900/70">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
              <Compass className="h-3.5 w-3.5 text-red-600 dark:text-amber-400" />
              Hướng phong thủy Bát Trạch — Cung {profile.batTrach.cung} (
              {profile.batTrach.element})
            </div>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-emerald-50/70 p-2.5 dark:bg-emerald-950/30">
                <div className="font-bold text-emerald-800 dark:text-emerald-300">
                  4 Hướng Tốt ({profile.batTrach.group})
                </div>
                <ul className="mt-1 space-y-0.5 text-stone-700 dark:text-stone-300">
                  <li>
                    <strong>Sinh Khí (Tài lộc):</strong>{' '}
                    {profile.batTrach.goodDirections.sinhKhi}
                  </li>
                  <li>
                    <strong>Thiên Y (Sức khỏe):</strong>{' '}
                    {profile.batTrach.goodDirections.thienY}
                  </li>
                  <li>
                    <strong>Diên Niên (Gia đạo):</strong>{' '}
                    {profile.batTrach.goodDirections.dienNien}
                  </li>
                  <li>
                    <strong>Phục Vị (Bình an):</strong>{' '}
                    {profile.batTrach.goodDirections.phucVi}
                  </li>
                </ul>
              </div>
              <div className="rounded-xl bg-stone-100/80 p-2.5 dark:bg-stone-800/60">
                <div className="font-bold text-stone-700 dark:text-stone-300">
                  4 Hướng Cần Tránh
                </div>
                <ul className="mt-1 space-y-0.5 text-stone-600 dark:text-stone-400">
                  <li>
                    <strong>Tuyệt Mệnh:</strong>{' '}
                    {profile.batTrach.badDirections.tuyetMenh}
                  </li>
                  <li>
                    <strong>Ngũ Quỷ:</strong>{' '}
                    {profile.batTrach.badDirections.nguQuy}
                  </li>
                  <li>
                    <strong>Lục Sát:</strong>{' '}
                    {profile.batTrach.badDirections.lucSat}
                  </li>
                  <li>
                    <strong>Họa Hại:</strong>{' '}
                    {profile.batTrach.badDirections.hoaHai}
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* 5. Thư viện 14 Chính Tinh trong Tử Vi Đẩu Số */}
          <details className="rounded-2xl border border-amber-200/80 bg-white p-3.5 dark:border-stone-800 dark:bg-stone-900/70">
            <summary className="cursor-pointer text-xs font-bold uppercase tracking-wider text-red-800 dark:text-amber-300">
              📚 Thư viện Tử Vi — Hệ thống 14 Chính Tinh (nhấn để xem)
            </summary>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {TU_VI_14_MAIN_STARS.map((star) => (
                <div
                  key={star.name}
                  className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-2.5 text-xs dark:border-stone-800 dark:bg-stone-800/40"
                >
                  <div className="flex items-center justify-between font-bold text-stone-900 dark:text-stone-100">
                    <span>Sao {star.name}</span>
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-900 dark:bg-amber-900/50 dark:text-amber-200">
                      {star.element} · {star.group}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold text-red-700 dark:text-amber-300">
                    {star.role}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-stone-600 dark:text-stone-300">
                    {star.meaning}
                  </p>
                </div>
              ))}
            </div>
          </details>
        </div>

        {/* Footer CTA */}
        <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-stone-100 pt-3 dark:border-stone-800">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenGoodDaysForAge(birthYear, 'xuat-hanh');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
          >
            <Compass className="h-4 w-4" />
            Xem ngày xuất hành tuổi {profile.birthCanChi.label}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenGoodDaysForAge(birthYear, 'all');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-700 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-red-800"
          >
            <CalendarCheck2 className="h-4 w-4" />
            Tìm ngày đẹp hợp tuổi {birthYear}
          </button>
        </div>
      </div>
    </div>
  );
}
