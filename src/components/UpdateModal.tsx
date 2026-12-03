import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useEscapeKey } from '../hooks/useEscapeKey';
import {
  APP_VERSION,
  applyWebPwaUpdate,
  checkForAppUpdate,
  type UpdateCheckResult,
} from '../services/updater';

interface UpdateModalProps {
  onClose: () => void;
}

type UpdateState =
  | { phase: 'checking' }
  | { phase: 'up-to-date'; info: UpdateCheckResult }
  | {
      phase: 'updating';
      info: UpdateCheckResult;
      percent?: number;
      statusText: string;
    }
  | { phase: 'done'; info: UpdateCheckResult; statusText: string }
  | { phase: 'error'; message: string; info?: UpdateCheckResult };

export function UpdateModal({ onClose }: UpdateModalProps) {
  useEscapeKey(onClose);

  const [state, setState] = useState<UpdateState>({ phase: 'checking' });

  const runCheckAndAutoUpdate = useCallback(async () => {
    setState({ phase: 'checking' });
    try {
      const info = await checkForAppUpdate();
      if (!info.hasUpdate) {
        setState({ phase: 'up-to-date', info });
        return;
      }

      // Có phiên bản mới -> tự động cập nhật theo nền tảng
      if (
        (info.platform === 'windows' || info.platform === 'macos') &&
        window.lichVietDesktop &&
        info.downloadAsset
      ) {
        setState({
          phase: 'updating',
          info,
          percent: 0,
          statusText: `Tìm thấy v${info.latestVersion}! Đang tự động tải ${info.downloadAsset.name}...`,
        });

        const res = await window.lichVietDesktop.downloadAndInstallUpdate(
          info.downloadAsset.browser_download_url,
          info.downloadAsset.name,
        );
        if (res.ok) {
          setState({ phase: 'done', info, statusText: res.message });
        } else {
          setState({ phase: 'error', message: res.message, info });
        }
        return;
      }

      if (info.platform === 'android' && info.downloadAsset) {
        setState({
          phase: 'updating',
          info,
          statusText: `Tìm thấy v${info.latestVersion}! Đang mở tải tệp cài đặt Android (${info.downloadAsset.name})...`,
        });
        window.open(info.downloadAsset.browser_download_url, '_blank', 'noopener,noreferrer');
        setState({
          phase: 'done',
          info,
          statusText: `Đã bắt đầu tải ${info.downloadAsset.name}. Mở tệp vừa tải xuống để cập nhật lên v${info.latestVersion}.`,
        });
        return;
      }

      if (info.platform === 'web') {
        setState({
          phase: 'updating',
          info,
          statusText: `Tìm thấy v${info.latestVersion}! Đang tự động làm mới bộ nhớ đệm và tải phiên bản mới...`,
        });
        window.setTimeout(() => {
          applyWebPwaUpdate().catch(() => window.location.reload());
        }, 1200);
        return;
      }

      // Fallback nếu chưa có file nhị phân tương ứng trong release
      setState({
        phase: 'done',
        info,
        statusText: `Đã có phiên bản v${info.latestVersion}. Bạn có thể tải trực tiếp trên trang GitHub Releases.`,
      });
    } catch (err) {
      setState({
        phase: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Không thể kiểm tra cập nhật lúc này.',
      });
    }
  }, []);

  // Lắng nghe tiến trình tải % từ Electron Main Process
  useEffect(() => {
    if (!window.lichVietDesktop?.onUpdateProgress) return;
    return window.lichVietDesktop.onUpdateProgress((progress) => {
      setState((prev) => {
        if (prev.phase !== 'updating') return prev;
        return {
          ...prev,
          percent: progress.percent,
          statusText: progress.message,
        };
      });
    });
  }, []);

  // Tự động kiểm tra ngay khi mở hộp thoại
  useEffect(() => {
    runCheckAndAutoUpdate();
  }, [runCheckAndAutoUpdate]);

  const releaseInfo =
    state.phase === 'up-to-date' ||
    state.phase === 'updating' ||
    state.phase === 'done'
      ? state.info
      : state.phase === 'error'
        ? state.info
        : undefined;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Kiểm tra và tự động cập nhật Lịch Việt"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-amber-200 bg-white p-5 shadow-xl dark:border-stone-800 dark:bg-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5 text-red-700 dark:text-amber-400" />
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">
              Kiểm tra cập nhật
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

        <div className="mt-1 text-xs text-stone-500 dark:text-stone-400">
          Phiên bản hiện tại: <strong className="text-stone-800 dark:text-stone-200">v{APP_VERSION}</strong>
        </div>

        <div className="mt-4">
          {state.phase === 'checking' && (
            <div className="flex items-center gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4 text-sm text-stone-700 dark:border-stone-800 dark:bg-stone-800/50 dark:text-stone-200">
              <Loader2 className="h-5 w-5 animate-spin text-red-700 dark:text-amber-400" />
              <span>Đang kiểm tra phiên bản mới nhất...</span>
            </div>
          )}

          {state.phase === 'up-to-date' && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-800 dark:text-emerald-200">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                Bạn đang dùng phiên bản mới nhất!
              </div>
              <p className="mt-1 text-xs text-emerald-700/90 dark:text-emerald-300/80">
                Lịch Việt v{state.info.currentVersion} là bản phát hành mới nhất (máy chủ: v{state.info.latestVersion}).
              </p>
            </div>
          )}

          {state.phase === 'updating' && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-4 dark:border-amber-900/60 dark:bg-amber-950/30">
              <div className="flex items-center gap-2 text-sm font-bold text-red-800 dark:text-amber-200">
                <Sparkles className="h-5 w-5 shrink-0 animate-pulse" />
                Có phiên bản mới v{state.info.latestVersion}
              </div>
              <p className="mt-1.5 text-xs text-stone-700 dark:text-stone-200">
                {state.statusText}
              </p>
              {typeof state.percent === 'number' && (
                <div className="mt-3">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-amber-200 dark:bg-stone-800">
                    <div
                      style={{ width: `${state.percent}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-red-600 to-amber-500 transition-all duration-200"
                    />
                  </div>
                  <div className="mt-1 text-right text-[11px] font-bold text-stone-600 dark:text-stone-300">
                    {state.percent}%
                  </div>
                </div>
              )}
            </div>
          )}

          {state.phase === 'done' && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-800 dark:text-emerald-200">
                <Download className="h-5 w-5 shrink-0" />
                Sẵn sàng cập nhật v{state.info.latestVersion}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-700 dark:text-stone-200">
                {state.statusText}
              </p>
            </div>
          )}

          {state.phase === 'error' && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 dark:border-rose-900/50 dark:bg-rose-950/30">
              <div className="flex items-center gap-2 text-sm font-bold text-rose-800 dark:text-rose-200">
                <AlertCircle className="h-5 w-5 shrink-0" />
                Chưa thể tự cập nhật
              </div>
              <p className="mt-1 text-xs text-rose-700 dark:text-rose-300">
                {state.message}
              </p>
            </div>
          )}

          {releaseInfo?.hasUpdate && releaseInfo.releaseNotes && (
            <div className="mt-3 max-h-36 overflow-y-auto rounded-xl border border-stone-200 bg-stone-50/80 p-3 text-xs whitespace-pre-line text-stone-600 dark:border-stone-800 dark:bg-stone-800/40 dark:text-stone-300">
              {releaseInfo.releaseNotes}
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-stone-100 pt-3 dark:border-stone-800">
          {releaseInfo && (
            <a
              href={releaseInfo.releaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Trang tải về
            </a>
          )}
          <button
            type="button"
            disabled={state.phase === 'checking' || state.phase === 'updating'}
            onClick={runCheckAndAutoUpdate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-red-800 disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Kiểm tra lại
          </button>
        </div>
      </div>
    </div>
  );
}
