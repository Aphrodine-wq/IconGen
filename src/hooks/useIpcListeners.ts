import { useEffect, useRef } from 'react';
import { useGenerationStore } from '@/store/generationStore';
import { useProjectStore } from '@/store/projectStore';
import { useHistoryStore } from '@/store/historyStore';

export function useIpcListeners() {
  const setCurrentImageRef = useRef<any>(null);
  const setStatusRef = useRef<any>(null);
  const setProgressRef = useRef<any>(null);
  const setPromptRef = useRef<any>(null);

  const addProjectRef = useRef<any>(null);
  const addHistoryRef = useRef<any>(null);
  // We can access store directly in listener for less ref overhead, 
  // but sticking to pattern is fine. For now direct access in switch is cleaner.

  // Subscribe to stores once and capture setters
  useEffect(() => {
    setCurrentImageRef.current = useGenerationStore.getState().setCurrentImage;
    setStatusRef.current = useGenerationStore.getState().setStatus;
    setProgressRef.current = useGenerationStore.getState().setProgress;
    setPromptRef.current = useGenerationStore.getState().setPrompt;
    addProjectRef.current = useProjectStore.getState().addProject;
    addHistoryRef.current = useHistoryStore.getState().addItem;
  }, []);

  // Register IPC listener once
  useEffect(() => {
    const handleIpcMessage = (data: any) => {
      switch (data.type) {
        case 'GENERATION_PROGRESS':
          setProgressRef.current?.(data.payload.progress);
          break;

        case 'PROMPT_EXPANDED':
          setPromptRef.current?.(data.payload.prompt);
          break;

        case 'GENERATION_COMPLETE': {
          const imageData = data.payload;
          setCurrentImageRef.current?.(imageData);
          setStatusRef.current?.('success');
          setProgressRef.current?.(100);

          const currentPrompt = useGenerationStore.getState().prompt;
          const selectedModel = useGenerationStore.getState().selectedModel;
          const selectedStyleId = useGenerationStore.getState().selectedStyleId;

          // Save to project library
          if (currentPrompt && addProjectRef.current) {
            addProjectRef.current({
              name: `Icon - ${currentPrompt.substring(0, 30)}${currentPrompt.length > 30 ? '...' : ''}`,
              type: 'icon',
              previewUrl: imageData,
              prompt: currentPrompt,
            });
          }

          // Save to generation history
          if (currentPrompt && addHistoryRef.current) {
            addHistoryRef.current({
              prompt: currentPrompt,
              previewUrl: imageData,
              modelId: selectedModel || 'unknown',
              styleId: selectedStyleId,
            });
          }
          break;
        }

        case 'GENERATION_ERROR':
          console.error('Generation error:', data.payload);
          setStatusRef.current?.('error');
          setProgressRef.current?.(0);
          break;

        case 'EXPORT_COMPLETE':
          console.log('Export complete:', data.payload);
          window.dispatchEvent(new CustomEvent('exportComplete', { detail: data.payload }));
          break;

        case 'EXPORT_ERROR':
          console.error('Export error:', data.payload);
          window.dispatchEvent(new CustomEvent('exportError', { detail: data.payload }));
          break;

        case 'UPSCALE_COMPLETE': {
          const upscaledImage = data.payload;
          setCurrentImageRef.current?.(upscaledImage);
          setProgressRef.current?.(100);
          break;
        }

        case 'REFERENCE_IMAGE_IMPORTED':
          useGenerationStore.getState().setReferenceImage(data.payload.image);
          break;

        case 'REFERENCE_IMAGE_ERROR':
          console.error('Reference image error:', data.payload.error);
          useGenerationStore.getState().setStatus('error');
          break;
      }
    };

    // Guard: only register listener if electron API is available
    if (!window.electron?.on) {
      return () => { };
    }

    const cleanup = window.electron.on('fromMain', handleIpcMessage);
    return cleanup;
  }, []);
}
