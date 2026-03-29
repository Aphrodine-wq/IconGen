# ICONGEN Developer Quick Reference

## Project Structure
```
ICONGEN/
├── src/                           # React Frontend
│   ├── pages/                     # Full page components
│   │   ├── Home.tsx              # Home / entry page
│   │   ├── LandingPage.tsx       # Marketing landing page
│   │   ├── GenerationStudio.tsx  # Main icon generation workspace
│   │   ├── Dashboard.tsx         # Recent projects overview
│   │   ├── Settings.tsx          # API token configuration
│   │   ├── ModelManager.tsx      # AI model management
│   │   ├── ProjectLibrary.tsx    # Saved projects gallery
│   │   ├── ExportConfig.tsx      # Multi-platform export
│   │   └── Login.tsx             # Authentication
│   ├── components/                # Reusable UI components
│   │   ├── generation/
│   │   │   ├── PromptBar.tsx     # User prompt input
│   │   │   ├── CanvasPreview.tsx # Image display & actions
│   │   │   └── ParameterSidebar.tsx # Generation settings
│   │   ├── layout/
│   │   │   └── Sidebar.tsx       # Navigation sidebar
│   │   └── ui/                   # Base UI primitives
│   ├── hooks/
│   │   ├── useIpcListeners.ts    # Electron IPC message handling
│   │   └── useTheme.ts           # Dark mode
│   ├── store/                     # Zustand state management
│   │   ├── generationStore.ts    # Generation parameters & results
│   │   └── projectStore.ts       # Project persistence
│   ├── types/
│   │   └── electron.d.ts         # TypeScript definitions for Electron
│   ├── App.tsx                    # Router & auth wrapper
│   ├── main.tsx                   # React entry point
│   └── index.css                  # Tailwind global styles
│
├── electron/                      # Electron Backend
│   ├── ai/
│   │   ├── AnthropicEngine.ts    # Anthropic Claude integration
│   │   ├── CohereEngine.ts       # Cohere integration
│   │   ├── CustomONNXEngine.ts   # Custom ONNX model inference
│   │   ├── HuggingFaceEngine.ts  # FLUX.1 text-to-image generation
│   │   ├── HuggingFaceImageEngine.ts # HF image-to-image
│   │   ├── ModelManager.ts       # AI model lifecycle
│   │   ├── ModelProvider.ts      # Provider abstraction
│   │   ├── ModelRegistry.ts      # Model registration/discovery
│   │   ├── OllamaPromptEngine.ts # Local Ollama prompt generation
│   │   ├── OpenAIEngine.ts       # OpenAI DALL-E integration
│   │   ├── ReplicateEngine.ts    # Replicate API integration
│   │   ├── StabilityAIEngine.ts  # Stability AI integration
│   │   └── UpscaleEngine.ts      # 4x image upscaling (ONNX)
│   ├── utils/
│   │   └── ExportManager.ts      # Multi-format export
│   ├── main.ts                    # Electron main process & IPC handlers
│   ├── preload.ts                 # Secure IPC bridge
│   ├── splash.html                # Splash screen
│   └── tsconfig.json              # TypeScript config
│
├── dist/                          # Built React app
├── dist-electron/                 # Built Electron app
├── vite.config.ts                 # Vite bundler config
├── tsconfig.json                  # Root TypeScript config
├── tailwind.config.js             # Tailwind CSS config
└── package.json                   # Dependencies & scripts
```

## Key IPC Messages

### Outgoing (React → Electron)
```javascript
// Generation
window.electron.send('toMain', {
  type: 'GENERATE_ICON',
  payload: { prompt: string }
});

// Upscaling
window.electron.send('toMain', {
  type: 'UPSCALE_IMAGE',
  payload: { image: base64 }
});

// Export
window.electron.send('toMain', {
  type: 'EXPORT_ASSETS',
  payload: { image: base64, platforms: string[] }
});

// Settings
window.electron.send('toMain', {
  type: 'SAVE_SETTINGS',
  payload: { hfToken: string }
});

// Models
window.electron.send('toMain', {
  type: 'DOWNLOAD_MODEL',
  payload: { modelId: string }
});
```

### Incoming (Electron → React)
```javascript
// Listen via useIpcListeners hook or window.electron.on('fromMain', ...)

// Generation progress
{ type: 'GENERATION_PROGRESS', payload: { progress: 0-100, step: string } }

// Generation complete
{ type: 'GENERATION_COMPLETE', payload: base64Image }

// Generation error
{ type: 'GENERATION_ERROR', payload: errorMessage }

// Export events
{ type: 'EXPORT_COMPLETE', payload: { path: string } }
{ type: 'EXPORT_ERROR', payload: errorMessage }

// Upscale events
{ type: 'UPSCALE_COMPLETE', payload: base64Image }
```

## Common Workflows

### Adding a New IPC Handler

1. **React Side** (Sender)
```typescript
// In your component
window.electron.send('toMain', {
  type: 'MY_NEW_ACTION',
  payload: { /* data */ }
});

// Listen for response
window.electron.on('fromMain', (data) => {
  if (data.type === 'MY_NEW_ACTION_COMPLETE') {
    // Handle response
  }
});
```

2. **Electron Side** (Receiver)
```typescript
// In electron/main.ts, in setupIpc() function
case 'MY_NEW_ACTION':
  try {
    const result = await doSomething(payload);
    mainWindow?.webContents.send('fromMain', {
      type: 'MY_NEW_ACTION_COMPLETE',
      payload: result
    });
  } catch (error: any) {
    mainWindow?.webContents.send('fromMain', {
      type: 'MY_NEW_ACTION_ERROR',
      payload: error.message
    });
  }
  break;
```

