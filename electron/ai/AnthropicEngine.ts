import Store from 'electron-store';
import fetch from 'node-fetch';
import { GenerationParams } from './ModelProvider';

const store = new Store();

export class AnthropicEngine {
  private apiKey: string = '';

  constructor() {
    this.initialize();
  }

  public initialize() {
    this.apiKey = ((store as any).get('anthropicApiKey') as string) || '';
  }

  public getApiKey(): string {
    return this.apiKey;
  }

  public setApiKey(key: string) {
    this.apiKey = key;
    (store as any).set('anthropicApiKey', key);
  }

  public isConfigured(): boolean {
    return this.apiKey.length > 0;
  }

  public async generateIcon(prompt: string, params?: GenerationParams): Promise<string> {
    if (!this.apiKey) {
      throw new Error("Anthropic API Key not configured. Please go to Settings.");
    }

    // Note: Anthropic Claude Vision can generate images but requires specific format
    // This is a placeholder implementation - actual implementation would use Claude's vision API
    const enhancedPrompt = `Create an app icon: ${prompt}, minimalistic, vector style, flat design, white background, high quality, 4k, ios style`;

    // For now, throw informative error as this requires Claude Vision API integration
    throw new Error(
      "Anthropic Claude Vision integration coming soon. " +
      "This will use Claude's vision capabilities to generate high-quality icons."
    );
  }
}


