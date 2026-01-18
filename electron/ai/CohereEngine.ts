import Store from 'electron-store';
import fetch from 'node-fetch';
import { GenerationParams } from './ModelProvider';

const store = new Store();

export class CohereEngine {
  private apiKey: string = '';

  constructor() {
    this.initialize();
  }

  public initialize() {
    this.apiKey = ((store as any).get('cohereApiKey') as string) || '';
  }

  public getApiKey(): string {
    return this.apiKey;
  }

  public setApiKey(key: string) {
    this.apiKey = key;
    (store as any).set('cohereApiKey', key);
  }

  public isConfigured(): boolean {
    return this.apiKey.length > 0;
  }

  public async generateIcon(prompt: string, params?: GenerationParams): Promise<string> {
    if (!this.apiKey) {
      throw new Error("Cohere API Key not configured. Please go to Settings.");
    }

    // Cohere doesn't have image generation, but could be used for prompt enhancement
    // This is a placeholder for future integration
    throw new Error(
      "Cohere integration coming soon. " +
      "This will use Cohere's language models for prompt enhancement and optimization."
    );
  }
}


