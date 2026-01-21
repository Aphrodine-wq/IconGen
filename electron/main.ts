import { app, BrowserWindow, ipcMain, shell, dialog } from 'electron';
import { autoUpdater } from 'electron-updater';
import path from 'path';
import Store from 'electron-store';
import { HuggingFaceEngine } from './ai/HuggingFaceEngine';
import { ExportManager } from './utils/ExportManager';
import { UpscaleEngine } from './ai/UpscaleEngine';
import { ModelManager } from './ai/ModelManager';
import { ModelRegistry } from './ai/ModelRegistry';
import { OllamaPromptEngine } from './ai/OllamaPromptEngine';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) {
  app.quit();
}

const isDev = process.env.NODE_ENV === 'development';

const store = new Store();
let mainWindow: BrowserWindow | null = null;
let splashWindow: BrowserWindow | null = null;
const aiEngine = new HuggingFaceEngine();
const exportManager = new ExportManager();
const upscaleEngine = new UpscaleEngine();
const modelManager = new ModelManager();
const modelRegistry = new ModelRegistry(store);
const ollamaEngine = new OllamaPromptEngine(store);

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

// Register protocol handler
if (process.defaultApp) {
  if (process.argv.length >= 2) {
    app.setAsDefaultProtocolClient('icongen', process.execPath, [path.resolve(process.argv[1])]);
  }
} else {
  app.setAsDefaultProtocolClient('icongen');
}

const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', (event, commandLine, workingDirectory) => {
    // Someone tried to run a second instance, we should focus our window.
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }

    // Handle Protocol on Windows/Linux
    const url = commandLine.find(arg => arg.startsWith('icongen://'));
    if (url) {
      handleDeepLink(url);
    }
  });

  // Create window, load the rest of the app, etc...
  app.whenReady().then(() => {
    setupIpc();
    setupAutoUpdater();
    createSplash();
    createWindow();

    // Check for deep link on startup (Windows/Linux)
    const url = process.argv.find(arg => arg.startsWith('icongen://'));
    if (url) {
      // slight delay to ensure window is ready
      setTimeout(() => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          handleDeepLink(url);
        }
      }, 3000);
    }
  });
}

// Handle Protocol on macOS
app.on('open-url', (event, url) => {
  event.preventDefault();
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
    handleDeepLink(url);
  } else {
    // deep link opened app, wait for window
    app.once('browser-window-created', () => {
      setTimeout(() => handleDeepLink(url), 2000);
    });
  }
});

function handleDeepLink(url: string) {
  try {
    console.log('Received deep link:', url);
    // Format: icongen://install-model?url=<url>&name=<name>&type=<type>
    const urlObj = new URL(url);
    if (urlObj.host === 'install-model') {
      const modelUrl = urlObj.searchParams.get('url');
      const name = urlObj.searchParams.get('name') || 'Unknown Model';
      const type = urlObj.searchParams.get('type') || 'onnx';

      if (modelUrl && mainWindow && !mainWindow.isDestroyed()) {
        // Determine filename from URL or name
        const filename = name.replace(/[^a-z0-9]/gi, '_').toLowerCase() + (type === 'onnx' ? '.onnx' : '');

        // Prompt user to confirm download
        dialog.showMessageBox(mainWindow, {
          type: 'question',
          buttons: ['Download', 'Cancel'],
          title: 'Install AI Model?',
          message: `Do you want to download and install "${name}"?`,
          detail: `Source: ${modelUrl}`
        }).then(result => {
          if (result.response === 0) { // Download clicked
            // Send to main process logic to start download
            modelManager.downloadCustomModel(modelUrl, filename, (progress) => {
              safeSend('MODEL_DOWNLOAD_PROGRESS', { modelId: filename, progress });
            }).then((savedPath) => {
              safeSend('MODEL_DOWNLOAD_COMPLETE', { modelId: filename, path: savedPath });

              // Auto-select the new model
              const onnxEngine = modelRegistry.getModel('custom-onnx') as any;
              if (onnxEngine && onnxEngine.setModelPath) {
                onnxEngine.setModelPath(savedPath);
                safeSend('SETTINGS_LOADED', { customOnnxModelPath: savedPath });
              }

              if (mainWindow && !mainWindow.isDestroyed()) {
                dialog.showMessageBox(mainWindow, {
                  type: 'info',
                  title: 'Download Complete',
                  message: `Model "${name}" installed and selected.`
                });
              }
            }).catch(err => {
              dialog.showErrorBox('Download Failed', err.message);
            });
          }
        });
      }
    }
  } catch (e) {
    console.error('Deep link error:', e);
  }
}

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

  // Handle window close with state saving
  mainWindow.on('close', (event) => {
    // Save state before closing
    saveAppState();

    // On macOS, just hide the window instead of closing
    if (process.platform === 'darwin') {
      event.preventDefault();
      if (mainWindow) {
        mainWindow.hide();
      }
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
};

function safeSend(type: string, payload?: any) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('fromMain', { type, payload });
  }
}

