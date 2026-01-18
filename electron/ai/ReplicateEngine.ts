import Store from 'electron-store';
import fetch from 'node-fetch';
import { GenerationParams } from './ModelProvider';

const store = new Store();

export class ReplicateEngine {
  private apiKey: string = '';

  constructor() {
    this.initialize();
  }

  public initialize() {
    this.apiKey = ((store as any).get('replicateApiKey') as string) || '';
  }

  public getApiKey(): string {
    return this.apiKey;
  }

  public setApiKey(key: string) {
    this.apiKey = key;
    (store as any).set('replicateApiKey', key);
  }

  public isConfigured(): boolean {
    return this.apiKey.length > 0;
  }

  public async generateIcon(prompt: string, params?: GenerationParams): Promise<string> {
    if (!this.apiKey) {
      throw new Error("Replicate API Key not configured. Please go to Settings.");
    }

    const enhancedPrompt = `App Icon, ${prompt}, minimalistic, vector style, flat design, white background, high quality, 4k, ios style`;

    // Using Stable Diffusion XL via Replicate
    const modelVersion = "stability-ai/sdxl:39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b";

    try {
      // Start prediction
      const startResponse = await fetch(
        `https://api.replicate.com/v1/predictions`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Token ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            version: modelVersion,
            input: {
              prompt: enhancedPrompt,
              width: params?.width || 1024,
              height: params?.height || 1024,
              num_outputs: 1,
              guidance_scale: params?.cfgScale || 7.5,
              num_inference_steps: params?.steps || 25,
            },
          }),
        }
      );

      if (!startResponse.ok) {
        const error = await startResponse.json();
        throw new Error(`Replicate API error: ${JSON.stringify(error)}`);
      }

      const prediction = await startResponse.json() as any;

      // Poll for completion
      let status = prediction.status as string;
      let currentPrediction = prediction;
      while (status === 'starting' || status === 'processing') {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const statusResponse = await fetch(
          `https://api.replicate.com/v1/predictions/${prediction.id}`,
          {
            headers: {
              'Authorization': `Token ${this.apiKey}`,
            },
          }
        );
        const statusData = await statusResponse.json() as any;
        status = statusData.status as string;
        currentPrediction = statusData;

        if (status === 'failed') {
          throw new Error('Replicate prediction failed');
        }
      }

      if (status !== 'succeeded' || !currentPrediction.output || !currentPrediction.output[0]) {
        throw new Error('Replicate prediction did not complete successfully');
      }

      // Download the image
      const imageUrl = currentPrediction.output[0] as string;
      const imageResponse = await fetch(imageUrl);
      const arrayBuffer = await imageResponse.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      return `data:image/png;base64,${buffer.toString('base64')}`;
    } catch (error: any) {
      console.error("Replicate Generation Error:", error);
      throw new Error(error.message || "Failed to generate image with Replicate");
    }
  }
}

