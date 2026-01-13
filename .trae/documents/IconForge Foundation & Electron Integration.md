I will transform the current web-only React project into a full-featured **Electron** application and implement the core UI foundation as specified in the PRD.

### **Phase 1: Electron Integration**
1.  **Install Dependencies**: Add `electron`, `electron-builder`, `concurrently`, and `wait-on`.
2.  **Core Files**: Create `electron/main.ts` (Application Shell) and `electron/preload.ts` (Secure IPC).
3.  **Configuration**: 
    *   Update `package.json` with `electron:dev` and `electron:build` scripts.
    *   Configure `vite.config.ts` for Electron compatibility (base path, build output).
    *   Set up `electron-builder.json` for cross-platform packaging.

### **Phase 2: Design System Implementation (iOS Style)**
1.  **Tailwind Configuration**: Update `tailwind.config.js` with the specific color palette (SF Pro Blue, System Grays) and typography (SF Pro Display/Text fallbacks) defined in the PRD.
2.  **Global Styles**: Configure `index.css` for the "frosted glass" variables and dark mode defaults.
3.  **UI Components**: Build the core iOS-style atomic components:
    *   `Sidebar` (Frosted glass, SF Symbols/Lucide icons)
    *   `Button` (iOS touch targets, haptic-style press states)
    *   `Card` (Subtle borders, shadows)
    *   `Input` (Focus rings, standardized height)

### **Phase 3: Application Shell & Navigation**
1.  **Router Setup**: Configure `react-router-dom` with routes for:
    *   `/` (Dashboard)
    *   `/generate` (Generation Studio)
    *   `/export` (Export Configuration)
    *   `/models` (Model Manager)
    *   `/library` (Project Library)
    *   `/settings` (Settings)
2.  **Layout**: Implement `AppLayout` containing the persistent Sidebar and the main content area with proper overflow handling.

### **Phase 4: Dashboard Implementation**
1.  **Dashboard Page**: Build the "Home" screen with:
    *   **Quick Actions Grid**: Large tiles for "New App Icon", "Batch Generate", etc.
    *   **Recent Projects**: Horizontal scrollable list (placeholder data).
    *   **System Status**: Bottom bar showing GPU/VRAM status (mocked for now).

### **Verification**
*   Launch the Electron app (`npm run electron:dev`) to ensure it starts as a desktop application.
*   Verify navigation between all pages.
*   Check that the UI matches the "Dark Mode" iOS aesthetic.