I will set up the release pipeline, then implement the core AI inference engine and export features.

### **Stage 1: Release Pipeline**
1.  **Build Config**: Configure `electron-builder` in `package.json` to output to a `release/` directory.
2.  **Build Script**: Create a `build:win` script and generate the first `ICONGEN.exe`.

### **Stage 2: Phase 3 (AI Inference Engine)**
1.  **Tokenizer**: Install `@xenova/transformers` to handle text-to-token conversion for SDXL.
2.  **Scheduler**: Implement the **Euler Discrete Scheduler** (required for SDXL-Turbo's 4-step generation).
3.  **Inference Loop**: Update `electron/ai/Engine.ts` to:
    *   Load ONNX sessions (`TextEncoder`, `UNet`, `VAE`).
    *   Run the denoising loop.
    *   Decode latents to pixels.

### **Stage 3: Phase 4 (Export & Polish)**
1.  **Export Logic**: Implement `generateAssets` in `electron/main.ts` using `sharp` to resize images for iOS/Android/Windows targets defined in the PRD.
2.  **UI Feedback**: Add "Exporting..." states and success notifications.

### **Verification**
*   **Build**: Confirm `release/ICONGEN Setup 1.0.0.exe` exists.
*   **AI**: Verify "Generate" actually runs the ONNX sessions (logs will show "Session loaded", "Step 1/4", etc.).
*   **Export**: Verify "Save Asset" creates the correct folder structure with resized icons.