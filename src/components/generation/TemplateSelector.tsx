import * as React from 'react';
import { useTemplateStore, PromptTemplate } from '@/store/templateStore';
import { useGenerationStore } from '@/store/generationStore';
import { useToast } from '@/components/ui/Toast';
import { Bookmark, Plus, Trash2, Check, X, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { motion, AnimatePresence } from 'framer-motion';

interface TemplateSelectorProps {
    onSelect?: () => void;
}

export function TemplateSelector({ onSelect }: TemplateSelectorProps) {
    const templates = useTemplateStore((state) => state.templates);
    const addTemplate = useTemplateStore((state) => state.addTemplate);
    const removeTemplate = useTemplateStore((state) => state.removeTemplate);

    const prompt = useGenerationStore((state) => state.prompt);
    const setPrompt = useGenerationStore((state) => state.setPrompt);
    const selectedStyleId = useGenerationStore((state) => state.selectedStyleId);
    const setSelectedStyleId = useGenerationStore((state) => state.setSelectedStyleId);

    const { addToast } = useToast();

    const [isAdding, setIsAdding] = React.useState(false);
    const [newName, setNewName] = React.useState('');

    const handleUseTemplate = (template: PromptTemplate) => {
        setPrompt(template.prompt);
        if (template.styleId) {
            setSelectedStyleId(template.styleId);
        }
        addToast(`Applied: ${template.name}`, 'success');
        onSelect?.();
    };

    const handleSaveAsTemplate = () => {
        if (!prompt.trim()) {
            addToast('Enter a prompt first', 'warning');
            return;
        }
        setIsAdding(true);
        setNewName('');
    };

    const confirmSave = () => {
        if (!newName.trim()) {
            addToast('Enter a template name', 'warning');
            return;
        }

        addTemplate({
            name: newName.trim(),
            prompt: prompt,
            styleId: selectedStyleId,
        });

        addToast(`Saved: ${newName}`, 'success');
        setIsAdding(false);
        setNewName('');
    };

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Bookmark className="w-4 h-4 text-ios-primary" />
                    <label className="text-xs font-semibold text-ios-text-secondary uppercase tracking-wider">
                        Templates
                    </label>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleSaveAsTemplate}
                    disabled={!prompt.trim() || isAdding}
                    className="text-xs"
                >
                    <Plus className="w-3 h-3 mr-1" />
                    Save Current
                </Button>
            </div>

            <AnimatePresence>
                {isAdding && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex gap-2"
                    >
                        <Input
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            placeholder="Template name..."
                            className="text-xs"
                            autoFocus
                            onKeyDown={(e) => e.key === 'Enter' && confirmSave()}
                        />
                        <Button size="sm" onClick={confirmSave}>
                            <Check className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setIsAdding(false)}>
                            <X className="w-4 h-4" />
                        </Button>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="grid grid-cols-1 gap-2 max-h-[200px] overflow-y-auto">
                {templates.map((template) => (
                    <div
                        key={template.id}
                        className={cn(
                            "group flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer",
                            "border-ios-separator/20 bg-ios-surface/30 hover:bg-ios-surface hover:border-ios-primary/30"
                        )}
                        onClick={() => handleUseTemplate(template)}
                    >
                        <div className="p-2 rounded-lg bg-ios-primary/10 text-ios-primary">
                            <Sparkles className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-medium truncate">{template.name}</span>
                                {template.isDefault && (
                                    <span className="text-[10px] bg-ios-separator/20 px-1.5 py-0.5 rounded">
                                        Built-in
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-ios-text-secondary truncate">{template.prompt}</p>
                        </div>
                        {!template.isDefault && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    removeTemplate(template.id);
                                    addToast('Template removed', 'info');
                                }}
                                className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-500/10 text-ios-text-secondary hover:text-red-400 transition-all"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
