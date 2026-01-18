I will remove all AI models and integrations except for the "Hugging Face Image Stack (Pro)" from the system.

### **Architectural Changes**

1.  **ModelRegistry Cleanup**
    *   I will modify `electron/ai/ModelRegistry.ts` to remove the registration logic for:
        *   OpenAI DALL-E
        *   Stability AI
        *   Replicate
        *   Anthropic Claude
        *   Cohere Generate
        *   Custom ONNX
    *   The `initializeModels` method will only instantiate and register `HuggingFaceImageEngine`.

2.  **Settings UI Cleanup**
    *   I will modify `src/pages/Settings.tsx` to remove the UI elements for configuring:
        *   OpenAI API Key
        *   Stability API Key
        *   Replicate API Key
        *   Anthropic API Key
        *   Cohere API Key
    *   The `integrations` array will be reduced to contain only the Hugging Face entry.
    *   The `handleSave` and `useEffect` (load settings) logic will be updated to stop processing the removed keys.

3.  **State Cleanup**
    *   I will verify if any other stores or components reference the removed models (e.g., `ParameterSidebar.tsx` relies on `GET_AVAILABLE_MODELS`, which will automatically update once the Registry is cleaned).

### **Implementation Steps**

1.  **Update `electron/ai/ModelRegistry.ts`**: Delete lines 33-121 (all non-HF models).
2.  **Update `src/pages/Settings.tsx`**:
    *   Remove state variables for non-HF keys.
    *   Remove non-HF entries from the `integrations` array.
    *   Update `handleSave`, `useEffect`, `getApiKeyForIntegration`, and `setApiKeyForIntegration` to only handle `hfToken`.
3.  **Verify**: Ensure the application builds and runs with only the single provider.

This will strictly enforce the "Hugging Face Only" requirement requested by the user.