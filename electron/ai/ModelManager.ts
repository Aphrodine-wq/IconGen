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
  {
    id: 'tinysd-onnx',
    name: 'Starter Model (ResNet-50)',
    files: ['model.onnx'],
    size: '102 MB',
    // Verified working URL from Xenova (High Availability)
    url: 'https://huggingface.co/Xenova/resnet-50/resolve/main/onnx/model.onnx'
  },
  {
    id: 'vit-gpt2-captioning',
    name: 'Image Captioning (Vit-GPT2)',
    files: ['encoder_model.onnx'],
    size: '230 MB',
    url: 'https://huggingface.co/Xenova/vit-gpt2-image-captioning/resolve/main/onnx/encoder_model.onnx'
  },
  {
    id: 'sdxl-turbo-onnx',
    name: 'SDXL Turbo (High Quality)',
    files: ['sdxl_turbo.onnx'],
    size: '1.4 GB',
    url: 'https://huggingface.co/stabilityai/sdxl-turbo/resolve/main/sd_xl_turbo_1.0.onnx'
  },
  {
    id: 'lcm-dreamshaper',
    name: 'LCM Dreamshaper (Real-Time)',
    files: ['lcm_dreamshaper.onnx'],
    size: '1.1 GB',
    url: 'https://huggingface.co/SimianLuo/LCM_Dreamshaper_v7/resolve/main/unet/model.onnx'
  },
  {
    id: 'swinir-large',
    name: 'SwinIR Large (Pro Upscaler)',
    files: ['swinir_large.onnx'],
    size: '140 MB',
    url: 'https://github.com/Start9/swinir-onnx/releases/download/v1.0.0/swinir_large.onnx'
  }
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

    const fileUrl = model.url;
    const destPath = path.join(this.modelsPath, model.files[0]);

    await this.downloadFile(fileUrl, destPath, onProgress);
  }

  public async downloadCustomModel(url: string, filename: string, onProgress: (progress: number) => void): Promise<string> {
    const destPath = path.join(this.modelsPath, filename);
    await this.downloadFile(url, destPath, onProgress);
    return destPath;
  }

  private async downloadFile(url: string, destPath: string, onProgress: (progress: number) => void): Promise<void> {
    const res = await fetch(url);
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
        if (fs.existsSync(destPath)) {
          fs.unlinkSync(destPath); // Delete partial file
        }
        reject(err);
      });
    });
  }
}