function setupAutoUpdater() {
  autoUpdater.on('checking-for-update', () => {
    safeSend('UPDATE_STATUS', { status: 'checking' });
  });
  autoUpdater.on('update-available', () => {
    safeSend('UPDATE_STATUS', { status: 'available' });
  });
  autoUpdater.on('update-not-available', () => {
    safeSend('UPDATE_STATUS', { status: 'not-available' });
  });
  autoUpdater.on('update-downloaded', () => {
    safeSend('UPDATE_STATUS', { status: 'downloaded' });
  });
  autoUpdater.on('error', (err) => {
    safeSend('UPDATE_STATUS', { status: 'error', error: err.message });
  });
}

// Setup IPC Handlers
function setupIpc() {
  ipcMain.on('toMain', async (event, { type, payload }) => {
    switch (type) {
      case 'GENERATE_ICON':
        try {
          const modelId = payload.modelId || 'custom-onnx';
          const model = modelRegistry.getModel(modelId);
          if (!model) {
            throw new Error(`Model ${modelId} not found`);
          }

          // Send "starting" progress
          mainWindow?.webContents.send('fromMain', { type: 'GENERATION_PROGRESS', payload: { progress: 10, step: `Initializing ${model.name}...` } });

          const result = await modelRegistry.generateWithModel(modelId, payload.prompt, {
            steps: payload.steps,
            cfgScale: payload.cfgScale,
            width: payload.width,
            height: payload.height,
            seed: payload.seed,
            aspectRatio: payload.aspectRatio,
            quality: payload.quality,
          });

          mainWindow?.webContents.send('fromMain', { type: 'GENERATION_PROGRESS', payload: { progress: 100, step: 'Complete' } });
          mainWindow?.webContents.send('fromMain', { type: 'GENERATION_COMPLETE', payload: result });
        } catch (error: any) {
          mainWindow?.webContents.send('fromMain', { type: 'GENERATION_ERROR', payload: error.message });
        }
        break;

      case 'GET_AVAILABLE_MODELS':
        const allModels = modelRegistry.getAllModels();
        const modelsList = allModels.map(model => ({
          id: model.id,
          name: model.name,
          configured: model.configured,
        }));
        mainWindow?.webContents.send('fromMain', { type: 'AVAILABLE_MODELS', payload: modelsList });
        break;

      case 'SAVE_SETTINGS':
        // Handle different API keys based on provider
        if (payload.hfToken) {
          const hfModel = modelRegistry.getModel('huggingface-stack');
          if (hfModel?.setApiKey) hfModel.setApiKey(payload.hfToken);
        }

        if (payload.ollamaUrl) (store as any).set('ollamaUrl', payload.ollamaUrl);
        if (payload.useOllama !== undefined) (store as any).set('useOllama', payload.useOllama);

        // Save Cloud Keys
        if (payload.openaiKey !== undefined) (store as any).set('openaiKey', payload.openaiKey);
        if (payload.stabilityKey !== undefined) (store as any).set('stabilityApiKey', payload.stabilityKey);

        mainWindow?.webContents.send('fromMain', { type: 'SETTINGS_SAVED' });
        break;

      case 'GET_SETTINGS':
        const hfModel = modelRegistry.getModel('huggingface-stack');

        mainWindow?.webContents.send('fromMain', {
          type: 'SETTINGS_LOADED',
          payload: {
            hfToken: hfModel?.getApiKey?.() || '',
            ollamaUrl: (store as any).get('ollamaUrl') || 'http://localhost:11434',
            useOllama: !!(store as any).get('useOllama'),
            customOnnxModelPath: (store as any).get('customOnnxModelPath') || '',
            // Load Cloud Keys
            openaiKey: (store as any).get('openaiKey') || '',
            stabilityKey: (store as any).get('stabilityApiKey') || '',
          }
        });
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

      case 'SAVE_USER_AUTH':
        // Store user auth data (already handled by localStorage, but can also store in electron-store)
        saveAppState();
        break;

      case 'OPEN_EXTERNAL':
        shell.openExternal(payload.url);
        break;

      case 'IMPORT_REFERENCE_IMAGE':
        dialog.showOpenDialog(mainWindow!, {
          properties: ['openFile'],
          filters: [
            { name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'] },
            { name: 'All Files', extensions: ['*'] }
          ]
        }).then(result => {
          if (!result.canceled && result.filePaths.length > 0) {
            const fs = require('fs');
            const imagePath = result.filePaths[0];
            const imageBuffer = fs.readFileSync(imagePath);
            const ext = path.extname(imagePath).slice(1).toLowerCase();
            const mimeType = ext === 'jpg' || ext === 'jpeg' ? 'jpeg' : ext === 'svg' ? 'svg+xml' : ext;
            const base64Image = `data:image/${mimeType};base64,${imageBuffer.toString('base64')}`;
            mainWindow?.webContents.send('fromMain', {
              type: 'REFERENCE_IMAGE_IMPORTED',
              payload: { image: base64Image, path: imagePath }
            });
          }
        }).catch((error: any) => {
          console.error('Error importing reference image:', error);
          mainWindow?.webContents.send('fromMain', {
            type: 'REFERENCE_IMAGE_ERROR',
            payload: { error: error.message }
          });
        });
        break;

      case 'SELECT_ONNX_MODEL':
        dialog.showOpenDialog(mainWindow!, {
          properties: ['openFile'],
          filters: [
            { name: 'ONNX Models', extensions: ['onnx'] },
            { name: 'All Files', extensions: ['*'] }
          ]
        }).then(result => {
          if (!result.canceled && result.filePaths.length > 0) {
            const modelPath = result.filePaths[0];
            const onnxEngine = modelRegistry.getModel('custom-onnx') as any; // Cast to access specific methods
            if (onnxEngine && onnxEngine.setModelPath) {
              try {
                onnxEngine.setModelPath(modelPath);
                mainWindow?.webContents.send('fromMain', {
                  type: 'SETTINGS_LOADED',
                  payload: { customOnnxModelPath: modelPath }
                });
              } catch (e: any) {
                mainWindow?.webContents.send('fromMain', { type: 'GENERATION_ERROR', payload: e.message });
              }
            }
          }
        });
        break;

      case 'EXPAND_PROMPT':
        try {
          if (!ollamaEngine.isEnabled()) {
            throw new Error('Ollama is not enabled in settings');
          }
          mainWindow?.webContents.send('fromMain', { type: 'GENERATION_PROGRESS', payload: { progress: 0, step: 'Expanding prompt with Ollama...' } });

          const expandedPrompt = await ollamaEngine.expandPrompt(payload.prompt);

          mainWindow?.webContents.send('fromMain', { type: 'PROMPT_EXPANDED', payload: { prompt: expandedPrompt } });
          mainWindow?.webContents.send('fromMain', { type: 'GENERATION_PROGRESS', payload: { progress: 0, step: 'Ready' } });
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

// Save state before quitting
function saveAppState() {
  try {
    // Save current project state, settings, etc. to electron-store
    // This is already handled by electron-store, but we can add additional state here if needed
    console.log('App state saved');
  } catch (error) {
    console.error('Error saving app state:', error);
  }
}
