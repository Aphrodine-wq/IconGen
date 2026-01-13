import { useEffect, useRef } from 'react';
import { useGenerationStore } from '@/store/generationStore';
import { useProjectStore } from '@/store/projectStore';

export function useIpcListeners() {
  const promptRef = useRef('');
  const setCurrentImageRef = useRef<any>(null);
  const setStatusRef = useRef<any>(null);
  const setProgressRef = useRef<any>(null);
  const addProjectRef = useRef<any>(null);

  // Subscribe to stores once and capture setters
  useEffect(() => {
    setCurrentImageRef.current = useGenerationStore.getState().setCurrentImage;
    setStatusRef.current = useGenerationStore.getState().setStatus;
    setProgressRef.current = useGenerationStore.getState().setProgress;
    promptRef.current = useGenerationStore.getState().prompt;
    addProjectRef.current = useProjectStore.getState().addProject;
  }, []);

  // Subscribe to prompt changes
  useEffect(() => {
    const unsubscribe = useGenerationStore.subscribe(
      (state) => state.prompt,
      (prompt) => {
        promptRef.current = prompt;
      }
    );
    return unsubscribe;
  }, []);

  // Register IPC listener once
  useEffect(() => {
    const handleIpcMessage = (data: any) => {
      switch (data.type) {
        case 'GENERATION_PROGRESS':
          setProgressRef.current?.(data.payload.progress);
          break;

        case 'GENERATION_COMPLETE': {
          const imageData = data.payload;
          setCurrentImageRef.current?.(imageData);
          setStatusRef.current?.('success');
          setProgressRef.current?.(100);

          if (promptRef.current && addProjectRef.current) {
            addProjectRef.current({
              name: `Icon - ${promptRef.current.substring(0, 30)}${promptRef.current.length > 30 ? '...' : ''}`,
              type: 'icon',
              previewUrl: imageData,
              prompt: promptRef.current,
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
      }
    };

    const cleanup = window.electron.on('fromMain', handleIpcMessage);
    return cleanup;
  }, []);
}
