import Store from 'electron-store';
import fetch from 'node-fetch';
import { GenerationParams } from './ModelProvider';

const store = new Store();

export class StabilityAIEngine {
  private apiKey: string = '';

  constructor() {
    this.initialize();
  }

  public initialize() {
    this.apiKey = ((store as any).get('stabilityApiKey') as string) || '';
  }

  public getApiKey(): string {
    return this.apiKey;
  }

  public setApiKey(key: string) {
    this.apiKey = key;
    (store as any).set('stabilityApiKey', key);
  }

  public isConfigured(): boolean {
    return this.apiKey.length > 0;
  }

  public async generateIcon(prompt: string, params?: GenerationParams): Promise<string> {
    if (!this.apiKey) {
      throw new Error("Stability AI API Key not configured. Please go to Settings.");
    }

    const enhancedPrompt = `App Icon, ${prompt}, minimalistic, vector style, flat design, white background, high quality, 4k, ios style`;

    const width = params?.width || 1024;
    const height = params?.height || 1024;
    const steps = params?.steps || 30;
    const cfgScale = params?.cfgScale || 7;

    try {
      const response = await fetch(
        `https://api.stability.ai/v2beta/stable-image/generate/core`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Accept': 'image/*',
          },
          body: new URLSearchParams({
            prompt: enhancedPrompt,
            output_format: 'png',
            width: width.toString(),
            height: height.toString(),
            steps: steps.toString(),
            cfg_scale: cfgScale.toString(),
          }),
        }
      );

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Stability AI API error: ${error}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      return `data:image/png;base64,${buffer.toString('base64')}`;
    } catch (error: any) {
      console.error("Stability AI Generation Error:", error);
      throw new Error(error.message || "Failed to generate image with Stability AI");
    }
  }
}

