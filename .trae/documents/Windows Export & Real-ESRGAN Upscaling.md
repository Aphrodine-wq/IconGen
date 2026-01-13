I will implement Windows .ico export and Real-ESRGAN upscaling.

### **Phase 1: Windows Export**
1.  **Dependency**: Install `png-to-ico`.
2.  **Export Logic**: Update `electron/utils/ExportManager.ts` to:
    *   Generate `icon.ico` containing 16, 32, 48, 64, 128, 256 sizes.
    *   Create a `windows` directory in the export bundle.

### **Phase 2: Real-ESRGAN Upscaling**
1.  **Dependencies**: Re-install `onnxruntime-node` and `jimp` (for image manipulation before/after ONNX).
2.  **Model**: Implement a downloader for `Real-ESRGAN_x4plus.onnx` (~64MB) from a public CDN.
3.  **Engine**: Create `electron/ai/UpscaleEngine.ts` that:
    *   Loads the ONNX model.
    *   Pre-processes the image (normalize, float32 conversion).
    *   Runs inference (x4 upscale).
    *   Post-processes (clamp, integer conversion).
4.  **UI**: Add an "Upscale (4x)" button to the Generation Studio that triggers this pipeline.

### **Verification**
*   **Export**: Verify `icon.ico` is created and valid.
*   **Upscale**: Verify a 1024x1024 image becomes 4096x4096 with sharper details (not just blurry resizing).