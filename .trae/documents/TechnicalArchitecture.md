# ICONFORGE - Technical Architecture

## Core Technology Stack

### Application Shell
*   **Electron 28+**: Provides the cross-platform desktop runtime with Chromium sandbox isolation.
*   **IPC Architecture**: Secure communication between Main (Node.js) and Renderer (React) processes.

### Frontend Framework
*   **React 18**: UI library for building the interface.
*   **TypeScript**: Static typing for code reliability.
*   **Zustand**: Lightweight state management for global app state (user preferences, generation queue, etc.).
*   **Vite**: Build tool for fast development and optimized production builds.

### UI Component Library
*   **Tailwind CSS**: Utility-first CSS framework for styling.
*   **Custom iOS-style Components**:
    *   Frosted glass effects (backdrop-filter).
    *   SF Symbols (via Lucide or similar icon set adapted).
    *   Animations using Framer Motion or CSS transitions.

### AI Runtime & Image Processing
*   **ONNX Runtime**:
    *   Execution Providers: DirectML (Windows), CoreML (macOS), CUDA (NVIDIA GPUs).
    *   Models: SDXL-Turbo (fast), Custom IconDiffusion (quality).
*   **Sharp.js**: Node.js library for high-performance image resizing, formatting, and manipulation.
*   **Real-ESRGAN**: Executable or library integration for 4x upscaling.

### Data Storage & Management
*   **Local File System**: Storage of generated assets, project metadata, and models.
*   **Electron Store** (or similar): JSON-based persistence for user settings and preferences.
*   **Model Registry**: Local database (JSON/SQLite) to track installed models and their metadata.

## Architecture Diagrams

### High-Level Data Flow
1.  **User Input** (Prompt/Settings) -> **Renderer Process** (React)
2.  **IPC Message** -> **Main Process** (Electron)
3.  **Main Process** -> **AI Engine** (ONNX Runtime / Python Sidecar if needed)
4.  **Generation** -> **Raw Image Buffer**
5.  **Post-Processing** -> **Sharp.js** (Resize/Format) / **Real-ESRGAN** (Upscale)
6.  **Storage** -> **File System** (Project Folder)
7.  **Response** -> **Renderer Process** (Display Image)

### Security Considerations
*   **Context Isolation**: Enabled to prevent direct access to Node.js primitives from Renderer.
*   **Content Security Policy (CSP)**: Strict rules to prevent XSS.
*   **Local-Only**: No external network requests for generation (privacy-first).

## Hardware Optimization Strategy
*   **GPU Detection**: Automatically select the best execution provider (CUDA vs DirectML vs CPU).
*   **VRAM Management**: Monitor usage and fallback to CPU or sequential processing if VRAM is low.
*   **Batching**: optimize throughput for multiple icon sizes.
