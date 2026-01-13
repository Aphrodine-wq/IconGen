import { useGenerationStore, AspectRatio } from "@/store/generationStore";
import { Input } from "@/components/ui/Input";
import { Monitor, Smartphone, Layout, Hash, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

// Stable selectors outside component to prevent re-creation
const selectAspectRatio = (state: any) => state.aspectRatio;
const selectSetAspectRatio = (state: any) => state.setAspectRatio;
const selectSteps = (state: any) => state.steps;
const selectSetSteps = (state: any) => state.setSteps;
const selectCfgScale = (state: any) => state.cfgScale;
const selectSetCfgScale = (state: any) => state.setCfgScale;
const selectSeed = (state: any) => state.seed;
const selectSetSeed = (state: any) => state.setSeed;

export function ParameterSidebar() {
  const aspectRatio = useGenerationStore(selectAspectRatio);
  const setAspectRatio = useGenerationStore(selectSetAspectRatio);
  const steps = useGenerationStore(selectSteps);
  const setSteps = useGenerationStore(selectSetSteps);
  const cfgScale = useGenerationStore(selectCfgScale);
  const setCfgScale = useGenerationStore(selectSetCfgScale);
  const seed = useGenerationStore(selectSeed);
  const setSeed = useGenerationStore(selectSetSeed);

  const ratios: { label: string; value: AspectRatio; icon: any }[] = [
    { label: "1:1", value: "1:1", icon: Hash },
    { label: "16:9", value: "16:9", icon: Monitor },
    { label: "9:16", value: "9:16", icon: Smartphone },
  ];

  return (
    <div className="w-[320px] glass-sidebar border-l border-ios-separator/20 h-full flex flex-col overflow-y-auto">
      <div className="p-4 border-b border-ios-separator/10">
        <h2 className="font-semibold text-sm uppercase tracking-wider text-ios-text-secondary">Configuration</h2>
      </div>

      <div className="p-6 space-y-8">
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

        {/* Steps */}
        <div className="space-y-4">
            <div className="flex justify-between">
                <label className="text-sm font-medium flex items-center gap-2">
                    <Zap className="w-4 h-4 text-ios-warning" />
                    Steps
                </label>
                <span className="text-xs font-mono bg-ios-surface px-2 py-0.5 rounded border border-ios-separator/20">{steps}</span>
            </div>
            <input 
                type="range" 
                min="1" 
                max="10" 
                step="1"
                value={steps}
                onChange={(e) => setSteps(parseInt(e.target.value))}
                className="w-full accent-ios-primary h-1.5 bg-ios-separator/20 rounded-lg appearance-none cursor-pointer"
            />
            <p className="text-[10px] text-ios-text-secondary">
                SDXL-Turbo is optimized for 1-4 steps. Higher values may not improve quality.
            </p>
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
      </div>
    </div>
  );
}

export default ParameterSidebar;
