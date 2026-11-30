const { contextBridge, ipcRenderer } = require('electron');

// Cầu nối an toàn giữa giao diện React và Electron Main Process (System Tray & Thông báo Desktop)
contextBridge.exposeInMainWorld('lichVietDesktop', {
  setTrayTooltip: (tooltip) => {
    ipcRenderer.send('tray:set-tooltip', tooltip);
  },
  showNotification: (title, body) => {
    ipcRenderer.send('desktop:notify', { title, body });
  },
});
