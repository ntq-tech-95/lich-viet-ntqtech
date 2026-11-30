/// <reference types="vite/client" />

interface LichVietDesktopBridge {
  setTrayTooltip: (tooltip: string) => void;
  showNotification: (title: string, body: string) => void;
}

declare global {
  interface Window {
    lichVietDesktop?: LichVietDesktopBridge;
  }
}

export {};
