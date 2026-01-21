import * as React from 'react';
import { Wand2, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';

interface PromptMagicProps {
    prompt: string;
    onEnhancedPrompt: (enhanced: string) => void;
    disabled?: boolean;
}

const ENHANCEMENT_PRESETS = [
    {
        id: 'ios',
        label: 'iOS Style',
        suffix: ', clean iOS app icon design, rounded corners, subtle gradient, minimalist, professional, centered symbol, solid background',
    },
    {
        id: 'material',
        label: 'Material',
        suffix: ', Google Material Design icon, bold colors, geometric shapes, flat design, long shadow effect',
    },
    {
        id: '3d',
        label: '3D Pop',
        suffix: ', 3D rendered icon, clay style, soft lighting, pastel colors, depth and dimension, playful',
    },
    {
        id: 'neon',
        label: 'Neon Glow',
        suffix: ', neon glow effect, dark background, vibrant colors, cyberpunk style, glowing edges',
    },
];

export function PromptMagicWand({ prompt, onEnhancedPrompt, disabled }: PromptMagicProps) {
    const [isEnhancing, setIsEnhancing] = React.useState(false);
    const [showPresets, setShowPresets] = React.useState(false);
    const { addToast } = useToast();

    const handleQuickEnhance = (presetId: string) => {
        const preset = ENHANCEMENT_PRESETS.find((p) => p.id === presetId);
        if (!preset || !prompt.trim()) {
            addToast('Enter a prompt first', 'warning');
            return;
        }

        const enhanced = prompt.trim() + preset.suffix;
        onEnhancedPrompt(enhanced);
        setShowPresets(false);
        addToast(`Applied ${preset.label} style!`, 'success');
    };

    const handleAIEnhance = async () => {
        if (!prompt.trim()) {
            addToast('Enter a prompt first', 'warning');
            return;
        }

        setIsEnhancing(true);

        // Send to backend for AI enhancement
        try {
            window.electron.send('toMain', {
                type: 'EXPAND_PROMPT',
                payload: { prompt: prompt.trim() },
            });
            addToast('Enhancing prompt with AI...', 'info');
        } catch (err) {
            addToast('Failed to enhance prompt', 'error');
            setIsEnhancing(false);
        }

        // The response will come via IPC and update the prompt through the store
        // We'll reset the loading state after a timeout
        setTimeout(() => setIsEnhancing(false), 3000);
    };

    return (
        <div className="relative">
            <div className="flex items-center gap-2">
                {/* Main Magic Button */}
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleAIEnhance}
                    disabled={disabled || isEnhancing || !prompt.trim()}
                    className="text-ios-primary hover:bg-ios-primary/10"
                >
                    {isEnhancing ? (
                        <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                    ) : (
                        <Wand2 className="w-4 h-4 mr-1" />
                    )}
                    Magic
                </Button>

                {/* Quick Presets Toggle */}
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPresets(!showPresets)}
                    disabled={disabled || !prompt.trim()}
                    className="text-ios-text-secondary hover:text-ios-primary"
                >
                    <Sparkles className="w-4 h-4" />
                </Button>
            </div>

            {/* Preset Dropdown */}
            {showPresets && (
                <>
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setShowPresets(false)}
                    />
                    <div className="absolute top-full right-0 mt-2 z-50 w-48 bg-ios-surface border border-ios-separator/20 rounded-xl shadow-2xl overflow-hidden">
                        <div className="p-2 text-xs text-ios-text-secondary border-b border-ios-separator/10">
                            Quick Style Presets
                        </div>
                        {ENHANCEMENT_PRESETS.map((preset) => (
                            <button
                                key={preset.id}
                                onClick={() => handleQuickEnhance(preset.id)}
                                className="w-full px-4 py-2.5 text-left text-sm hover:bg-ios-primary/10 hover:text-ios-primary transition-colors"
                            >
                                {preset.label}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
