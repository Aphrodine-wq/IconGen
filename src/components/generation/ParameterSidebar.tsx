import { useGenerationStore, AspectRatio } from "@/store/generationStore";
import { Input } from "@/components/ui/Input";
import { Monitor, Smartphone, Layout, Hash, Zap, Brain, ImagePlus, Upload, Trash2, Palette, Dna } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandKitEditor, useBrandKitStore } from "@/components/brand/BrandKitEditor";
import { IconDNAExtractor } from "@/components/dna/IconDNAExtractor";
import * as React from 'react';

// Stable selectors outside component to prevent re-creation
const selectAspectRatio = (state: any) => state.aspectRatio;
const selectSetAspectRatio = (state: any) => state.setAspectRatio;
const selectSteps = (state: any) => state.steps;
const selectSetSteps = (state: any) => state.setSteps;
const selectCfgScale = (state: any) => state.cfgScale;
const selectSetCfgScale = (state: any) => state.setCfgScale;
const selectSeed = (state: any) => state.seed;
const selectSetSeed = (state: any) => state.setSeed;
const selectSelectedModel = (state: any) => state.selectedModel;
const selectSetSelectedModel = (state: any) => state.setSelectedModel;
const selectReferenceImage = (state: any) => state.referenceImage;
const selectSetReferenceImage = (state: any) => state.setReferenceImage;

