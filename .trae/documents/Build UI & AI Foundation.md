I will implement the remaining core UI screens and the foundation for the local AI engine.

### **Phase 1: Generation Studio & UI Completion**
1.  **State Management**: Create `generationStore.ts` (Zustand) to hold prompts, parameters (steps, cfg), and generation status.
2.  **Generation Studio UI**:
    *   **Prompt Bar**: Multi-line input with "Magic Enhance" button.
    *   **Canvas**: Central area for viewing generated icons with zoom/pan.
    *   **Parameter Sidebar**: Controls for Aspect Ratio, Style Presets, and Advanced Settings.
3.  **Model Manager UI**: A dashboard to view installed models and a "Download" section for fetching SDXL-Turbo.

### **Phase 2: Local AI Engine (Backend)**
1.  **Install Dependencies**: `onnxruntime-node` (GPU enabled), `sharp` (image processing), `@huggingface/inference` (optional helper), and `node-fetch`.
2.  **AI Architecture (Main Process)**:
    *   Create `electron/ai/Engine.ts`: The orchestrator for loading models and running inference.
    *   Create `electron/ai/ModelManager.ts`: Handles downloading ONNX files from HuggingFace to a local `models/` directory.
3.  **IPC Wiring**: Connect the "Generate" button in React to the Electron backend to trigger the AI pipeline.

### **Phase 3: Verification**
*   Verify the UI is responsive and parameters update the store.
*   Verify the "Generate" button triggers a log in the Electron main process (proving the connection).
*   *Note*: Actual image generation will require downloading large model files. I will implement the **Downloader UI** so you can see it trying to fetch the models.