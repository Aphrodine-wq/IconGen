import { app, BrowserWindow, ipcMain } from 'electron';
import { autoUpdater } from 'electron-updater';
import path from 'path';
import { HuggingFaceEngine } from './ai/HuggingFaceEngine';
import { ExportManager } from './utils/ExportManager';
import { UpscaleEngine } from './ai/UpscaleEngine';
import { ModelManager } from './ai/ModelManager';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) {
  app.quit();
}

const isDev = process.env.NODE_ENV === 'development';

let mainWindow: BrowserWindow | null = null;
let splashWindow: BrowserWindow | null = null;
const aiEngine = new HuggingFaceEngine();
const exportManager = new ExportManager();
const upscaleEngine = new UpscaleEngine();
const modelManager = new ModelManager();

const createSplash = () => {
  splashWindow = new BrowserWindow({
    width: 400,
    height: 300,
    transparent: false, // Set to true if you want rounded corners on Windows without frame
    frame: false,
    alwaysOnTop: true,
    center: true,
    resizable: false,
    movable: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  splashWindow.loadFile(path.join(__dirname, 'splash.html'));
};

const createWindow = () => {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 768,
    titleBarStyle: 'hidden', // For custom title bar / iOS feel
    trafficLightPosition: { x: 15, y: 15 }, // macOS specific
    show: false, // Don't show until ready
    backgroundColor: '#000000', // Match splash bg
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  // In production, the web app is served from the dist folder
  // In development, we load from the Vite dev server

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    // Open DevTools in production to debug white screen
    mainWindow.webContents.openDevTools();
  }

  // Wait for React to be ready
  mainWindow.once('ready-to-show', () => {
    // Small artificial delay to let the splash screen "breathe" (optional)
    setTimeout(() => {
        splashWindow?.destroy();
        mainWindow?.show();
        
        // Check for updates in production
        if (!isDev) {
            autoUpdater.checkForUpdatesAndNotify();
        }
    }, 1500);
  });
};

function setupAutoUpdater() {
    autoUpdater.on('checking-for-update', () => {
        mainWindow?.webContents.send('fromMain', { type: 'UPDATE_STATUS', payload: { status: 'checking' } });
    });
    autoUpdater.on('update-available', () => {
        mainWindow?.webContents.send('fromMain', { type: 'UPDATE_STATUS', payload: { status: 'available' } });
    });
    autoUpdater.on('update-not-available', () => {
        mainWindow?.webContents.send('fromMain', { type: 'UPDATE_STATUS', payload: { status: 'not-available' } });
    });
    autoUpdater.on('update-downloaded', () => {
        mainWindow?.webContents.send('fromMain', { type: 'UPDATE_STATUS', payload: { status: 'downloaded' } });
    });
    autoUpdater.on('error', (err) => {
        mainWindow?.webContents.send('fromMain', { type: 'UPDATE_STATUS', payload: { status: 'error', error: err.message } });
    });
}

// Setup IPC Handlers
function setupIpc() {
  ipcMain.on('toMain', async (event, { type, payload }) => {
    switch (type) {
      case 'GENERATE_ICON':
        try {
          // Send "starting" progress
          mainWindow?.webContents.send('fromMain', { type: 'GENERATION_PROGRESS', payload: { progress: 10, step: 'Initializing FLUX...' } });
          
          const result = await aiEngine.generateIcon(payload.prompt);
          
          mainWindow?.webContents.send('fromMain', { type: 'GENERATION_PROGRESS', payload: { progress: 100, step: 'Complete' } });
          mainWindow?.webContents.send('fromMain', { type: 'GENERATION_COMPLETE', payload: result });
        } catch (error: any) {
          mainWindow?.webContents.send('fromMain', { type: 'GENERATION_ERROR', payload: error.message });
        }
        break;

      case 'SAVE_SETTINGS':
        aiEngine.setToken(payload.hfToken);
        mainWindow?.webContents.send('fromMain', { type: 'SETTINGS_SAVED' });
        break;

      case 'GET_SETTINGS':
        mainWindow?.webContents.send('fromMain', { type: 'SETTINGS_LOADED', payload: { hfToken: aiEngine.getToken() } });
        break;

      case 'EXPORT_ASSETS':
        try {
            const path = await exportManager.exportAssets(payload.image);
            if (path) {
                mainWindow?.webContents.send('fromMain', { type: 'EXPORT_COMPLETE', payload: { path } });
            }
        } catch (error: any) {
            mainWindow?.webContents.send('fromMain', { type: 'EXPORT_ERROR', payload: error.message });
        }
        break;
        
      case 'CHECK_FOR_UPDATES':
        if (!isDev) {
            autoUpdater.checkForUpdates();
        }
        break;
        
      case 'RESTART_APP':
        autoUpdater.quitAndInstall();
        break;
        
      case 'GET_MODELS':
        mainWindow?.webContents.send('fromMain', { type: 'MODELS_LIST', payload: modelManager.getModels() });
        break;
        
      case 'DOWNLOAD_MODEL':
        try {
            await modelManager.downloadModel(payload.modelId, (progress) => {
                mainWindow?.webContents.send('fromMain', { type: 'MODEL_DOWNLOAD_PROGRESS', payload: { modelId: payload.modelId, progress } });
            });
            mainWindow?.webContents.send('fromMain', { type: 'MODEL_DOWNLOAD_COMPLETE', payload: { modelId: payload.modelId } });
        } catch (error: any) {
            mainWindow?.webContents.send('fromMain', { type: 'MODEL_ERROR', payload: error.message });
        }
        break;

      case 'UPSCALE_IMAGE':
        try {
            mainWindow?.webContents.send('fromMain', { type: 'GENERATION_PROGRESS', payload: { progress: 10, step: 'Initializing upscaler...' } });
            
            const upscaledResult = await upscaleEngine.upscale(payload.image);
            
            mainWindow?.webContents.send('fromMain', { type: 'GENERATION_PROGRESS', payload: { progress: 100, step: 'Complete' } });
            mainWindow?.webContents.send('fromMain', { type: 'UPSCALE_COMPLETE', payload: upscaledResult });
        } catch (error: any) {
            mainWindow?.webContents.send('fromMain', { type: 'GENERATION_ERROR', payload: error.message });
        }
        break;
    }
  });
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
app.whenReady().then(() => {
  setupIpc();
  setupAutoUpdater();
  createSplash();
  createWindow();

  app.on('activate', () => {
    // On OS X it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
