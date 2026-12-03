const { contextBridge, ipcRenderer } = require('electron');

// Cầu nối an toàn giữa giao diện React và Electron Main Process (System Tray, Thông báo Desktop & Tự cập nhật)
contextBridge.exposeInMainWorld('lichVietDesktop', {
  platform: process.platform,
  setTrayTooltip: (tooltip) => {
    ipcRenderer.send('tray:set-tooltip', tooltip);
  },
  showNotification: (title, body) => {
    ipcRenderer.send('desktop:notify', { title, body });
  },
  downloadAndInstallUpdate: (downloadUrl, fileName) =>
    ipcRenderer.invoke('update:download-and-install', { downloadUrl, fileName }),
  onUpdateProgress: (callback) => {
    const handler = (_event, progress) => callback(progress);
    ipcRenderer.on('update:progress', handler);
    return () => ipcRenderer.removeListener('update:progress', handler);
  },
});
