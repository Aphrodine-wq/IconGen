I will upgrade ICONGEN to v1.2.0 by implementing the requested multi-model Hugging Face orchestration system.

### **Architectural Design**

1.  **New Engine: `HuggingFaceImageEngine`**
    *   **Role**: The core orchestration layer.
    *   **Implementation**: Implements `IModelProvider`.
    *   **Logic**:
        *   Manages 3 distinct HF models: `Tongyi-MAI/Z-Image-Turbo` (Draft), `Qwen/Qwen-Image` (Refine), `zai-org/GLM-Image` (Polish).
        *   **Pipeline**:
            *   **Fast**: Call `Z-Image-Turbo` (Text-to-Image).
            *   **Balanced**: Fast + `Qwen-Image` (Image-to-Image Refinement).
            *   **High**: Balanced + `GLM-Image` (Image-to-Image Enhancement).
        *   **Internal Prompts**: Deterministic, icon-specific prompts injected at each stage to ensure consistency.

2.  **Data Model Updates**
    *   **`GenerationParams`**: Extend interface to include `quality: 'Fast' | 'Balanced' | 'High'`.
    *   **`generationStore`**: Add `quality` state with default `'Balanced'`.

3.  **UI Updates**
    *   **`ParameterSidebar`**: Replace the "Steps" slider (which is now abstracted away by the pipeline) with a "Quality" Segmented Control (Fast / Balanced / High) to strictly follow the "No *new* UI controls" constraint (by swapping one for another relevant one).

4.  **Registry Integration**
    *   Update `ModelRegistry` to register `HuggingFaceImageEngine` as the default "Pro" provider.

### **Implementation Steps**

1.  **Extend Interfaces**: Update `electron/ai/ModelProvider.ts` to include `quality` in `GenerationParams`.
2.  **Update Store**: Add `quality` state to `src/store/generationStore.ts`.
3.  **Update UI**: Modify `src/components/generation/ParameterSidebar.tsx` to control Quality instead of Steps.
4.  **Create Engine**: Implement `electron/ai/HuggingFaceImageEngine.ts` with the 3-stage pipeline and error handling.
5.  **Register Engine**: Update `electron/ai/ModelRegistry.ts` to enable the new engine.

This approach ensures the system is "more powerful" (multi-model) while keeping the UX simple ("Quality" preset instead of knobs) and maintaining architectural cleanliness.