export function ParameterSidebar() {
  const aspectRatio = useGenerationStore(selectAspectRatio);
  const setAspectRatio = useGenerationStore(selectSetAspectRatio);
  const steps = useGenerationStore(selectSteps);
  const setSteps = useGenerationStore(selectSetSteps);
  const cfgScale = useGenerationStore(selectCfgScale);
  const setCfgScale = useGenerationStore(selectSetCfgScale);
  const seed = useGenerationStore(selectSeed);
  const setSeed = useGenerationStore(selectSetSeed);
  const selectedModel = useGenerationStore(selectSelectedModel);
  const setSelectedModel = useGenerationStore(selectSetSelectedModel);
  const referenceImage = useGenerationStore(selectReferenceImage);
  const setReferenceImage = useGenerationStore(selectSetReferenceImage);

  const [availableModels, setAvailableModels] = React.useState<Array<{ id: string, name: string, configured: boolean }>>([]);
  const [useOllama, setUseOllama] = React.useState(false);

  React.useEffect(() => {
    window.electron.send('toMain', { type: 'GET_AVAILABLE_MODELS' });
    window.electron.send('toMain', { type: 'GET_SETTINGS' });

    const cleanup = window.electron.on('fromMain', (data: any) => {
      if (data.type === 'AVAILABLE_MODELS') {
        setAvailableModels(data.payload);
      } else if (data.type === 'SETTINGS_LOADED') {
        if (data.payload.useOllama !== undefined) setUseOllama(data.payload.useOllama);
      }
    });

    return cleanup;
  }, []);

  const ratios: { label: string; value: AspectRatio; icon: any }[] = [
    { label: "1:1", value: "1:1", icon: Hash },
    { label: "16:9", value: "16:9", icon: Monitor },
    { label: "9:16", value: "9:16", icon: Smartphone },
  ];

  const qualityPresets = ['Fast', 'Balanced', 'High'] as const;

  return (
    <div className="w-[320px] glass-sidebar border-l border-ios-separator/20 h-full flex flex-col overflow-y-auto">
      <div className="p-4 border-b border-ios-separator/10">
        <h2 className="font-semibold text-sm uppercase tracking-wider text-ios-text-secondary">Configuration</h2>
      </div>

      <div className="p-6 space-y-8">
        {/* AI Model Selector */}
        <div className="space-y-3">
          <label className="text-sm font-medium flex items-center gap-2">
            <Brain className="w-4 h-4 text-ios-primary" />
            AI Model
          </label>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="w-full bg-ios-surface dark:bg-ios-surface-dark border border-ios-separator/30 rounded-xl p-3 text-sm focus:ring-2 focus:ring-ios-primary/50 focus:outline-none transition-all"
          >
            {availableModels.map((model) => (
              <option key={model.id} value={model.id} disabled={!model.configured}>
                {model.name} {model.configured ? '' : '(Not Configured)'}
              </option>
            ))}
          </select>
          {availableModels.find(m => m.id === selectedModel && !m.configured) && (
            <p className="text-xs text-ios-warning flex items-center gap-1">
              ⚠️ Configure this model in Settings to use it
            </p>
          )}
          {useOllama && (
            <p className="text-[10px] text-ios-success flex items-center gap-1 mt-1">
              ✨ Local Ollama Prompt Expansion Active
            </p>
          )}
        </div>

        {/* Reference Image */}
        <div className="space-y-3">
          <label className="text-sm font-medium flex items-center gap-2">
            <ImagePlus className="w-4 h-4 text-ios-primary" />
            Reference Image
          </label>

          {referenceImage ? (
            <div className="relative group rounded-xl overflow-hidden border border-ios-separator/30 bg-ios-surface aspect-square">
              <img src={referenceImage} alt="Reference" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button onClick={() => setReferenceImage(null)} className="p-2 bg-red-500/80 text-white rounded-full hover:bg-red-600 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => window.electron.send('toMain', { type: 'IMPORT_REFERENCE_IMAGE' })}
              className="w-full aspect-[4/3] rounded-xl border-2 border-dashed border-ios-separator/20 flex flex-col items-center justify-center gap-2 hover:bg-ios-surface hover:border-ios-primary/30 transition-all text-ios-text-secondary"
            >
              <Upload className="w-5 h-5 opacity-50" />
              <span className="text-xs">Upload Image</span>
            </button>
          )}
        </div>

        {/* Quality Preset - Replaces Steps for better UX */}
        <div className="space-y-3">
          <label className="text-sm font-medium flex items-center gap-2">
            <Zap className="w-4 h-4 text-ios-warning" />
            Quality
          </label>
          <div className="grid grid-cols-3 gap-2">
            {qualityPresets.map((preset) => (
              <button
                key={preset}
                onClick={() => useGenerationStore.getState().setQuality(preset)}
                className={cn(
                  "flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-xs font-medium gap-2",
                  useGenerationStore(state => state.quality) === preset
                    ? "border-ios-primary bg-ios-primary/10 text-ios-primary"
                    : "border-ios-separator/20 hover:bg-ios-surface hover:border-ios-separator/40 text-ios-text-secondary"
                )}
              >
                {preset}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-ios-text-secondary mt-1">
            {useGenerationStore(state => state.quality) === 'Fast' && "Stage 1: Z-Image-Turbo (Draft Only)"}
            {useGenerationStore(state => state.quality) === 'Balanced' && "Stage 1-3: Draft > Refine > Critique"}
            {useGenerationStore(state => state.quality) === 'High' && "Full 5-Stack: Draft > Refine > Critique > Edit > Upscale"}
          </p>
        </div>

        {/* Aspect Ratio */}
        <div className="space-y-3">
          <label className="text-sm font-medium flex items-center gap-2">
            <Layout className="w-4 h-4 text-ios-primary" />
            Aspect Ratio
          </label>
          <div className="grid grid-cols-3 gap-2">
            {ratios.map((r) => (
              <button
                key={r.value}
                onClick={() => setAspectRatio(r.value)}
                className={cn(
                  "flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-xs font-medium gap-2",
                  aspectRatio === r.value
                    ? "border-ios-primary bg-ios-primary/10 text-ios-primary"
                    : "border-ios-separator/20 hover:bg-ios-surface hover:border-ios-separator/40 text-ios-text-secondary"
                )}
              >
                <r.icon className="w-5 h-5" />
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* CFG Scale */}
        <div className="space-y-4">
          <div className="flex justify-between">
            <label className="text-sm font-medium">Guidance Scale (CFG)</label>
            <span className="text-xs font-mono bg-ios-surface px-2 py-0.5 rounded border border-ios-separator/20">{cfgScale}</span>
          </div>
          <input
            type="range"
            min="1"
            max="5"
            step="0.1"
            value={cfgScale}
            onChange={(e) => setCfgScale(parseFloat(e.target.value))}
            className="w-full accent-ios-primary h-1.5 bg-ios-separator/20 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Seed */}
        <div className="space-y-3">
          <label className="text-sm font-medium">Seed</label>
          <div className="flex gap-2">
            <Input
              type="number"
              placeholder="Random (-1)"
              value={seed ?? ''}
              onChange={(e) => setSeed(e.target.value ? parseInt(e.target.value) : null)}
              className="font-mono text-xs"
            />
            <button
              onClick={() => setSeed(null)}
              className="p-2 rounded-lg border border-ios-separator/20 hover:bg-ios-surface"
              title="Randomize"
            >
              🎲
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-ios-separator/20 my-4" />

        {/* Brand Kit Editor */}
        <BrandKitEditor />

        {/* Divider */}
        <div className="border-t border-ios-separator/20 my-4" />

        {/* Icon DNA Extractor - THE COOL FEATURE */}
        <IconDNAExtractor
          onApplyDNA={(dna) => {
            // Apply the extracted DNA to the prompt
            const currentPrompt = useGenerationStore.getState().prompt;
            const enhancedPrompt = currentPrompt + ', ' + dna.promptSuggestion;
            useGenerationStore.getState().setPrompt(enhancedPrompt);
          }}
        />
      </div>
    </div>
  );
}

export default ParameterSidebar;
