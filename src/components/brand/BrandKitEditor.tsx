import * as React from 'react';
import { Palette, Plus, Trash2, Check, Droplet, Type, Square } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface BrandKit {
    id: string;
    name: string;
    colors: string[];
    styleModifier: string;
    createdAt: number;
}

interface BrandKitState {
    kits: BrandKit[];
    activeKitId: string | null;
    addKit: (kit: Omit<BrandKit, 'id' | 'createdAt'>) => void;
    removeKit: (id: string) => void;
    setActiveKit: (id: string | null) => void;
    getActiveKit: () => BrandKit | null;
}

export const useBrandKitStore = create<BrandKitState>()(
    persist(
        (set, get) => ({
            kits: [],
            activeKitId: null,

            addKit: (kit) => {
                const newKit: BrandKit = {
                    ...kit,
                    id: `brand-${Date.now()}`,
                    createdAt: Date.now(),
                };
                set((state) => ({ kits: [...state.kits, newKit] }));
            },

            removeKit: (id) => {
                set((state) => ({
                    kits: state.kits.filter((k) => k.id !== id),
                    activeKitId: state.activeKitId === id ? null : state.activeKitId,
                }));
            },

            setActiveKit: (id) => set({ activeKitId: id }),

            getActiveKit: () => {
                const state = get();
                return state.kits.find((k) => k.id === state.activeKitId) || null;
            },
        }),
        { name: 'icongen-brand-kits' }
    )
);

interface BrandKitEditorProps {
    onClose?: () => void;
}

export function BrandKitEditor({ onClose }: BrandKitEditorProps) {
    const { kits, addKit, removeKit, activeKitId, setActiveKit } = useBrandKitStore();
    const { addToast } = useToast();

    const [isCreating, setIsCreating] = React.useState(false);
    const [newName, setNewName] = React.useState('');
    const [newColors, setNewColors] = React.useState<string[]>(['#6366f1', '#8b5cf6', '#d946ef']);
    const [newStyle, setNewStyle] = React.useState('');

    const handleAddColor = () => {
        if (newColors.length < 6) {
            setNewColors([...newColors, '#ffffff']);
        }
    };

    const handleRemoveColor = (index: number) => {
        setNewColors(newColors.filter((_, i) => i !== index));
    };

    const handleColorChange = (index: number, color: string) => {
        const updated = [...newColors];
        updated[index] = color;
        setNewColors(updated);
    };

    const handleSave = () => {
        if (!newName.trim()) {
            addToast('Enter a brand name', 'warning');
            return;
        }

        addKit({
            name: newName.trim(),
            colors: newColors,
            styleModifier: newStyle || `using ${newName} brand colors: ${newColors.join(', ')}`,
        });

        addToast(`Brand Kit "${newName}" saved!`, 'success');
        setIsCreating(false);
        setNewName('');
        setNewColors(['#6366f1', '#8b5cf6', '#d946ef']);
        setNewStyle('');
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Palette className="w-5 h-5 text-ios-primary" />
                    <h3 className="font-semibold">Brand Kits</h3>
                </div>
                {!isCreating && (
                    <Button size="sm" variant="ghost" onClick={() => setIsCreating(true)}>
                        <Plus className="w-4 h-4 mr-1" />
                        New Kit
                    </Button>
                )}
            </div>

            {/* Existing Kits */}
            {kits.length > 0 && !isCreating && (
                <div className="space-y-2">
                    {kits.map((kit) => (
                        <div
                            key={kit.id}
                            onClick={() => setActiveKit(kit.id === activeKitId ? null : kit.id)}
                            className={cn(
                                'flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all',
                                kit.id === activeKitId
                                    ? 'border-ios-primary bg-ios-primary/10'
                                    : 'border-ios-separator/20 hover:border-ios-separator/40'
                            )}
                        >
                            {/* Color Dots */}
                            <div className="flex -space-x-1">
                                {kit.colors.slice(0, 4).map((color, i) => (
                                    <div
                                        key={i}
                                        className="w-5 h-5 rounded-full border-2 border-ios-background"
                                        style={{ backgroundColor: color }}
                                    />
                                ))}
                            </div>

                            <span className="flex-1 font-medium">{kit.name}</span>

                            {kit.id === activeKitId && (
                                <Check className="w-4 h-4 text-ios-primary" />
                            )}

                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    removeKit(kit.id);
                                    addToast('Brand Kit removed', 'info');
                                }}
                                className="p-1 rounded hover:bg-red-500/10 text-ios-text-secondary hover:text-red-400"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Empty State */}
            {kits.length === 0 && !isCreating && (
                <div className="text-center py-8 text-ios-text-secondary">
                    <Palette className="w-10 h-10 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No brand kits yet</p>
                    <p className="text-xs">Create one to keep your icons consistent</p>
                </div>
            )}

            {/* Create New Kit */}
            {isCreating && (
                <div className="space-y-4 p-4 rounded-xl border border-ios-separator/20 bg-ios-surface/50">
                    <Input
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="Brand name (e.g., My App)"
                    />

                    {/* Color Picker */}
                    <div>
                        <label className="text-xs text-ios-text-secondary mb-2 block">Brand Colors</label>
                        <div className="flex flex-wrap gap-2">
                            {newColors.map((color, i) => (
                                <div key={i} className="relative group">
                                    <input
                                        type="color"
                                        value={color}
                                        onChange={(e) => handleColorChange(i, e.target.value)}
                                        className="w-10 h-10 rounded-lg cursor-pointer border-2 border-ios-separator/20"
                                    />
                                    {newColors.length > 1 && (
                                        <button
                                            onClick={() => handleRemoveColor(i)}
                                            className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                                        >
                                            ×
                                        </button>
                                    )}
                                </div>
                            ))}
                            {newColors.length < 6 && (
                                <button
                                    onClick={handleAddColor}
                                    className="w-10 h-10 rounded-lg border-2 border-dashed border-ios-separator/40 hover:border-ios-primary flex items-center justify-center text-ios-text-secondary hover:text-ios-primary"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setIsCreating(false)} className="flex-1">
                            Cancel
                        </Button>
                        <Button size="sm" onClick={handleSave} className="flex-1">
                            Save Kit
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
