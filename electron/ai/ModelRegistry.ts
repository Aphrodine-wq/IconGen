import { IModelProvider, GenerationParams } from './ModelProvider';
import { CustomONNXEngine } from './CustomONNXEngine';
import { OpenAIEngine } from './OpenAIEngine';
import { StabilityAIEngine } from './StabilityAIEngine';
import Store from 'electron-store';

export class ModelRegistry {
  private models: Map<string, IModelProvider> = new Map();
  private defaultModelId: string = 'huggingface-stack';
  private store: Store;

  constructor(store: Store) {
    this.store = store;
    this.initializeModels();
  }

  private initializeModels() {
    // Local ONNX Engine (Default)
    const onnxEngine = new CustomONNXEngine(this.store);
    this.register(onnxEngine);

    // OpenAI DALL-E 3
    const openaiEngine = new OpenAIEngine();
    this.register(openaiEngine);

    // Stability AI SDXL
    const stabilityEngine = new StabilityAIEngine();
    this.register(stabilityEngine);

    if (this.models.size === 0) {
      console.warn('No models registered in ModelRegistry');
    }

    this.defaultModelId = 'custom-onnx';
  }

  public register(model: any): void {
    // Determine ID from class or property
    const id = model.id || (model instanceof OpenAIEngine ? 'openai' :
      model instanceof StabilityAIEngine ? 'stability' :
        'custom-onnx');
    this.models.set(id, model);
  }

  public getModel(id: string): IModelProvider | undefined {
    return this.models.get(id);
  }

  public getAllModels() {
    return [
      {
        id: 'custom-onnx',
        name: 'Local ONNX (Fast/Free)',
        description: 'Runs offline on your hardware.',
        provider: this.models.get('custom-onnx')
      },
      {
        id: 'openai',
        name: 'DALL-E 3 (OpenAI)',
        description: 'High adherence to prompts. Requires API Key.',
        provider: this.models.get('openai')
      },
      {
        id: 'stability',
        name: 'Stable Diffusion XL (Stability)',
        description: 'Artistic control. Requires API Key.',
        provider: this.models.get('stability')
      },
    ].map(m => {
      const prov = m.provider as any;
      return {
        id: m.id,
        name: m.name,
        description: m.description,
        configured: prov ? (prov.isConfigured ? prov.isConfigured() : true) : false,
        apiKey: prov && prov.getApiKey ? prov.getApiKey() : undefined
      };
    });
  }

  public getConfiguredModels(): IModelProvider[] {
    return Array.from(this.models.values()).filter(m => m.isConfigured());
  }

  public async generateWithModel(modelId: string, prompt: string, params?: GenerationParams): Promise<string> {
    const model = this.models.get(modelId);
    if (!model) {
      throw new Error(`Model ${modelId} not found`);
    }
    if (!model.isConfigured()) {
      throw new Error(`Model ${modelId} is not configured. Please add your API Key in Settings.`);
    }
    return model.generateIcon(prompt, params);
  }
}
