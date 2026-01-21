import { HfInference } from '@huggingface/inference';
import Store from 'electron-store';
import { IModelProvider, GenerationParams } from './ModelProvider';
import { OllamaPromptEngine } from './OllamaPromptEngine';

export class HuggingFaceImageEngine implements IModelProvider {
    public id = 'huggingface-stack';
    public name = 'Hugging Face 5-Stack System';
    public type = 'api' as const;
    public description = '5-Stage Orchestration: Draft > Refine > Critique > Edit > Upscale (with Ollama)';

    private hf: HfInference | null = null;
    private ollama: OllamaPromptEngine;
    private store: Store;

    constructor(store: Store) {
        this.store = store;
        this.ollama = new OllamaPromptEngine(store);
        this.initialize();
    }

    public initialize() {
        const token = (this.store as any).get('hfToken') as string;
        console.log('[HF Stack] Initializing. Token found:', !!token);
        if (token) {
            this.hf = new HfInference(token);
        }
    }

    public isConfigured(): boolean {
        return !!(this.store as any).get('hfToken');
    }

    public getApiKey(): string {
        return ((this.store as any).get('hfToken') as string) || '';
    }

    public setApiKey(key: string) {
        (this.store as any).set('hfToken', key);
        this.initialize();
    }

    public async generateIcon(prompt: string, params?: GenerationParams): Promise<string> {
        if (!this.hf) {
            throw new Error("HuggingFace Token not configured. Please go to Settings.");
        }

        // --- STEP 0: OLLAMA PROMPT EXPANSION ---
        let finalPrompt = prompt;
        if (this.ollama.isEnabled()) {
            try {
                console.log('[HF Stack] Attempting Ollama expansion...');
                finalPrompt = await this.ollama.expandPrompt(prompt);
            } catch (e) {
                console.warn('[HF Stack] Ollama expansion failed unexpectedly, using original prompt.', e);
                finalPrompt = prompt;
            }
        }

        const quality = params?.quality || 'Balanced';
        console.log(`[HF 5-Stack] Starting generation pipeline. Quality: ${quality}`);
        console.log(`[HF 5-Stack] Prompt: ${finalPrompt}`);

        // --- STAGE 1: FAST DRAFT (Z-Image-Turbo) ---
        // Purpose: Shape, balance, color blocking
        console.log('[HF 5-Stack] Stage 1: Drafting with Tongyi-MAI/Z-Image-Turbo');
        const draftPrompt = `App Icon, ${finalPrompt}, vector flat design, minimalistic, white background, centered, ios style, high contrast, clean lines, no text, simple shapes`;

        let currentImageBlob: Blob;

        try {
            const draftResponse = await this.hf.textToImage({
                model: 'Tongyi-MAI/Z-Image-Turbo',
                inputs: draftPrompt,
                parameters: {
                    width: 1024,
                    height: 1024,
                    num_inference_steps: 4, // Low steps for speed
                    guidance_scale: 1.5,
                }
            });
            currentImageBlob = draftResponse as unknown as Blob;
        } catch (error) {
            console.warn('[HF Stack] Stage 1 failed, falling back to FLUX.1-schnell', error);
            try {
                // Fallback to FLUX if specific model fails
                const fallbackResponse = await this.hf.textToImage({
                    model: 'black-forest-labs/FLUX.1-schnell',
                    inputs: draftPrompt,
                    parameters: { width: 1024, height: 1024 }
                });
                currentImageBlob = fallbackResponse as unknown as Blob;
            } catch (fluxError) {
                console.warn('[HF Stack] FLUX failed, falling back to SDXL', fluxError);
                try {
                    // Final Fallback: SDXL (Reliable, older, often free)
                    const finalResponse = await this.hf.textToImage({
                        model: 'stabilityai/stable-diffusion-xl-base-1.0',
                        inputs: draftPrompt,
                        parameters: { width: 1024, height: 1024 }
                    });
                    currentImageBlob = finalResponse as unknown as Blob;
                } catch (sdxlError) {
                    console.warn('[HF Stack] SDXL failed, falling back to SD 1.5 (Last Resort)', sdxlError);
                    // Last Resort: SD 1.5 (Ancient but usually available)
                    const lastResortResponse = await this.hf.textToImage({
                        model: 'runwayml/stable-diffusion-v1-5',
                        inputs: draftPrompt,
                        parameters: { width: 512, height: 512 } // 512 for SD 1.5
                    });
                    currentImageBlob = lastResortResponse as unknown as Blob;
                }
            }
        }

        // Fast Preset: Stop here
        if (quality === 'Fast') {
            return this.blobToBase64(currentImageBlob);
        }

        // --- STAGE 2: DETAIL REFINEMENT (Qwen-Image) ---
        // Purpose: Clean edges, sharper forms, prompt accuracy
        console.log('[HF Stack] Stage 2: Refining with Qwen/Qwen-Image');
        const refinePrompt = `App Icon, ${prompt}, highly detailed, sharp focus, professional vector art, 8k resolution, polished, clear edges, no blur`;

        try {
            const refineResponse = await this.hf.imageToImage({
                model: 'Qwen/Qwen-Image',
                inputs: currentImageBlob,
                parameters: {
                    prompt: refinePrompt,
                    strength: 0.75, // Moderate strength for refinement
                    num_inference_steps: 20,
                }
            });
            currentImageBlob = refineResponse as unknown as Blob;
        } catch (error) {
            console.error('[HF Stack] Stage 2 failed, returning previous stage', error);
            // Graceful degradation
            if (quality === 'Balanced') return this.blobToBase64(currentImageBlob);
        }

        // --- STAGE 3: SEMANTIC CRITIQUE (GLM-Image) ---
        // Purpose: Reduce noise, strengthen silhouette, professional UI standards
        console.log('[HF Stack] Stage 3: Critiquing with zai-org/GLM-Image');
        const critiquePrompt = `Professional iOS App Icon, ${finalPrompt}, perfect geometry, clean silhouette, apple design award style, award winning, legible at small sizes, no artifacts`;

        try {
            const critiqueResponse = await this.hf.imageToImage({
                model: 'zai-org/GLM-Image',
                inputs: currentImageBlob,
                parameters: {
                    prompt: critiquePrompt,
                    strength: 0.3, // Subtle strength for critique/polish
                    num_inference_steps: 30,
                }
            });
            currentImageBlob = critiqueResponse as unknown as Blob;
        } catch (error) {
            console.error('[HF Stack] Stage 3 failed, returning previous stage', error);
            if (quality === 'Balanced') return this.blobToBase64(currentImageBlob);
        }

        // Balanced Preset: Stop here
        if (quality === 'Balanced') {
            return this.blobToBase64(currentImageBlob);
        }

        // --- STAGE 4: TARGETED EDIT PASS (Qwen-Image-Edit-2511-Lightning) ---
        // Purpose: Surgical corrections, remove artifacts, normalize
        console.log('[HF Stack] Stage 4: Editing with lightx2v/Qwen-Image-Edit-2511-Lightning');
        const editPrompt = `Fix artifacts, simplify shapes, correct symmetry, normalize stroke weight, remove noise, clean background, make professional`;

        try {
            const editResponse = await this.hf.imageToImage({
                model: 'lightx2v/Qwen-Image-Edit-2511-Lightning',
                inputs: currentImageBlob,
                parameters: {
                    prompt: editPrompt,
                    strength: 0.4, // Targeted fixes
                    num_inference_steps: 10, // Lightning is fast
                }
            });
            currentImageBlob = editResponse as unknown as Blob;
        } catch (error) {
            console.error('[HF Stack] Stage 4 failed, returning previous stage', error);
            // Continue to upscale if possible, or return current
        }

        // --- STAGE 5: FINAL UPSCALE (Qwen-Image-Edit-2511-Upscale2K) ---
        // Purpose: High-resolution export without distortion
        console.log('[HF Stack] Stage 5: Upscaling with valiantcat/Qwen-Image-Edit-2511-Upscale2K');
        const upscalePrompt = `High resolution, 4k, 8k, sharp, crisp, detailed, no blur, icon export quality`;

        try {
            const upscaleResponse = await this.hf.imageToImage({
                model: 'valiantcat/Qwen-Image-Edit-2511-Upscale2K',
                inputs: currentImageBlob,
                parameters: {
                    prompt: upscalePrompt,
                    strength: 0.15, // Low strength to preserve structure while upscaling/sharpening
                    num_inference_steps: 20,
                }
            });
            currentImageBlob = upscaleResponse as unknown as Blob;
        } catch (error) {
            console.error('[HF Stack] Stage 5 failed, returning previous stage', error);
        }

        return this.blobToBase64(currentImageBlob);
    }

    private async blobToBase64(blob: Blob): Promise<string> {
        const arrayBuffer = await blob.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        return `data:image/png;base64,${buffer.toString('base64')}`;
    }
}
