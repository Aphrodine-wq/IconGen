import * as React from 'react';
import { Dna, Upload, X, Sparkles, Palette, Loader2, Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface ExtractedDNA {
    colors: string[];
    style: string;
    mood: string;
    keywords: string[];
    promptSuggestion: string;
}

interface IconDNAExtractorProps {
    onApplyDNA?: (dna: ExtractedDNA) => void;
    className?: string;
}

export function IconDNAExtractor({ onApplyDNA, className }: IconDNAExtractorProps) {
    const { addToast } = useToast();
    const [uploadedImage, setUploadedImage] = React.useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = React.useState(false);
    const [extractedDNA, setExtractedDNA] = React.useState<ExtractedDNA | null>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            addToast('Please upload an image file', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            setUploadedImage(event.target?.result as string);
            setExtractedDNA(null);
        };
        reader.readAsDataURL(file);
    };

    const analyzeIcon = async () => {
        if (!uploadedImage) return;

        setIsAnalyzing(true);

        // Simulate analysis (in production, this would call an AI API)
        // For now, we'll extract colors from the image and generate style keywords
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // Create a canvas to analyze the image
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = uploadedImage;

        await new Promise((resolve) => {
            img.onload = resolve;
        });

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = 64;
        canvas.height = 64;
        ctx.drawImage(img, 0, 0, 64, 64);

        // Extract dominant colors
        const imageData = ctx.getImageData(0, 0, 64, 64);
        const colors = extractDominantColors(imageData);

        // Generate style analysis based on colors
        const analysis = analyzeStyle(colors);

        const dna: ExtractedDNA = {
            colors: colors.slice(0, 5),
            style: analysis.style,
            mood: analysis.mood,
            keywords: analysis.keywords,
            promptSuggestion: `${analysis.style} style icon, ${analysis.mood} mood, using colors ${colors.slice(0, 3).join(', ')}, ${analysis.keywords.join(', ')}`,
        };

        setExtractedDNA(dna);
        setIsAnalyzing(false);
        addToast('Icon DNA extracted!', 'success');
    };

    const handleApply = () => {
        if (extractedDNA && onApplyDNA) {
            onApplyDNA(extractedDNA);
            addToast('DNA applied to prompt!', 'success');
        }
    };

    const handleCopyPrompt = () => {
        if (extractedDNA) {
            navigator.clipboard.writeText(extractedDNA.promptSuggestion);
            addToast('Prompt copied!', 'success');
        }
    };

    const clearUpload = () => {
        setUploadedImage(null);
        setExtractedDNA(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className={cn('space-y-4', className)}>
            <div className="flex items-center gap-2">
                <Dna className="w-5 h-5 text-ios-primary" />
                <h3 className="font-semibold">Icon DNA Extractor</h3>
                <span className="text-[10px] bg-gradient-to-r from-purple-500 to-pink-500 text-white px-2 py-0.5 rounded-full font-medium">
                    NEW
                </span>
            </div>

            <p className="text-xs text-ios-text-secondary">
                Upload any icon to extract its style DNA and apply it to your creations.
            </p>

            {/* Upload Area */}
            {!uploadedImage ? (
                <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-ios-separator/40 rounded-xl cursor-pointer hover:border-ios-primary/50 hover:bg-ios-primary/5 transition-all group">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                    />
                    <Upload className="w-8 h-8 text-ios-text-tertiary group-hover:text-ios-primary mb-2 transition-colors" />
                    <span className="text-sm text-ios-text-secondary group-hover:text-ios-primary">
                        Drop icon here or click to upload
                    </span>
                </label>
            ) : (
                <div className="relative">
                    {/* Uploaded Image Preview */}
                    <div className="flex items-start gap-4 p-4 bg-ios-surface rounded-xl border border-ios-separator/20">
                        <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-white shadow-lg flex-shrink-0">
                            <img src={uploadedImage} alt="Uploaded icon" className="w-full h-full object-cover" />
                        </div>

                        <div className="flex-1 min-w-0">
                            {!extractedDNA && !isAnalyzing && (
                                <Button onClick={analyzeIcon} className="w-full mb-2">
                                    <Sparkles className="w-4 h-4 mr-2" />
                                    Extract DNA
                                </Button>
                            )}

                            {isAnalyzing && (
                                <div className="flex items-center gap-2 text-sm text-ios-primary">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Analyzing icon DNA...
                                </div>
                            )}

                            {extractedDNA && (
                                <div className="space-y-2">
                                    <div className="flex items-center gap-1">
                                        <Check className="w-4 h-4 text-green-500" />
                                        <span className="text-sm font-medium text-green-500">DNA Extracted</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={clearUpload}
                            className="p-1.5 rounded-lg hover:bg-ios-separator/20 text-ios-text-secondary"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Extracted DNA Display */}
                    <AnimatePresence>
                        {extractedDNA && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-4 space-y-4"
                            >
                                {/* Colors */}
                                <div>
                                    <label className="text-xs font-medium text-ios-text-secondary mb-2 block">
                                        Extracted Colors
                                    </label>
                                    <div className="flex gap-2">
                                        {extractedDNA.colors.map((color, i) => (
                                            <div
                                                key={i}
                                                className="w-8 h-8 rounded-lg shadow-inner border border-white/20"
                                                style={{ backgroundColor: color }}
                                                title={color}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Style & Mood */}
                                <div className="flex gap-3">
                                    <div className="flex-1">
                                        <label className="text-xs font-medium text-ios-text-secondary mb-1 block">Style</label>
                                        <div className="px-3 py-1.5 bg-ios-surface rounded-lg text-sm capitalize">
                                            {extractedDNA.style}
                                        </div>
                                    </div>
                                    <div className="flex-1">
                                        <label className="text-xs font-medium text-ios-text-secondary mb-1 block">Mood</label>
                                        <div className="px-3 py-1.5 bg-ios-surface rounded-lg text-sm capitalize">
                                            {extractedDNA.mood}
                                        </div>
                                    </div>
                                </div>

                                {/* Keywords */}
                                <div>
                                    <label className="text-xs font-medium text-ios-text-secondary mb-2 block">Keywords</label>
                                    <div className="flex flex-wrap gap-1.5">
                                        {extractedDNA.keywords.map((keyword, i) => (
                                            <span
                                                key={i}
                                                className="px-2 py-1 bg-ios-primary/10 text-ios-primary text-xs rounded-full"
                                            >
                                                {keyword}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* Prompt Suggestion */}
                                <div>
                                    <label className="text-xs font-medium text-ios-text-secondary mb-2 block">
                                        Suggested Prompt
                                    </label>
                                    <div className="p-3 bg-ios-surface rounded-xl text-xs text-ios-text-secondary border border-ios-separator/20">
                                        {extractedDNA.promptSuggestion}
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-2">
                                    <Button variant="secondary" size="sm" onClick={handleCopyPrompt} className="flex-1">
                                        <Copy className="w-4 h-4 mr-1" />
                                        Copy Prompt
                                    </Button>
                                    <Button size="sm" onClick={handleApply} className="flex-1">
                                        <Palette className="w-4 h-4 mr-1" />
                                        Apply DNA
                                    </Button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}

// Helper: Extract dominant colors from image data
function extractDominantColors(imageData: ImageData): string[] {
    const colorCounts = new Map<string, number>();
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 16) { // Sample every 4th pixel
        const r = Math.round(data[i] / 32) * 32;
        const g = Math.round(data[i + 1] / 32) * 32;
        const b = Math.round(data[i + 2] / 32) * 32;
        const a = data[i + 3];

        if (a < 128) continue; // Skip transparent pixels

        const key = `rgb(${r},${g},${b})`;
        colorCounts.set(key, (colorCounts.get(key) || 0) + 1);
    }

    // Sort by frequency and convert to hex
    const sorted = Array.from(colorCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([color]) => {
            const match = color.match(/rgb\((\d+),(\d+),(\d+)\)/);
            if (!match) return '#000000';
            const [, r, g, b] = match;
            return `#${parseInt(r).toString(16).padStart(2, '0')}${parseInt(g).toString(16).padStart(2, '0')}${parseInt(b).toString(16).padStart(2, '0')}`;
        });

    return sorted.length > 0 ? sorted : ['#6366f1', '#8b5cf6', '#ec4899'];
}

// Helper: Analyze style based on colors
function analyzeStyle(colors: string[]): { style: string; mood: string; keywords: string[] } {
    // Analyze brightness
    const avgBrightness = colors.reduce((sum, color) => {
        const r = parseInt(color.slice(1, 3), 16);
        const g = parseInt(color.slice(3, 5), 16);
        const b = parseInt(color.slice(5, 7), 16);
        return sum + (r + g + b) / 3;
    }, 0) / colors.length;

    // Analyze saturation (simplified)
    const avgSaturation = colors.reduce((sum, color) => {
        const r = parseInt(color.slice(1, 3), 16);
        const g = parseInt(color.slice(3, 5), 16);
        const b = parseInt(color.slice(5, 7), 16);
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        return sum + (max - min) / 255;
    }, 0) / colors.length;

    let style = 'modern';
    let mood = 'neutral';
    const keywords: string[] = [];

    // Determine style
    if (avgBrightness > 200) {
        style = 'minimalist';
        keywords.push('clean', 'light');
    } else if (avgBrightness < 80) {
        style = 'dark mode';
        keywords.push('bold', 'contrast');
    } else if (avgSaturation > 0.5) {
        style = 'vibrant';
        keywords.push('colorful', 'dynamic');
    } else {
        style = 'flat design';
        keywords.push('modern', 'simple');
    }

    // Determine mood
    if (avgBrightness > 180) {
        mood = 'friendly';
        keywords.push('approachable', 'soft');
    } else if (avgBrightness < 100) {
        mood = 'professional';
        keywords.push('serious', 'premium');
    } else {
        mood = 'balanced';
        keywords.push('versatile');
    }

    // Add gradient detection
    if (colors.length >= 3) {
        keywords.push('gradient');
    }

    return { style, mood, keywords };
}
