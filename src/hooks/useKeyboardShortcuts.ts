import { useEffect, useCallback } from 'react';
import { useGenerationStore } from '@/store/generationStore';
import { useToast } from '@/components/ui/Toast';
import { useNavigate } from 'react-router-dom';

interface ShortcutConfig {
    key: string;
    ctrl?: boolean;
    meta?: boolean; // Cmd on Mac
    shift?: boolean;
    alt?: boolean;
    action: () => void;
    description: string;
}

export function useKeyboardShortcuts() {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const status = useGenerationStore((state) => state.status);
    const prompt = useGenerationStore((state) => state.prompt);

    const triggerGenerate = useCallback(() => {
        if (status === 'generating' || !prompt.trim()) return;

        useGenerationStore.getState().setStatus('generating');
        useGenerationStore.getState().setProgress(0);

        window.electron.send('toMain', {
            type: 'GENERATE_ICON',
            payload: {
                prompt,
                modelId: useGenerationStore.getState().selectedModel,
                steps: useGenerationStore.getState().steps,
                cfgScale: useGenerationStore.getState().cfgScale,
                aspectRatio: useGenerationStore.getState().aspectRatio,
                seed: useGenerationStore.getState().seed,
                width: useGenerationStore.getState().width,
                height: useGenerationStore.getState().height,
                quality: useGenerationStore.getState().quality,
            }
        });

        addToast('Generation started...', 'info');
    }, [status, prompt, addToast]);

    const shortcuts: ShortcutConfig[] = [
        {
            key: 'Enter',
            meta: true,
            action: triggerGenerate,
            description: 'Generate Icon',
        },
        {
            key: 'Enter',
            ctrl: true,
            action: triggerGenerate,
            description: 'Generate Icon',
        },
        {
            key: 's',
            meta: true,
            action: () => {
                const currentImage = useGenerationStore.getState().currentImage;
                if (currentImage) {
                    window.electron.send('toMain', { type: 'EXPORT_ASSETS', payload: { image: currentImage } });
                    addToast('Exporting assets...', 'info');
                } else {
                    addToast('No image to save', 'warning');
                }
            },
            description: 'Save/Export Current Image',
        },
        {
            key: 's',
            ctrl: true,
            action: () => {
                const currentImage = useGenerationStore.getState().currentImage;
                if (currentImage) {
                    window.electron.send('toMain', { type: 'EXPORT_ASSETS', payload: { image: currentImage } });
                    addToast('Exporting assets...', 'info');
                }
            },
            description: 'Save/Export Current Image',
        },
        {
            key: '/',
            meta: true,
            action: () => {
                addToast('Shortcuts: ⌘+Enter (Generate), ⌘+S (Save), ⌘+, (Settings)', 'info', 5000);
            },
            description: 'Show Help',
        },
        {
            key: ',',
            meta: true,
            action: () => navigate('/settings'),
            description: 'Open Settings',
        },
        {
            key: 'Escape',
            action: () => {
                // Could be used to cancel or close modals
            },
            description: 'Cancel/Close',
        },
    ];

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Don't trigger shortcuts when typing in inputs
            const target = e.target as HTMLElement;
            if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
                // Exception: Allow Cmd/Ctrl+Enter even in textareas
                if (!((e.metaKey || e.ctrlKey) && e.key === 'Enter')) {
                    return;
                }
            }

            for (const shortcut of shortcuts) {
                const metaMatch = shortcut.meta ? e.metaKey : !e.metaKey || shortcut.ctrl;
                const ctrlMatch = shortcut.ctrl ? e.ctrlKey : !e.ctrlKey || shortcut.meta;
                const shiftMatch = shortcut.shift ? e.shiftKey : !e.shiftKey;
                const altMatch = shortcut.alt ? e.altKey : !e.altKey;
                const keyMatch = e.key.toLowerCase() === shortcut.key.toLowerCase();

                if (keyMatch && (metaMatch || ctrlMatch) && shiftMatch && altMatch) {
                    e.preventDefault();
                    shortcut.action();
                    return;
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [shortcuts]);

    return { shortcuts };
}
