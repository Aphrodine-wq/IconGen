import * as ort from 'onnxruntime-node';
import Store from 'electron-store';
import fs from 'fs';
import path from 'path';
import { app } from 'electron';
import { GenerationParams } from './ModelProvider';

const store = new Store();

export class CustomONNXEngine {
  private session: ort.InferenceSession | null = null;
  private modelPath: string | null = null;

  constructor() {
    this.loadModelFromStore();
  }

  private loadModelFromStore() {
    const storedPath = (store as any).get('customOnnxModelPath') as string;
    if (storedPath && fs.existsSync(storedPath)) {
      this.modelPath = storedPath;
      this.loadModel();
    }
  }

  private async loadModel() {
    if (!this.modelPath) return;

    try {
      this.session = await ort.InferenceSession.create(this.modelPath);
    } catch (error) {
      console.error('Failed to load custom ONNX model:', error);
      this.session = null;
    }
  }

  public setModelPath(modelPath: string) {
    if (!fs.existsSync(modelPath)) {
      throw new Error('Model file does not exist');
    }
    this.modelPath = modelPath;
    (store as any).set('customOnnxModelPath', modelPath);
    this.loadModel();
  }

  public getModelPath(): string | null {
    return this.modelPath;
  }

  public isModelLoaded(): boolean {
    return this.session !== null;
  }

  public isConfigured(): boolean {
    return this.isModelLoaded();
  }

  public async generateIcon(prompt: string, params?: GenerationParams): Promise<string> {
    if (!this.session) {
      throw new Error("Custom ONNX model not loaded. Please upload a model in Settings.");
    }

    // Note: ONNX inference requires proper tokenization and image encoding
    // This is a placeholder implementation - actual implementation depends on model architecture
    // For now, throw an informative error
    throw new Error(
      "Custom ONNX model inference requires model-specific tokenization. " +
      "Please ensure your model is compatible with the standard Stable Diffusion input format, " +
      "or implement custom preprocessing for your specific model architecture."
    );
  }
}

