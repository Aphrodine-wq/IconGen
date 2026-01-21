import * as React from 'react';
import { useHistoryStore, HistoryItem } from '@/store/historyStore';
import { useGenerationStore } from '@/store/generationStore';
import { Clock, ArrowRight, Trash2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';

interface HistoryPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

export function HistoryPanel({ isOpen, onClose }: HistoryPanelProps) {
    const items = useHistoryStore((state) => state.items);
    const removeItem = useHistoryStore((state) => state.removeItem);
    const clearHistory = useHistoryStore((state) => state.clearHistory);
    const setPrompt = useGenerationStore((state) => state.setPrompt);
    const setSelectedStyleId = useGenerationStore((state) => state.setSelectedStyleId);

    const handleUsePrompt = (item: HistoryItem) => {
        setPrompt(item.prompt);
        if (item.styleId) {
            setSelectedStyleId(item.styleId);
        }
        onClose();
    };

    const formatTime = (timestamp: number) => {
        const diff = Date.now() - timestamp;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 z-40"
                    />

                    {/* Panel */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                        className="fixed right-0 top-0 h-full w-[400px] bg-ios-background border-l border-ios-separator/20 z-50 flex flex-col shadow-2xl"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-ios-separator/20 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Clock className="w-5 h-5 text-ios-primary" />
                                <h2 className="font-semibold">Generation History</h2>
                                <span className="text-xs text-ios-text-secondary bg-ios-surface px-2 py-0.5 rounded-full">
                                    {items.length}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                {items.length > 0 && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={clearHistory}
                                        className="text-ios-text-secondary hover:text-red-400"
                                    >
                                        Clear All
                                    </Button>
                                )}
                                <button
                                    onClick={onClose}
                                    className="p-2 hover:bg-ios-surface rounded-lg transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Items */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {items.length === 0 ? (
                                <div className="text-center py-12 text-ios-text-secondary">
                                    <Clock className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                    <p>No history yet</p>
                                    <p className="text-sm">Your generated icons will appear here</p>
                                </div>
                            ) : (
                                items.map((item) => (
                                    <motion.div
                                        key={item.id}
                                        layout
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: 50 }}
                                        className="group p-3 rounded-xl border border-ios-separator/20 bg-ios-surface/50 hover:bg-ios-surface transition-all"
                                    >
                                        <div className="flex gap-3">
                                            {/* Preview */}
                                            {item.previewUrl && (
                                                <div className="w-14 h-14 rounded-lg overflow-hidden bg-ios-separator/10 flex-shrink-0">
                                                    <img
                                                        src={item.previewUrl}
                                                        alt=""
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                            )}

                                            {/* Content */}
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm line-clamp-2 mb-1">{item.prompt}</p>
                                                <div className="flex items-center gap-2 text-[10px] text-ios-text-secondary">
                                                    <span>{formatTime(item.timestamp)}</span>
                                                    {item.styleId && item.styleId !== 'none' && (
                                                        <>
                                                            <span>•</span>
                                                            <span className="capitalize">{item.styleId.replace('-', ' ')}</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleUsePrompt(item)}
                                                    className="p-1.5 rounded-lg bg-ios-primary/10 text-ios-primary hover:bg-ios-primary/20 transition-colors"
                                                    title="Use this prompt"
                                                >
                                                    <ArrowRight className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => removeItem(item.id)}
                                                    className="p-1.5 rounded-lg hover:bg-red-500/10 text-ios-text-secondary hover:text-red-400 transition-colors"
                                                    title="Remove"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