3. **Hook Integration** (Optional)
```typescript
// Add listener in useIpcListeners.ts
const myActionCleanup = window.electron.on('fromMain', (data: any) => {
  if (data.type === 'MY_NEW_ACTION_COMPLETE') {
    // Update store or dispatch event
  }
});
cleanups.push(myActionCleanup);
```

### Using Zustand Store

```typescript
import { useGenerationStore } from '@/store/generationStore';

// In component
const prompt = useGenerationStore((state) => state.prompt);
const setPrompt = useGenerationStore((state) => state.setPrompt);
const status = useGenerationStore((state) => state.status);

// Use selectors at top level to avoid re-creation
const selectPrompt = (state: any) => state.prompt;
const selectSetPrompt = (state: any) => state.setPrompt;

export function MyComponent() {
  const prompt = useGenerationStore(selectPrompt);
  const setPrompt = useGenerationStore(selectSetPrompt);
  // ... component logic
}
```

### Creating a New Page

1. Create file: `src/pages/MyPage.tsx`
```typescript
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function MyPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">My Page</h1>
        <p className="text-ios-text-secondary mt-1">Description</p>
      </header>
      
      <Card className="p-6">
        {/* Content */}
      </Card>
    </div>
  );
}
```

2. Add route in `src/App.tsx`
```typescript
import MyPage from './pages/MyPage';

// In routes
<Route path="/mypage" element={<MyPage />} />
```

3. Add navigation in `src/components/layout/Sidebar.tsx`
```typescript
{ icon: IconName, label: 'My Page', path: '/mypage' }
```

## Styling Guide

### Using Tailwind with iOS Design System

Defined in `tailwind.config.js`:
- `bg-ios-background` - Main background
- `bg-ios-surface` - Card backgrounds
- `bg-ios-surface2` - Nested card backgrounds
- `text-ios-text-primary` - Main text
- `text-ios-text-secondary` - Secondary text
- `border-ios-separator` - Divider lines
- `text-ios-primary` - Accent color (blue)
- `text-ios-warning` - Warning color (yellow)
- `text-ios-success` - Success color (green)

Example:
```tsx
<div className="bg-ios-surface border border-ios-separator/20 p-4 rounded-xl">
  <h3 className="text-ios-text-primary font-semibold">Title</h3>
  <p className="text-ios-text-secondary text-sm">Description</p>
</div>
```

## Running the App

### Development (Web Only)
```bash
npm run dev
# Opens http://localhost:5173
```

### Development (Electron)
```bash
npm run electron:dev
# Opens Electron window with dev tools
```

### Type Checking
```bash
npm run check
# No emit, just validation
```

### Production Build
```bash
npm run build
# Builds React + Electron

npm run build:win
# Creates Windows NSIS installer
```

## Debugging Tips

### React Component Debug
```typescript
// Add to component
useEffect(() => {
  console.log('Component mounted/updated', { prompt, status });
}, [prompt, status]);
```

### IPC Message Debug
```typescript
// In React (before send)
const msg = { type: 'MY_ACTION', payload: {} };
console.log('Sending:', msg);
window.electron.send('toMain', msg);

// In React (listener)
window.electron.on('fromMain', (data) => {
  console.log('Received:', data);
});

// In Electron (in main.ts)
ipcMain.on('toMain', (event, { type, payload }) => {
  console.log(`IPC: ${type}`, payload);
  // ... handler
});
```

### Memory Leak Check
- Browser DevTools → Memory → Take heap snapshot
- Check for duplicate event listeners
- Verify useEffect cleanups run

### Electron DevTools
- Starts automatically in development mode
- Main process logs appear in console
- Check for unhandled promise rejections

## Performance Optimization

### Component Memoization
```typescript
export const MyComponent = React.memo(function MyComponent() {
  // ... component logic
});
```

### Zustand Selectors
Always use selectors defined outside component:
```typescript
// ✅ Good - prevents re-creation
const selectPrompt = (state: any) => state.prompt;

export function MyComponent() {
  const prompt = useGenerationStore(selectPrompt);
}

// ❌ Bad - recreates selector on every render
export function MyComponent() {
  const prompt = useGenerationStore((state) => state.prompt);
}
```

### Image Optimization
- Use `object-cover` for consistent display
- Set explicit width/height on images
- Compress base64 images before IPC transfer

## Common Errors & Fixes

### "window.electron is undefined"
- Ensure running in Electron environment
- Check preload.ts is loading correctly
- Verify electron.d.ts types are imported

### "Property X does not exist on type 'State'"
- Update store interface in generationStore.ts or projectStore.ts
- Add getter/setter methods

### "IPC listener not firing"
- Check message type matches exactly (case-sensitive)
- Verify cleanup function is returned from useEffect
- Ensure useIpcListeners hook is called in parent component

### "GENERATION_ERROR but no error message"
- Check electron/main.ts error handler formatting
- Ensure error.message is valid string
- Add console.error logging for debugging

## Resources

- [Electron IPC Documentation](https://www.electronjs.org/docs/latest/api/ipc-main)
- [Zustand State Management](https://github.com/pmndrs/zustand)
- [Tailwind CSS](https://tailwindcss.com/)
- [React Router](https://reactrouter.com/)
- [Vite Documentation](https://vitejs.dev/)
- [HuggingFace Inference API](https://huggingface.co/docs/api-inference)

## Contributing Guidelines

1. Keep components small and focused
2. Use TypeScript for type safety
3. Add proper error handling
4. Clean up resources (event listeners, timers)
5. Follow the iOS design system
6. Document complex logic with comments
7. Test end-to-end flows before committing

---

Last Updated: January 12, 2026
