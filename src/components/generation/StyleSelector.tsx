import React from 'react';
import { STYLE_PRESETS, StylePreset } from '@/data/styles';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Palette } from 'lucide-react';

interface StyleSelectorProps {
    selectedStyleId: string;
    onSelect: (styleId: string) => void;
}

export function StyleSelector({ selectedStyleId, onSelect }: StyleSelectorProps) {
    return (
        <div className="space-y-3">
            <div className="flex items-center gap-2 px-1">
                <Palette className="w-4 h-4 text-ios-primary" />
                <label className="text-xs font-semibold text-ios-text-secondary uppercase tracking-wider">
                    Visual Style
                </label>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {STYLE_PRESETS.map((style) => {
                    const isSelected = selectedStyleId === style.id;
                    const Icon = style.icon;

                    return (
                        <button
                            key={style.id}
                            onClick={() => onSelect(style.id)}
                            className={cn(
                                "relative group flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all text-left",
                                isSelected
                                    ? "bg-ios-surface border-ios-primary/50 shadow-sm"
                                    : "bg-ios-surface/30 border-ios-separator/20 hover:bg-ios-surface hover:border-ios-separator/50"
                            )}
                        >
                            {isSelected && (
                                <motion.div
                                    layoutId="style-selection"
                                    className="absolute inset-0 rounded-2xl border-2 border-ios-primary pointer-events-none"
                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                />
                            )}

                            <div className={cn(
                                "p-2.5 rounded-xl transition-colors",
                                isSelected ? style.color + " text-white" : "bg-ios-text-primary/5 text-ios-text-primary group-hover:bg-ios-text-primary/10"
                            )}>
                                <Icon className="w-5 h-5" />
                            </div>

                            <div className="w-full text-center">
                                <span className={cn("text-xs font-medium block", isSelected ? "text-ios-text-primary" : "text-ios-text-secondary")}>
                                    {style.name}
                                </span>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
