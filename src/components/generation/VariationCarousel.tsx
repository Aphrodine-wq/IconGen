import * as React from 'react';
import { ChevronLeft, ChevronRight, Check, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface Variation {
    id: string;
    imageUrl: string;
    selected: boolean;
}

interface VariationCarouselProps {
    variations: Variation[];
    onSelect: (id: string) => void;
    onRegenerate: (id: string) => void;
    currentIndex: number;
    onIndexChange: (index: number) => void;
}

export function VariationCarousel({
    variations,
    onSelect,
    onRegenerate,
    currentIndex,
    onIndexChange,
}: VariationCarouselProps) {
    const canGoBack = currentIndex > 0;
    const canGoForward = currentIndex < variations.length - 1;

    const handlePrev = () => {
        if (canGoBack) {
            onIndexChange(currentIndex - 1);
        }
    };

    const handleNext = () => {
        if (canGoForward) {
            onIndexChange(currentIndex + 1);
        }
    };

    if (variations.length === 0) return null;

    const currentVariation = variations[currentIndex];

    return (
        <div className="space-y-4">
            {/* Main Carousel */}
            <div className="relative group">
                {/* Navigation Arrows */}
                {canGoBack && (
                    <button
                        onClick={handlePrev}
                        className="absolute left-2 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm hover:bg-black/70"
                    >
                        <ChevronLeft className="w-6 h-6" />
                    </button>
                )}
                {canGoForward && (
                    <button
                        onClick={handleNext}
                        className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm hover:bg-black/70"
                    >
                        <ChevronRight className="w-6 h-6" />
                    </button>
                )}

                {/* Image Container */}
                <div className="aspect-square rounded-2xl overflow-hidden bg-ios-surface border border-ios-separator/20 shadow-xl">
                    <AnimatePresence mode="wait">
                        <motion.img
                            key={currentVariation.id}
                            src={currentVariation.imageUrl}
                            alt={`Variation ${currentIndex + 1}`}
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -50 }}
                            transition={{ duration: 0.2 }}
                            className="w-full h-full object-cover"
                        />
                    </AnimatePresence>
                </div>

                {/* Selection Badge */}
                {currentVariation.selected && (
                    <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-green-500 text-white text-sm font-medium flex items-center gap-1.5 shadow-lg">
                        <Check className="w-4 h-4" />
                        Selected
                    </div>
                )}
            </div>

            {/* Thumbnail Strip */}
            <div className="flex justify-center gap-3">
                {variations.map((variation, index) => (
                    <button
                        key={variation.id}
                        onClick={() => onIndexChange(index)}
                        className={cn(
                            'relative w-16 h-16 rounded-xl overflow-hidden transition-all',
                            index === currentIndex
                                ? 'ring-2 ring-ios-primary ring-offset-2 ring-offset-ios-background scale-110'
                                : 'opacity-60 hover:opacity-100'
                        )}
                    >
                        <img
                            src={variation.imageUrl}
                            alt={`Thumbnail ${index + 1}`}
                            className="w-full h-full object-cover"
                        />
                        {variation.selected && (
                            <div className="absolute inset-0 bg-green-500/30 flex items-center justify-center">
                                <Check className="w-5 h-5 text-white" />
                            </div>
                        )}
                    </button>
                ))}
            </div>

            {/* Actions */}
            <div className="flex justify-center gap-3">
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onRegenerate(currentVariation.id)}
                >
                    <RefreshCw className="w-4 h-4 mr-1" />
                    Regenerate This
                </Button>
                <Button
                    size="sm"
                    onClick={() => onSelect(currentVariation.id)}
                    disabled={currentVariation.selected}
                >
                    <Check className="w-4 h-4 mr-1" />
                    {currentVariation.selected ? 'Selected' : 'Use This One'}
                </Button>
            </div>

            {/* Counter */}
            <p className="text-center text-sm text-ios-text-secondary">
                Variation {currentIndex + 1} of {variations.length}
            </p>
        </div>
    );
}

// Hook to manage variation state
export function useVariations() {
    const [variations, setVariations] = React.useState<Variation[]>([]);
    const [currentIndex, setCurrentIndex] = React.useState(0);

    const addVariation = React.useCallback((imageUrl: string) => {
        const newVariation: Variation = {
            id: `var-${Date.now()}-${Math.random().toString(36).slice(2)}`,
            imageUrl,
            selected: false,
        };
        setVariations((prev) => [...prev, newVariation]);
        // Auto-advance to new variation
        setCurrentIndex((prev) => prev + 1);
    }, []);

    const selectVariation = React.useCallback((id: string) => {
        setVariations((prev) =>
            prev.map((v) => ({ ...v, selected: v.id === id }))
        );
    }, []);

    const clearVariations = React.useCallback(() => {
        setVariations([]);
        setCurrentIndex(0);
    }, []);

    const getSelectedVariation = React.useCallback(() => {
        return variations.find((v) => v.selected);
    }, [variations]);

    return {
        variations,
        currentIndex,
        setCurrentIndex,
        addVariation,
        selectVariation,
        clearVariations,
        getSelectedVariation,
    };
}
