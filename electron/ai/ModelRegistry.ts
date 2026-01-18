import { IModelProvider, GenerationParams } from './ModelProvider';
import { HuggingFaceImageEngine } from './HuggingFaceImageEngine';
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
    // Hugging Face Pro Stack (New Default)
    const hfStackEngine = new HuggingFaceImageEngine(this.store);
    this.register({
      id: 'huggingface-stack',
      name: 'Hugging Face Image Stack (Pro)',
      type: 'api',
      description: 'Multi-model orchestration: Z-Image-Turbo + Qwen + GLM',
      isConfigured: () => hfStackEngine.isConfigured(),
      generateIcon: (prompt, params) => hfStackEngine.generateIcon(prompt, params),
      getApiKey: () => hfStackEngine.getApiKey(),
      setApiKey: (key: string) => hfStackEngine.setApiKey(key),
    });
  }

  public register(model: IModelProvider): void {
    this.models.set(model.id, model);
  }

  public getModel(id: string): IModelProvider | undefined {
    return this.models.get(id);
  }

  public getAllModels(): IModelProvider[] {
    return Array.from(this.models.values());
  }

  public getConfiguredModels(): IModelProvider[] {
    return Array.from(this.models.values()).filter(m => m.isConfigured());
  }

  public getDefaultModel(): IModelProvider | undefined {
    return this.models.get(this.defaultModelId);
  }

  public setDefaultModel(id: string): void {
    if (this.models.has(id)) {
      this.defaultModelId = id;
    }
  }

  public async generateWithModel(modelId: string, prompt: string, params?: GenerationParams): Promise<string> {
    const model = this.models.get(modelId);
    if (!model) {
      throw new Error(`Model ${modelId} not found`);
    }
    if (!model.isConfigured()) {
      throw new Error(`Model ${modelId} is not configured. Please check settings.`);
    }
    return model.generateIcon(prompt, params);
  }
}

