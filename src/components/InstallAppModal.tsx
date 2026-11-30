import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Monitor,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useEscapeKey } from '../hooks/useEscapeKey';

interface InstallAppModalProps {
  canPromptInstall: boolean;
  onPromptInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  onClose: () => void;
}

const GITHUB_RELEASES_URL =
  'https://github.com/ntq-tech-95/lich-viet-ntqtech/releases';
const WEB_APP_URL = 'https://lichviet-ntqtech.pages.dev/';

export function InstallAppModal({
  canPromptInstall,
  onPromptInstall,
  onClose,
}: InstallAppModalProps) {
  useEscapeKey(onClose);

  const [installNotice, setInstallNotice] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleInstallPwa = async () => {
    const outcome = await onPromptInstall();
    if (outcome === 'accepted') {
      setInstallNotice('Đã cài đặt Lịch Việt lên thiết bị của bạn!');
    } else if (outcome === 'dismissed') {
      setInstallNotice('Bạn có thể cài đặt lại bất cứ lúc nào từ nút Cài app.');
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(WEB_APP_URL);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Bỏ qua nếu trình duyệt không hỗ trợ clipboard
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cài đặt ứng dụng Lịch Việt miễn phí"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-lg flex-col rounded-3xl border border-amber-200 bg-white p-5 shadow-xl dark:border-stone-800 dark:bg-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Download className="h-5 w-5 text-red-700 dark:text-amber-400" />
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">
              Cài đặt Lịch Việt (Miễn phí)
            </h2>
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

        <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
          Hoạt động 100% offline, không quảng cáo, không cần tài khoản.
        </p>

        <div className="mt-4 space-y-3 overflow-y-auto pr-1">
          {/* 1. Cài PWA 1 chạm trên Chrome / Edge */}
          <div className="rounded-2xl border border-red-200 bg-gradient-to-br from-red-50/90 to-amber-50/80 p-3.5 dark:border-red-900/50 dark:from-red-950/40 dark:to-amber-950/30">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-red-900 dark:text-amber-200">
                <Smartphone className="h-4 w-4 text-red-700 dark:text-amber-400" />
                Cài nhanh ra màn hình chính (Android / PC)
              </div>
            </div>
            <p className="mt-1 text-xs text-stone-600 dark:text-stone-300">
              Cài trực tiếp từ trình duyệt Chrome/Edge mà không cần tải file hay qua kho ứng dụng.
            </p>
            {canPromptInstall ? (
              <button
                type="button"
                onClick={handleInstallPwa}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-red-700 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-red-800"
              >
                <Download className="h-4 w-4" />
                Cài đặt ngay (1 chạm)
              </button>
            ) : (
              <p className="mt-2 rounded-xl bg-white/80 px-3 py-2 text-[11px] text-stone-600 dark:bg-stone-900/70 dark:text-stone-300">
                Trên Chrome/Edge: nhấn biểu tượng <strong>⋮</strong> (hoặc nút cài đặt trên thanh địa chỉ) → chọn <strong>Cài đặt ứng dụng / Thêm vào màn hình chính</strong>.
              </p>
            )}
            {installNotice && (
              <p className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                {installNotice}
              </p>
            )}
          </div>

          {/* 2. Hướng dẫn iPhone / iPad (Safari) */}
          <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-3.5 dark:border-stone-800 dark:bg-stone-800/40">
            <div className="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-stone-100">
              <Share2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Cài trên iPhone / iPad (Safari)
            </div>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-xs text-stone-600 dark:text-stone-300">
              <li>
                Mở trang này bằng trình duyệt <strong>Safari</strong>.
              </li>
              <li>
                Nhấn nút <strong>Chia sẻ (Share)</strong> ở cạnh dưới màn hình.
              </li>
              <li>
                Chọn <strong>Thêm vào Màn hình chính (Add to Home Screen)</strong> → <strong>Thêm</strong>.
              </li>
            </ol>
          </div>

          {/* 3. Tải file cài đặt Android APK & Windows EXE */}
          <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-3.5 dark:border-stone-800 dark:bg-stone-800/40">
            <div className="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-stone-100">
              <Monitor className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Tải bản cài đặt trực tiếp (Android .apk & Windows .exe)
            </div>
            <p className="mt-1 text-xs text-stone-600 dark:text-stone-300">
              Bản Android APK có nhắc lịch đẩy tự động kể cả khi tắt app; bản Windows chạy khay hệ thống (System Tray).
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <a
                href={GITHUB_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-stone-800 dark:bg-amber-600 dark:hover:bg-amber-700"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Mở trang tải về (GitHub Releases)
              </a>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
              >
                {copiedLink ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedLink ? 'Đã chép link web' : 'Chép link chia sẻ'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
