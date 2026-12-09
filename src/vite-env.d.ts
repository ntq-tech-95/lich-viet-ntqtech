/// <reference types="vite/client" />

export interface DesktopUpdateProgress {
  stage: 'downloading' | 'installing' | 'error';
  percent?: number;
  message: string;
}

interface LichVietDesktopBridge {
  platform: string;
  setTrayTooltip: (tooltip: string) => void;
  showNotification: (title: string, body: string) => void;
  toggleWidget?: () => void;
  hideWidget?: () => void;
  setWidgetPinned?: (pinned: boolean) => void;
  openMainWindow?: () => void;
  downloadAndInstallUpdate: (
    downloadUrl: string,
    fileName: string,
  ) => Promise<{ ok: boolean; message: string }>;
  onUpdateProgress: (callback: (progress: DesktopUpdateProgress) => void) => () => void;
}

declare global {
  const __APP_VERSION__: string;
  interface Window {
    lichVietDesktop?: LichVietDesktopBridge;
  }
}

export {};
