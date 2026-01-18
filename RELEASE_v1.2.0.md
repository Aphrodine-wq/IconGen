# ICONGEN Release v1.2.0 - Multi-Model Intelligence

> **Latest Version: v1.2.0**
> **Release Date:** January 15, 2026

---

## 🚀 The Intelligence Upgrade

**ICONGEN v1.2.0** represents a paradigm shift in local asset generation. We have moved from a single-model generator to a sophisticated **Multi-Model Orchestration Engine**.

Instead of relying on one AI to do everything, ICONGEN now orchestrates a team of specialized AI experts (models) to build your icon in stages—just like a professional design studio.

---

## ✨ New Features

### 1. The Hugging Face Image Stack (Pro)
A new, default AI engine that combines the strengths of 5 state-of-the-art models:

*   **Stage 1: Fast Draft (Z-Image-Turbo)** - Instantly generates composition, layout, and silhouette.
*   **Stage 2: Refinement (Qwen-Image)** - Adds high-fidelity details and sharpens edges.
*   **Stage 3: Critique & Polish (GLM-Image)** - "Design Director" pass that enforces professional icon standards and geometry.
*   **Stage 4: Surgical Edits (Qwen-Edit-Lightning)** - Fixes artifacts and normalizes stroke weights.
*   **Stage 5: Final Upscale (Qwen-Edit-Upscale)** - Icon-safe resolution enhancement.

### 2. Quality Presets
The "Steps" slider has been replaced with a professional **Quality** selector that controls the pipeline depth:

| Preset | Description | Pipeline Stages | Speed |
| :--- | :--- | :--- | :--- |
| **⚡ Fast** | Rapid Prototyping | Stage 1 (Draft) | < 5s |
| **⚖️ Balanced** | Standard Production | Stage 1 → 2 → 3 | ~15s |
| **💎 High** | Final Export | Full 5-Stage Pipeline | ~30s |

### 3. Professional Icon Standards
We have engineered deterministic prompts into the engine that enforce:
*   Perfect geometry
*   Apple Design Award aesthetics
*   Clean silhouettes
*   Legibility at small sizes (32px/64px)

---

## 🛠 Technical Changes

*   **New Engine:** `HuggingFaceImageEngine` implements the 5-stage pipeline.
*   **Architecture:** `ModelRegistry` updated to default to the new stack.
*   **Legacy Removal:** Single-model FLUX generation is now deprecated in favor of the stack.
*   **State Management:** Added `quality` state to `generationStore`.
*   **UI:** Updated `ParameterSidebar` for simplified quality control.

---

## 📦 How to Update

1.  **Pull the latest code**
2.  **Install dependencies:** `npm install`
3.  **Run development:** `npm run electron:dev`

*Note: No new API keys are required if you already have a Hugging Face token configured.*
