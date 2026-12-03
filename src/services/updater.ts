import { Capacitor } from '@capacitor/core';

export const APP_VERSION: string =
  typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.4.0';

const LATEST_RELEASE_API =
  'https://api.github.com/repos/ntq-tech-95/lich-viet-ntqtech/releases/latest';
const RELEASES_PAGE_URL =
  'https://github.com/ntq-tech-95/lich-viet-ntqtech/releases';

export interface ReleaseAsset {
  name: string;
  browser_download_url: string;
  size: number;
}

export interface UpdateCheckResult {
  currentVersion: string;
  latestVersion: string;
  hasUpdate: boolean;
  releaseUrl: string;
  releaseNotes: string;
  platform: 'windows' | 'macos' | 'android' | 'ios' | 'web';
  downloadAsset: ReleaseAsset | null;
}

/**
 * So sánh 2 chuỗi phiên bản SemVer (vd: "1.4.0" vs "1.3.2").
 * Trả về > 0 nếu a > b, 0 nếu bằng, < 0 nếu a < b.
 */
export function compareSemver(a: string, b: string): number {
  const clean = (v: string) =>
    v
      .trim()
      .replace(/^v/i, '')
      .split('-')[0]
      .split('.')
      .map((n) => Number.parseInt(n, 10) || 0);
  const pa = clean(a);
  const pb = clean(b);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export function detectRuntimePlatform(): UpdateCheckResult['platform'] {
  if (typeof window !== 'undefined' && window.lichVietDesktop) {
    return window.lichVietDesktop.platform === 'darwin' ? 'macos' : 'windows';
  }
  if (Capacitor.isNativePlatform()) {
    return Capacitor.getPlatform() === 'ios' ? 'ios' : 'android';
  }
  return 'web';
}

export function pickAssetForPlatform(
  assets: ReleaseAsset[],
  platform: UpdateCheckResult['platform'],
): ReleaseAsset | null {
  if (platform === 'windows') {
    return (
      assets.find((a) => /setup.*\.exe$/i.test(a.name)) ??
      assets.find((a) => /\.exe$/i.test(a.name)) ??
      null
    );
  }
  if (platform === 'macos') {
    return assets.find((a) => /\.dmg$/i.test(a.name)) ?? null;
  }
  if (platform === 'android') {
    return assets.find((a) => /\.apk$/i.test(a.name)) ?? null;
  }
  return null;
}

/**
 * Kiểm tra phiên bản mới nhất trên GitHub Releases.
 */
export async function checkForAppUpdate(): Promise<UpdateCheckResult> {
  const platform = detectRuntimePlatform();
  const res = await fetch(LATEST_RELEASE_API, {
    headers: { Accept: 'application/vnd.github+json' },
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(
      `Không thể kết nối máy chủ cập nhật (HTTP ${res.status}). Vui lòng kiểm tra mạng.`,
    );
  }

  const data = (await res.json()) as {
    tag_name?: string;
    html_url?: string;
    body?: string;
    assets?: ReleaseAsset[];
  };

  const latestVersion = (data.tag_name ?? APP_VERSION).replace(/^v/i, '');
  const assets = Array.isArray(data.assets) ? data.assets : [];
  const hasUpdate = compareSemver(latestVersion, APP_VERSION) > 0;

  return {
    currentVersion: APP_VERSION,
    latestVersion,
    hasUpdate,
    releaseUrl: data.html_url ?? RELEASES_PAGE_URL,
    releaseNotes: (data.body ?? '').trim(),
    platform,
    downloadAsset: pickAssetForPlatform(assets, platform),
  };
}

/**
 * Tự động cập nhật Web/PWA: làm mới Service Worker, xóa cache cũ và tải lại trang.
 */
export async function applyWebPwaUpdate(): Promise<void> {
  if ('serviceWorker' in navigator) {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      regs.map(async (reg) => {
        try {
          await reg.update();
        } catch {
          // Bỏ qua lỗi khi không có SW
        }
      }),
    );
  }
  if ('caches' in window) {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
  }
  window.location.reload();
}
