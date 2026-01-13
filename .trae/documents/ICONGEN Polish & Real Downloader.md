I will implement the Splash Screen, apply performance optimizations/rebranding, and build the login-free Model Downloader.

### **Phase 1: Splash Screen & Rebranding**
1.  **Splash Window**: Create `electron/splash.html` with a high-performance CSS animation (GPU accelerated).
2.  **Startup Logic**: Modify `electron/main.ts` to show the Splash Screen first, load the main app in the background, and swap them only when the main app is fully ready (eliminating white flashes).
3.  **Rebranding**: Rename package artifacts and UI labels to **ICONGEN**.

### **Phase 2: Performance Optimizations ("Snake Speed")**
1.  **CSS Optimization**: Refactor animations (like the Sidebar) to use `transform: translate3d` instead of layout properties (width/height) to ensure 60fps+ performance.
2.  **React Optimization**: Implement `React.memo` on the `CanvasPreview` and `ParameterSidebar` to prevent unnecessary re-renders during high-frequency updates (like download progress).
3.  **Vite Tuning**: Configure `rollupOptions` in `vite.config.ts` for optimal code splitting.

### **Phase 3: Real Model Downloader (No Login)**
1.  **Source**: Connect to the public `Xenova/sdxl-turbo` HuggingFace repository (requires no API key).
2.  **Download Engine**:
    *   Update `ModelManager.ts` to stream files directly to disk using `node-fetch` and `fs`.
    *   Implement **Parallel Downloading** (fetch the 4 ONNX files concurrently for max speed).
    *   Add **Integrity Check**: Verify file sizes against the manifest before marking as "Installed".

### **Verification**
*   **Launch**: Verify the Splash Screen appears instantly and transitions smoothly to the App.
*   **Performance**: Verify sidebar toggles and hover states feel "instant".
*   **Download**: Verify clicking "Download" actually creates files in the `userdata/models/sdxl-turbo` directory without asking for a token.