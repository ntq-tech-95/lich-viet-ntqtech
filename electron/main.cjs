const {
  app,
  BrowserWindow,
  ipcMain,
  Menu,
  nativeImage,
  Notification,
  Tray,
} = require('electron');
const fs = require('fs');
const path = require('path');

let mainWindow = null;
let tray = null;
let isQuitting = false;

if (process.platform === 'win32') {
  app.setAppUserModelId('vn.ntqtech.lichviet');
}

function resolveIconPath() {
  const candidates = [
    path.join(__dirname, '../dist/icons/icon-192.png'),
    path.join(__dirname, '../dist/icons/icon-512.png'),
    path.join(__dirname, '../public/icons/icon-192.png'),
    path.join(__dirname, '../public/icons/icon-512.png'),
  ];
  return candidates.find((p) => fs.existsSync(p));
}

function showAndFocusWindow() {
  if (!mainWindow) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}

function createTray() {
  const iconPath = resolveIconPath();
  if (!iconPath) return;

  const icon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });
  tray = new Tray(icon);
  tray.setToolTip('Lịch Việt — Âm Lịch Việt Nam | NTQ TECH');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Mở Lịch Việt',
      click: () => showAndFocusWindow(),
    },
    { type: 'separator' },
    {
      label: 'Thoát hoàn toàn',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);
  tray.on('click', () => {
    if (!mainWindow) return;
    if (mainWindow.isVisible() && mainWindow.isFocused()) {
      mainWindow.hide();
    } else {
      showAndFocusWindow();
    }
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1220,
    height: 840,
    minWidth: 380,
    minHeight: 620,
    title: 'Lịch Việt — Âm Lịch Việt Nam | NTQ TECH',
    icon: resolveIconPath(),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('close', (event) => {
    if (!isQuitting && tray) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.on('tray:set-tooltip', (_event, tooltip) => {
  if (tray && typeof tooltip === 'string' && tooltip.trim().length > 0) {
    tray.setToolTip(tooltip);
  }
});

ipcMain.on('desktop:notify', (_event, payload) => {
  if (!Notification.isSupported() || !payload) return;
  const title = typeof payload.title === 'string' ? payload.title : 'Lịch Việt';
  const body = typeof payload.body === 'string' ? payload.body : '';
  const n = new Notification({
    title,
    body,
    icon: resolveIconPath(),
  });
  n.on('click', () => showAndFocusWindow());
  n.show();
});

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    showAndFocusWindow();
  });

  app.on('before-quit', () => {
    isQuitting = true;
  });

  app.whenReady().then(() => {
    createWindow();
    createTray();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      } else {
        showAndFocusWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin' && isQuitting) {
      app.quit();
    }
  });
}
