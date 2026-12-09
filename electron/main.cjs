const {
  app,
  BrowserWindow,
  ipcMain,
  Menu,
  nativeImage,
  Notification,
  screen,
  shell,
  Tray,
} = require('electron');
const fs = require('fs');
const https = require('https');
const path = require('path');

let mainWindow = null;
let widgetWindow = null;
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

function createWidgetWindow() {
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    widgetWindow.show();
    return;
  }

  const { width: workWidth } = screen.getPrimaryDisplay().workAreaSize;
  widgetWindow = new BrowserWindow({
    width: 288,
    height: 368,
    x: Math.max(20, workWidth - 312),
    y: 28,
    frame: false,
    transparent: true,
    resizable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    hasShadow: false,
    icon: resolveIconPath(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    widgetWindow.loadURL(`${process.env.VITE_DEV_SERVER_URL}#/widget`);
  } else {
    widgetWindow.loadFile(path.join(__dirname, '../dist/index.html'), {
      hash: '/widget',
    });
  }

  widgetWindow.on('closed', () => {
    widgetWindow = null;
  });
}

function toggleWidgetWindow() {
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    if (widgetWindow.isVisible()) {
      widgetWindow.hide();
    } else {
      widgetWindow.show();
    }
  } else {
    createWidgetWindow();
  }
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
    {
      label: 'Hiện / Ẩn Mini Widget Desktop',
      click: () => toggleWidgetWindow(),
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

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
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

ipcMain.on('widget:toggle', () => {
  toggleWidgetWindow();
});

ipcMain.on('widget:hide', () => {
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    widgetWindow.hide();
  }
});

ipcMain.on('widget:set-pinned', (_event, pinned) => {
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    widgetWindow.setAlwaysOnTop(Boolean(pinned));
  }
});

ipcMain.on('widget:open-main', () => {
  showAndFocusWindow();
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

function downloadFileWithRedirects(url, destPath, onProgress, redirectsLeft = 5) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      { headers: { 'User-Agent': 'LichViet-NTQTECH-Updater' } },
      (res) => {
        if (
          res.statusCode &&
          [301, 302, 303, 307, 308].includes(res.statusCode) &&
          res.headers.location
        ) {
          res.resume();
          if (redirectsLeft <= 0) {
            reject(new Error('Quá nhiều lượt chuyển hướng khi tải bản cập nhật.'));
            return;
          }
          downloadFileWithRedirects(
            res.headers.location,
            destPath,
            onProgress,
            redirectsLeft - 1,
          ).then(resolve, reject);
          return;
        }

        if (res.statusCode !== 200) {
          res.resume();
          reject(new Error(`Máy chủ trả về mã lỗi HTTP ${res.statusCode}`));
          return;
        }

        const totalBytes = Number(res.headers['content-length'] || 0);
        let downloaded = 0;
        const fileStream = fs.createWriteStream(destPath);

        res.on('data', (chunk) => {
          downloaded += chunk.length;
          if (totalBytes > 0) {
            onProgress(Math.min(100, Math.round((downloaded / totalBytes) * 100)));
          }
        });

        res.pipe(fileStream);
        fileStream.on('finish', () => {
          fileStream.close(() => resolve());
        });
        fileStream.on('error', (err) => {
          fs.unlink(destPath, () => {});
          reject(err);
        });
      },
    );

    req.on('error', reject);
  });
}

ipcMain.handle('update:download-and-install', async (_event, payload) => {
  try {
    const downloadUrl = payload?.downloadUrl;
    const rawFileName = payload?.fileName;
    if (
      typeof downloadUrl !== 'string' ||
      !downloadUrl.startsWith('https://github.com/ntq-tech-95/lich-viet-ntqtech/')
    ) {
      return { ok: false, message: 'Đường dẫn tải bản cập nhật không hợp lệ.' };
    }

    const safeName = path.basename(
      typeof rawFileName === 'string' && rawFileName.trim()
        ? rawFileName
        : 'Lich-Viet-Update.exe',
    );
    const destPath = path.join(app.getPath('temp'), safeName);

    const sendProgress = (stage, percent, message) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('update:progress', { stage, percent, message });
      }
    };

    sendProgress('downloading', 0, `Đang tải ${safeName}...`);
    await downloadFileWithRedirects(downloadUrl, destPath, (percent) => {
      sendProgress('downloading', percent, `Đang tải bản cập nhật... ${percent}%`);
    });

    sendProgress('installing', 100, 'Tải xong! Đang mở trình cài đặt bản mới...');
    const openErr = await shell.openPath(destPath);
    if (openErr) {
      return { ok: false, message: `Không thể mở bộ cài đặt: ${openErr}` };
    }

    // Tự thoát bản cũ sau 1 giây để bộ cài đặt Windows ghi đè mượt mà
    setTimeout(() => {
      isQuitting = true;
      app.quit();
    }, 1000);

    return { ok: true, message: 'Đang khởi chạy trình cài đặt bản mới...' };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Lỗi tải bản cập nhật.',
    };
  }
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
