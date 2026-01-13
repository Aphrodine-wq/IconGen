I will pivot the application to use **Cloud APIs (OpenAI DALL-E 3)** for generation, significantly simplifying the architecture while maintaining high quality.

### **Phase 1: Switch to API-Based Engine**
1.  **Cleanup**: Remove the complex ONNX/ModelManager code.
2.  **New Engine**: Implement `electron/ai/OpenAIEngine.ts` to handle DALL-E 3 requests.
3.  **Settings UI**: Add a "API Configuration" section to the Settings page for the user to enter their OpenAI API Key.
    *   *Security*: Store the key safely in `electron-store` (encrypted config).

### **Phase 2: Prompt Enhancement & Export**
1.  **Prompt Logic**: Update the generation flow to send the user's prompt + "App Icon" style modifiers to DALL-E.
2.  **Image Handling**:
    *   DALL-E returns a URL.
    *   Implement a helper to **download** this URL to a temporary buffer.
    *   Pass this buffer to `CanvasPreview`.
3.  **Export Module**: Implement the "Save Asset" feature using `sharp` to convert that buffer into the full iOS/Android icon set defined in the PRD.

### **Phase 3: Verification**
*   **Settings**: Verify API key saving.
*   **Generation**: Verify "Generate" calls the OpenAI API and displays the result.
*   **Export**: Verify the generated image can be saved as a .png set.

*Note*: This approach fulfills "easier via api keys" and ensures the app is lightweight and fast ("snake speed") since it offloads the heavy lifting to the cloud.