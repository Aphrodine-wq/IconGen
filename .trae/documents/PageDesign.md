# ICONFORGE - Page Design Document

## Design Principles
*   **Visual Style**: iOS Human Interface Guidelines (translucency, blur, rounded corners).
*   **Typography**: SF Pro Display (Headers), SF Pro Text (Body), SF Mono (Code/Tech).
*   **Theme**: Support for Light and Dark modes with automatic system detection.

## Screen Specifications

### 1. Dashboard / Home
*   **Layout**: Sidebar (Left), Main Content (Right).
*   **Key Elements**:
    *   **Quick Actions**: Large tiles for "New App Icon", "New Profile Picture".
    *   **Recent Projects**: Horizontal scrollable list.
    *   **Status Bar**: Fixed at bottom, showing GPU/VRAM stats.

### 2. Generation Studio
*   **Layout**: Three-pane (or Sidebar + Main + Inspector).
    *   **Top**: Prompt Input (Multi-line).
    *   **Center**: Canvas Preview (Zoomable/Pannable).
    *   **Right**: Parameter Sidebar (Style, Color, Seed, etc.).
    *   **Bottom**: Action Bar ("Generate", "Export").
*   **Interactions**: Real-time progress bar, drag-and-drop reference images.

### 3. Export Configuration
*   **Layout**: Grid selection for platforms.
*   **Key Elements**:
    *   **Platform Cards**: iOS, Android, Windows, etc. (Toggleable).
    *   **Asset Tree**: Hierarchical view of files to be generated.
    *   **Config Panel**: Naming templates, output path.

### 4. Model Manager
*   **Layout**: List/Grid view of models.
*   **Key Elements**:
    *   **Installed Models**: Cards with stats.
    *   **Marketplace**: Tab for downloading new models.
    *   **Import Area**: Drag-and-drop for local files.

### 5. Project Library
*   **Layout**: Grid of project covers.
*   **Key Elements**:
    *   **Filters**: Date, Style, Platform.
    *   **Search**: Full-text search.
    *   **Detail View**: Slide-over panel.

### 6. Settings & Preferences
*   **Layout**: Sectioned list.
*   **Sections**: Appearance, Performance, Defaults, Shortcuts.

## Component Library (Custom)
*   **GlassPanel**: Div with `backdrop-filter: blur(20px)` and semi-transparent background.
*   **IOSButton**: Rounded button with subtle gradient and press animation.
*   **IOSInput**: Clean input with focus ring.
*   **IOSSwitch**: Toggle switch styled like iOS.
*   **SidebarItem**: Navigation item with icon and label, highlight state.
