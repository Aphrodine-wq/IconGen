
// scripts/test-ai-pipeline.ts
import { HuggingFaceImageEngine } from '../electron/ai/HuggingFaceImageEngine.js';

// Mock Electron Store
class MockStore {
    private store: Record<string, any> = {};

    constructor() {
        // Check for HF Token in environment
        const envToken = process.env.HF_TOKEN;
        if (envToken) {
            console.log('Found HF_TOKEN in environment');
            this.store['hfToken'] = envToken;
        }
    }

    get(key: string) {
        return this.store[key];
    }

    set(key: string, value: any) {
        this.store[key] = value;
    }
}

// Mock Model Provider Interface
interface IModelProvider {
    id: string;
    generateIcon(prompt: string, params?: any): Promise<string>;
}

async function runTest() {
    console.log('--- Starting AI Pipeline Test ---');

    // Check Token
    if (!process.env.HF_TOKEN) {
        console.error('ERROR: HF_TOKEN environment variable is missing.');
        console.error('Please run with: $env:HF_TOKEN="your_token"; npx tsx scripts/test-ai-pipeline.ts');
        process.exit(1);
    }

    // Initialize Engine with Mock Store
    const mockStore = new MockStore() as any;
    const engine = new HuggingFaceImageEngine(mockStore);

    console.log('Engine Initialized:', engine.name);

    // Test Prompt
    const prompt = "A futuristic glowing crystal cube, cyberpunk style";
    console.log(`\nGenerating Icon for prompt: "${prompt}"...`);

    try {
        const startTime = Date.now();
        const resultBase64 = await engine.generateIcon(prompt, {
            quality: 'Balanced', // Test the multi-stage pipeline
            width: 1024,
            height: 1024
        });
        const duration = (Date.now() - startTime) / 1000;

        console.log(`\nSUCCESS! Generation took ${duration.toFixed(2)}s`);

        // Save Result
        const fs = await import('fs');
        const path = await import('path');

        // Strip header
        const base64Data = resultBase64.replace(/^data:image\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, 'base64');

        const outputPath = path.resolve('test-output.png');
        fs.writeFileSync(outputPath, buffer);
        console.log(`Saved output to: ${outputPath}`);

    } catch (error: any) {
        console.error('\nFAILED: Generation Loop encountered an error.');
        console.error(error);
    }
}

runTest();
