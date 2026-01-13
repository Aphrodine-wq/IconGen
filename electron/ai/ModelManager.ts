import fs from 'fs';
import path from 'path';
import { app } from 'electron';
import fetch from 'node-fetch';

export interface ModelInfo {
  id: string;
  name: string;
  files: string[];
  size: string;
  url: string; // Base URL for download
}

// Hardcoded catalog of available models (in a real app, this might come from an API)
const AVAILABLE_MODELS: ModelInfo[] = [
  {
    id: 'realesrgan-x4plus',
    name: 'Real-ESRGAN x4 Plus',
    files: ['realesrgan-x4plus.onnx'],
    size: '64 MB',
    url: 'https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-x4plus.onnx'
  },
  // We can add more models here like specific SD LoRAs or other upscalers
];

export class ModelManager {
  private modelsPath: string;

  constructor() {
    this.modelsPath = path.join(app.getPath('userData'), 'models');
    this.ensureModelsDir();
  }

  private ensureModelsDir() {
    if (!fs.existsSync(this.modelsPath)) {
      fs.mkdirSync(this.modelsPath, { recursive: true });
    }
  }

  public getModels() {
    // Check which models are installed
    return AVAILABLE_MODELS.map(model => {
      const isInstalled = model.files.every(file => 
        fs.existsSync(path.join(this.modelsPath, file))
      );
      
      return {
        ...model,
        status: isInstalled ? 'installed' : 'not_installed',
        progress: isInstalled ? 100 : 0
      };
    });
  }

  public async downloadModel(modelId: string, onProgress: (progress: number) => void): Promise<void> {
    const model = AVAILABLE_MODELS.find(m => m.id === modelId);
    if (!model) throw new Error(`Model ${modelId} not found`);

    // For now, we assume single file download for simplicity
    // In a complex scenario, we'd loop through files
    const fileUrl = model.url;
    const destPath = path.join(this.modelsPath, model.files[0]);

    const res = await fetch(fileUrl);
    if (!res.ok) throw new Error(`Failed to fetch model: ${res.statusText}`);

    const totalSize = parseInt(res.headers.get('content-length') || '0', 10);
    const dest = fs.createWriteStream(destPath);
    
    let downloadedSize = 0;

    return new Promise((resolve, reject) => {
        res.body!.on('data', (chunk) => {
            downloadedSize += chunk.length;
            if (totalSize > 0) {
                const progress = Math.round((downloadedSize / totalSize) * 100);
                onProgress(progress);
            }
            dest.write(chunk);
        });

        res.body!.on('end', () => {
            dest.end();
            resolve();
        });

        res.body!.on('error', (err) => {
            dest.close();
            fs.unlinkSync(destPath); // Delete partial file
            reject(err);
        });
    });
  }
}
