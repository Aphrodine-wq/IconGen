export interface GenerationParams {
  prompt?: string;
  negativePrompt?: string;
  width?: number;
  height?: number;
  steps?: number;
  cfgScale?: number;
  seed?: number | null;
  aspectRatio?: string;
  quality?: 'Fast' | 'Balanced' | 'High';
}

export interface IModelProvider {
  id: string;
  name: string;
  type: 'local' | 'api' | 'onnx';
  description?: string;
  isConfigured(): boolean;
  generateIcon(prompt: string, params?: GenerationParams): Promise<string>;
  getApiKey?(): string;
  setApiKey?(key: string): void;
}

