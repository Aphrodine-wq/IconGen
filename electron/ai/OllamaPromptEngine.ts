import Store from 'electron-store';

export class OllamaPromptEngine {
    private baseUrl: string;
    private model: string;
    private store: Store;

    constructor(store: Store) {
        this.store = store;
        this.baseUrl = (this.store as any).get('ollamaUrl') || 'http://localhost:11434';
        this.model = (this.store as any).get('ollamaModel') || 'llama3';
    }

    public setConfig(url: string, model: string) {
        this.baseUrl = url;
        this.model = model;
        (this.store as any).set('ollamaUrl', url);
        (this.store as any).set('ollamaModel', model);
    }

    public isEnabled(): boolean {
        return !!(this.store as any).get('useOllama');
    }

    public async expandPrompt(basePrompt: string): Promise<string> {
        if (!this.isEnabled()) {
            return basePrompt;
        }

        try {
            console.log(`[Ollama] Expanding prompt: ${basePrompt}`);
            
            const systemPrompt = `You are an expert AI Art Prompt Engineer specializing in iOS App Icons. 
            Your task is to take a simple user concept and expand it into a detailed, professional image generation prompt.
            
            Focus on:
            - Minimalist, flat, vector style
            - Clean geometry and simple shapes
            - Professional color palettes (Apple Design Award style)
            - White or simple gradient backgrounds
            - No text, no letters
            
            Return ONLY the expanded prompt. Do not add conversational filler.`;

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

            try {
                const response = await fetch(`${this.baseUrl}/api/generate`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        model: this.model,
                        prompt: `${systemPrompt}\n\nUser Concept: ${basePrompt}\n\nExpanded Prompt:`,
                        stream: false,
                        options: {
                            temperature: 0.7
                        }
                    }),
                    signal: controller.signal
                });

                clearTimeout(timeoutId);

                if (!response.ok) {
                    throw new Error(`Ollama API error: ${response.statusText}`);
                }

                const data = await response.json() as any;
                const expanded = data.response.trim();
                
                console.log(`[Ollama] Expanded result: ${expanded}`);
                return expanded;
            } catch (fetchError: any) {
                clearTimeout(timeoutId);
                throw fetchError;
            }

        } catch (error: any) {
            console.warn('[Ollama] Failed to expand prompt, falling back to original:', error.message);
            // If it's a timeout or connection error, we just return the original prompt
            return basePrompt;
        }
    }
}
