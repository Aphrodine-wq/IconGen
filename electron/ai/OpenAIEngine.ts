import OpenAI from 'openai';
import Store from 'electron-store';

const store = new Store();

export class OpenAIEngine {
  private openai: OpenAI | null = null;

  constructor() {
    this.initialize();
  }

  public initialize() {
    const apiKey = (store as any).get('openaiKey') as string;
    if (apiKey) {
      this.openai = new OpenAI({ apiKey, dangerouslyAllowBrowser: true });
    }
  }

  public getApiKey(): string {
    return ((store as any).get('openaiKey') as string) || '';
  }

  public setApiKey(key: string) {
    (store as any).set('openaiKey', key);
    this.initialize();
  }

  public isConfigured(): boolean {
    return this.getApiKey().length > 0;
  }

  public async generateIcon(prompt: string): Promise<string> {
    if (!this.openai) {
      throw new Error("OpenAI API Key not configured. Please go to Settings.");
    }

    const enhancedPrompt = `App Icon, ${prompt}, minimalistic, vector style, flat design, white background, high quality, 4k, ios style`;

    try {
      const response = await this.openai.images.generate({
        model: "dall-e-3",
        prompt: enhancedPrompt,
        n: 1,
        size: "1024x1024",
        response_format: "b64_json",
        quality: "standard",
        style: "vivid"
      });

      // @ts-ignore
      const b64 = response.data[0].b64_json;
      if (!b64) throw new Error("No image data received");

      return `data:image/png;base64,${b64}`;
    } catch (error: any) {
      console.error("OpenAI Generation Error:", error);
      throw new Error(error.message || "Failed to generate image");
    }
  }
}
