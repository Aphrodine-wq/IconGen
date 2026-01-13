import * as ort from 'onnxruntime-node';
import { Jimp } from 'jimp';
import path from 'path';
import fs from 'fs';
import { app } from 'electron';
import fetch from 'node-fetch';

export class UpscaleEngine {
  private session: ort.InferenceSession | null = null;
  private modelPath: string;

  constructor() {
    this.modelPath = path.join(app.getPath('userData'), 'models', 'realesrgan.onnx');
    this.ensureModel();
  }

  private async ensureModel() {
    if (!fs.existsSync(path.dirname(this.modelPath))) {
      fs.mkdirSync(path.dirname(this.modelPath), { recursive: true });
    }

    if (!fs.existsSync(this.modelPath)) {
      console.log("Downloading Real-ESRGAN model...");
      // Using a known public CDN for Real-ESRGAN x4 Plus ONNX
      const url = "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-x4plus.onnx";
      const res = await fetch(url);
      const dest = fs.createWriteStream(this.modelPath);
      res.body!.pipe(dest);
    }
  }

  public async upscale(base64Image: string): Promise<string> {
    if (!fs.existsSync(this.modelPath)) {
        throw new Error("Upscale model is downloading. Please try again in a moment.");
    }

    if (!this.session) {
        this.session = await ort.InferenceSession.create(this.modelPath, {
            executionProviders: ['cpu'] // Use 'dml' for Windows GPU if available, safe default is cpu
        });
    }

    // 1. Load Image
    const buffer = Buffer.from(base64Image.replace(/^data:image\/\w+;base64,/, ""), 'base64');
    const image = await Jimp.read(buffer);
    
    // Resize down if too big to avoid OOM on CPU (Real-ESRGAN is heavy)
    // For icons, 512x512 input -> 2048x2048 output is plenty
    if (image.width > 512) {
        // -1 is equivalent to Jimp.AUTO in older versions, maintaining aspect ratio
        image.resize({ w: 512, h: -1 });
    }

    const width = image.width;
    const height = image.height;
    const float32Data = new Float32Array(3 * width * height);

    // 2. Preprocess (HWC -> CHW, 0-255 -> 0-1)
    let i = 0;
    image.scan(0, 0, width, height, (x: number, y: number, idx: number) => {
        const r = image.bitmap.data[idx + 0] / 255.0;
        const g = image.bitmap.data[idx + 1] / 255.0;
        const b = image.bitmap.data[idx + 2] / 255.0;
        
        float32Data[i] = r;
        float32Data[i + width * height] = g;
        float32Data[i + 2 * width * height] = b;
        i++;
    });

    // 3. Inference
    const inputTensor = new ort.Tensor('float32', float32Data, [1, 3, height, width]);
    const feeds: Record<string, ort.Tensor> = {};
    feeds[this.session.inputNames[0]] = inputTensor;
    
    const results = await this.session.run(feeds);
    const output = results[this.session.outputNames[0]]; // 1, 3, 4H, 4W

    // 4. Postprocess
    const outHeight = height * 4;
    const outWidth = width * 4;
    const outData = output.data as Float32Array;
    
    const resultImage = new Jimp({ width: outWidth, height: outHeight });
    
    let p = 0;
    resultImage.scan(0, 0, outWidth, outHeight, (x: number, y: number, idx: number) => {
        // CHW -> HWC
        let r = outData[p];
        let g = outData[p + outWidth * outHeight];
        let b = outData[p + 2 * outWidth * outHeight];
        
        // Clamp 0-1 -> 0-255
        r = Math.min(Math.max(r * 255, 0), 255);
        g = Math.min(Math.max(g * 255, 0), 255);
        b = Math.min(Math.max(b * 255, 0), 255);

        resultImage.bitmap.data[idx + 0] = r;
        resultImage.bitmap.data[idx + 1] = g;
        resultImage.bitmap.data[idx + 2] = b;
        resultImage.bitmap.data[idx + 3] = 255; // Alpha
        p++;
    });

    const outBuffer = await resultImage.getBuffer("image/png");
    return `data:image/png;base64,${outBuffer.toString('base64')}`;
  }
}
