import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
export type GenerationStatus = 'idle' | 'generating' | 'success' | 'error';

interface GenerationState {
  prompt: string;
  negativePrompt: string;
  steps: number;
  cfgScale: number;
  width: number;
  height: number;
  seed: number | null;
  batchSize: number;
  aspectRatio: AspectRatio;
  status: GenerationStatus;
  currentImage: string | null;
  progress: number;
  
  setPrompt: (prompt: string) => void;
  setNegativePrompt: (prompt: string) => void;
  setSteps: (steps: number) => void;
  setCfgScale: (scale: number) => void;
  setDimensions: (width: number, height: number) => void;
  setSeed: (seed: number | null) => void;
  setBatchSize: (size: number) => void;
  setAspectRatio: (ratio: AspectRatio) => void;
  setStatus: (status: GenerationStatus) => void;
  setCurrentImage: (image: string | null) => void;
  setProgress: (progress: number) => void;
}

export const useGenerationStore = create<GenerationState>()(
  subscribeWithSelector((set) => ({
    prompt: '',
    negativePrompt: 'low quality, blurry, distorted, watermark, text',
    steps: 4,
    cfgScale: 1.5,
    width: 1024,
    height: 1024,
    seed: null,
    batchSize: 1,
    aspectRatio: '1:1',
    status: 'idle',
    currentImage: null,
    progress: 0,

    setPrompt: (prompt) => set({ prompt }),
    setNegativePrompt: (negativePrompt) => set({ negativePrompt }),
    setSteps: (steps) => set({ steps }),
    setCfgScale: (cfgScale) => set({ cfgScale }),
    setDimensions: (width, height) => set({ width, height }),
    setSeed: (seed) => set({ seed }),
    setBatchSize: (batchSize) => set({ batchSize }),
    setAspectRatio: (aspectRatio) => set({ aspectRatio }),
    setStatus: (status) => set({ status }),
    setCurrentImage: (currentImage) => set({ currentImage }),
    setProgress: (progress) => set({ progress }),
  }))
);
