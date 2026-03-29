# ICONGEN

Local AI-powered icon and asset generation suite. Electron + React + TypeScript desktop app.

## What it does

Generate icons and assets using multiple AI backends (HuggingFace FLUX, OpenAI DALL-E, Stability AI, Replicate, Anthropic, Cohere, Ollama, custom ONNX models). Includes 4x upscaling via ONNX and multi-platform export (iOS, Android, web, Windows ICO).

## Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Zustand
- **Desktop:** Electron 39, electron-builder
- **AI Engines:** HuggingFace Inference, OpenAI, Stability AI, Replicate, Anthropic, Cohere, Ollama, custom ONNX
- **Export:** Sharp, Jimp, png-to-ico

## Pages

- **Home / Landing** -- Entry and marketing
- **GenerationStudio** -- Main icon generation workspace
- **Dashboard** -- Recent projects overview
- **Settings** -- API token configuration
- **ModelManager** -- AI model lifecycle management
- **ProjectLibrary** -- Saved projects gallery
- **ExportConfig** -- Multi-platform export configuration
- **Login** -- Authentication

## Project structure

```
icongen/
  electron/             # Electron main process
    ai/                 # AI engine backends (13 engines)
    utils/              # ExportManager
    main.ts             # Main process + IPC handlers
    preload.ts          # Secure IPC bridge
  src/                  # React frontend
    pages/              # Full page components
    components/         # Reusable UI (generation/, layout/, ui/)
    hooks/              # useIpcListeners, useTheme
    store/              # Zustand (generationStore, projectStore)
  mobile/               # Expo React Native companion app
  package.json
```

## Development

```bash
# Web dev server
npm run dev

# Electron dev (web + electron)
npm run electron:dev

# Production build (Windows)
npm run electron:build

# Type check
npm run check

# Tests
npm run test
```

## Version

1.2.6
