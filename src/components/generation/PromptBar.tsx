import { Wand2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useGenerationStore } from "@/store/generationStore";
import { cn } from "@/lib/utils";
import * as React from 'react';

import { STYLE_PRESETS } from "@/data/styles";
import { PromptMagicWand } from "@/components/generation/PromptMagicWand";

// Stable selectors outside component to prevent re-creation
const selectPrompt = (state: any) => state.prompt;
const selectSetPrompt = (state: any) => state.setPrompt;
const selectStatus = (state: any) => state.status;
const selectSetStatus = (state: any) => state.setStatus;
const selectSetProgress = (state: any) => state.setProgress;
const selectSelectedModel = (state: any) => state.selectedModel;
const selectSteps = (state: any) => state.steps;
const selectCfgScale = (state: any) => state.cfgScale;
const selectAspectRatio = (state: any) => state.aspectRatio;
const selectSeed = (state: any) => state.seed;
const selectWidth = (state: any) => state.width;
const selectHeight = (state: any) => state.height;
const selectQuality = (state: any) => state.quality;
const selectSelectedStyleId = (state: any) => state.selectedStyleId;

export function PromptBar() {
  const prompt = useGenerationStore(selectPrompt);
  const setPrompt = useGenerationStore(selectSetPrompt);
  const status = useGenerationStore(selectStatus);
  const setStatus = useGenerationStore(selectSetStatus);
  const setProgress = useGenerationStore(selectSetProgress);
  const selectedModel = useGenerationStore(selectSelectedModel);
  const steps = useGenerationStore(selectSteps);
  const cfgScale = useGenerationStore(selectCfgScale);
  const aspectRatio = useGenerationStore(selectAspectRatio);
  const seed = useGenerationStore(selectSeed);
  const width = useGenerationStore(selectWidth);
  const height = useGenerationStore(selectHeight);
  const quality = useGenerationStore(selectQuality);
  const selectedStyleId = useGenerationStore(selectSelectedStyleId);

  const handleGenerate = () => {
    setStatus('generating');
    setProgress(0);

    // Find style modifier
    const stylePreset = STYLE_PRESETS.find(s => s.id === selectedStyleId);
    const styleModifier = stylePreset ? stylePreset.msg : '';
    const finalPrompt = prompt + styleModifier;

    // Send IPC message to main process with selected model
    window.electron.send('toMain', {
      type: 'GENERATE_ICON',
      payload: {
        prompt: finalPrompt,
        modelId: selectedModel,
        steps,
        cfgScale,
        aspectRatio,
        seed,
        width,
        height,
        quality,
      }
    });
  };

  const handleMagicEnhance = () => {
    if (!prompt) return;

    // We use the same status/progress for feedback
    setStatus('generating');
    // Ideally we'd have a separate 'enhancing' status, but 'generating' blocks inputs which is what we want

    window.electron.send('toMain', {
      type: 'EXPAND_PROMPT',
      payload: { prompt }
    });
  };

  // IPC listeners are now handled in the parent component via useIpcListeners hook
  // to prevent re-render loops and duplicate listeners.

  return (
    <div className="w-full glass p-4 space-y-3 z-10 relative">
      <div className="flex items-start gap-3">
        <div className="flex-1 relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your icon (e.g., 'A futuristic robot head, neon blue accents, dark background, 3d render, octane style')"
            className="w-full h-24 bg-ios-surface dark:bg-ios-surface-dark border border-ios-separator/30 rounded-xl p-4 text-sm resize-none focus:ring-2 focus:ring-ios-primary/50 focus:outline-none transition-all placeholder:text-ios-text-secondary"
            disabled={status === 'generating'}
          />
          <div className="absolute bottom-3 right-3 flex items-center gap-2">
            <span className="text-xs text-ios-text-secondary bg-ios-background/80 px-2 py-1 rounded-md">
              {prompt.length} chars
            </span>
            <PromptMagicWand
              prompt={prompt}
              onEnhancedPrompt={setPrompt}
              disabled={status === 'generating'}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Button
            variant="secondary"
            size="icon"
            title="Magic Enhance with Ollama"
            onClick={handleMagicEnhance}
            disabled={status === 'generating' || !prompt}
            className="h-10 w-10 text-ios-primary hover:text-ios-primary hover:bg-ios-primary/10"
          >
            <Sparkles className="w-5 h-5" />
          </Button>
          <Button
            variant="default"
            className={cn("h-12 px-6 shadow-lg shadow-ios-primary/20", status === 'generating' && "opacity-80 cursor-wait")}
            disabled={status === 'generating'}
            onClick={handleGenerate}
          >
            {status === 'generating' ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Generating...</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Wand2 className="w-4 h-4" />
                <span>Generate</span>
              </div>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
