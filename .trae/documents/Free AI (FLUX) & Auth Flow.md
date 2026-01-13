I will implement a "Free & Fast" generation engine using **HuggingFace's FLUX.1-schnell** (state-of-the-art, fast, free API) and add the requested Authentication flow.

### **Phase 1: "Free & Fast" AI Engine (HuggingFace)**
1.  **Engine**: Create `electron/ai/HuggingFaceEngine.ts`.
    *   **Model**: `black-forest-labs/FLUX.1-schnell` (Extremely fast, high quality).
    *   **API**: Uses HuggingFace Inference API (Free tier).
    *   **Config**: Users just need a free HF Token (no credit card required).
2.  **Settings**: Update `Settings.tsx` to accept a "HuggingFace Token" (labeled as Free) instead of/alongside OpenAI.
3.  **Switch**: Update `main.ts` to use this new engine by default.

### **Phase 2: Authentication & Onboarding**
1.  **Login Page**: Create `src/pages/Login.tsx`.
    *   **Design**: High-end "Glass" aesthetic, animated background, "Sign In" / "Create Account" toggle.
    *   **Mock Logic**: Accepts any email/password, saves a session token, and redirects to Dashboard.
2.  **Routing**: Update `src/App.tsx` to:
    *   Show `Login` layout initially.
    *   Redirect to `Dashboard` (with Sidebar) only after "login".

### **Phase 3: Polish & "Snake Speed"**
1.  **Optimistic UI**: Pre-load the Dashboard in the background while on the Login screen for instant transition.
2.  **Prompt Engineering**: Tune the FLUX prompt to ensure "App Icon" style consistency (FLUX is very obedient).

### **Verification**
*   **Flow**: Splash -> Login Screen -> Dashboard.
*   **Generation**: "Generate" triggers FLUX on HuggingFace and returns an image (free).
*   **Speed**: Verify the UI transitions are instant (no layout thrashing).