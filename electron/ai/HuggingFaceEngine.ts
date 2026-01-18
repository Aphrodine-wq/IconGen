import { HfInference } from '@huggingface/inference';
import Store from 'electron-store';

interface StoreSchema {
  hfToken: string;
}

const store = new Store<StoreSchema>();

export class HuggingFaceEngine {
  private hf: HfInference | null = null;

  constructor() {
    this.initialize();
  }

  public initialize() {
    const token = (store as any).get('hfToken') as string;
    if (token) {
      this.hf = new HfInference(token);
    }
  }

  public getToken(): string {
    return ((store as any).get('hfToken') as string) || '';
  }

  public setToken(token: string) {
    (store as any).set('hfToken', token);
    this.initialize();
  }

  public async generateIcon(prompt: string): Promise<string> {
    if (!this.hf) {
      throw new Error("HuggingFace Token not configured. Please go to Settings.");
    }

    // FLUX Prompt Engineering for Icons
    const enhancedPrompt = `App Icon, ${prompt}, centered, vector style, flat design, white background, high quality, 4k, ios style, minimalistic, single object`;

    try {
      // Using FLUX.1-schnell (Fastest, High Quality, Free on Inference API)
      const response = await this.hf.textToImage({
        model: 'black-forest-labs/FLUX.1-schnell',
        inputs: enhancedPrompt,
        parameters: {
          width: 1024,
          height: 1024,
          // FLUX doesn't use guidance_scale/steps in the same way via simple API, 
          // but defaults are usually excellent.
        }
      });

      // Convert Blob to Base64
      const arrayBuffer = await (response as unknown as Blob).arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      return `data:image/png;base64,${buffer.toString('base64')}`;
      
    } catch (error: any) {
      console.error("HuggingFace Generation Error:", error);
      throw new Error(error.message || "Failed to generate image. Check your Token.");
    }
  }
}
