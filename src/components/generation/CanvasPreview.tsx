import { useGenerationStore } from "@/store/generationStore";
import { Maximize2, ZoomIn, ZoomOut, Download, CheckCircle2, ArrowUpCircle, Minimize2, RotateCcw, Copy } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/Toast";
import { SkeletonImage } from "@/components/ui/Skeleton";
import * as React from 'react';

// Stable selectors outside component to prevent re-creation
const selectCurrentImage = (state: any) => state.currentImage;
const selectStatus = (state: any) => state.status;
const selectProgress = (state: any) => state.progress;
const selectSetStatus = (state: any) => state.setStatus;
const selectSetProgress = (state: any) => state.setProgress;

export const CanvasPreview = React.memo(function CanvasPreview() {
  const currentImage = useGenerationStore(selectCurrentImage);
  const status = useGenerationStore(selectStatus);
  const progress = useGenerationStore(selectProgress);
  const setStatus = useGenerationStore(selectSetStatus);
  const setProgress = useGenerationStore(selectSetProgress);
  const { addToast } = useToast();
  const [isExporting, setIsExporting] = React.useState(false);
  const [zoom, setZoom] = React.useState(1);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [panPosition, setPanPosition] = React.useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = React.useState(false);
  const [dragStart, setDragStart] = React.useState({ x: 0, y: 0 });
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleExportComplete = () => {
      setIsExporting(false);
      addToast('Assets exported successfully!', 'success');
    };

    const handleExportError = (e: CustomEvent) => {
      setIsExporting(false);
      addToast(`Export failed: ${e.detail?.message || 'Unknown error'}`, 'error');
    };

    window.addEventListener('exportComplete', handleExportComplete);
    window.addEventListener('exportError', handleExportError as EventListener);

    return () => {
      window.removeEventListener('exportComplete', handleExportComplete);
      window.removeEventListener('exportError', handleExportError as EventListener);
    };
  }, [addToast]);

  const handleExport = () => {
    if (!currentImage) return;
    setIsExporting(true);
    addToast('Exporting assets...', 'info');
    window.electron.send('toMain', {
      type: 'EXPORT_ASSETS',
      payload: { image: currentImage }
    });
  };

  const handleUpscale = () => {
    if (!currentImage) return;
    setStatus('generating');
    setProgress(0);
    addToast('Upscaling image...', 'info');
    window.electron.send('toMain', {
      type: 'UPSCALE_IMAGE',
      payload: { image: currentImage }
    });
  };

  const handleCopyToClipboard = async () => {
    if (!currentImage) return;
    try {
      // Convert base64 to blob
      const response = await fetch(currentImage);
      const blob = await response.blob();

      // Write to clipboard
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob })
      ]);

      addToast('Copied to clipboard!', 'success');
    } catch (err) {
      console.error('Failed to copy:', err);
      addToast('Failed to copy to clipboard', 'error');
    }
  };

  // Zoom functions
  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev * 1.2, 5));
  };

  const handleZoomOut = () => {
    setZoom(prev => {
      const newZoom = Math.max(prev / 1.2, 0.5);
      if (newZoom === 1) {
        setPanPosition({ x: 0, y: 0 });
      }
      return newZoom;
    });
  };

  const handleResetZoom = () => {
    setZoom(1);
    setPanPosition({ x: 0, y: 0 });
  };

  // Fullscreen functions
  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  React.useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
      if (!document.fullscreenElement) {
        // Reset zoom when exiting fullscreen
        handleResetZoom();
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // ESC key to exit fullscreen
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        handleToggleFullscreen();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen]);

  // Pan functionality
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom > 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - panPosition.x, y: e.clientY - panPosition.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoom > 1) {
      setPanPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // IPC listeners are now handled in the parent component via useIpcListeners hook
  // to prevent re-render loops and duplicate listeners.

  return (
    <div
      ref={containerRef}
      className="flex-1 relative flex items-center justify-center bg-ios-background/50 overflow-hidden p-8"
    >
      {/* Canvas Controls */}
      <div className="absolute top-4 right-4 flex gap-2 z-10">
        <Button
          variant="secondary"
          size="icon"
          className="h-9 w-9 rounded-full bg-ios-surface/80 backdrop-blur-md shadow-lg hover:bg-ios-surface transition-all hover:scale-110 active:scale-95"
          onClick={handleZoomIn}
          disabled={zoom >= 5}
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </Button>
        <Button
          variant="secondary"
          size="icon"
          className="h-9 w-9 rounded-full bg-ios-surface/80 backdrop-blur-md shadow-lg hover:bg-ios-surface transition-all hover:scale-110 active:scale-95"
          onClick={handleZoomOut}
          disabled={zoom <= 0.5}
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </Button>
        {zoom !== 1 && (
          <Button
            variant="secondary"
            size="icon"
            className="h-9 w-9 rounded-full bg-ios-surface/80 backdrop-blur-md shadow-lg hover:bg-ios-surface transition-all hover:scale-110 active:scale-95"
            onClick={handleResetZoom}
            title="Reset Zoom"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        )}
        <Button
          variant="secondary"
          size="icon"
          className="h-9 w-9 rounded-full bg-ios-surface/80 backdrop-blur-md shadow-lg hover:bg-ios-surface transition-all hover:scale-110 active:scale-95"
          onClick={handleToggleFullscreen}
          title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </Button>
      </div>

      {/* Zoom Indicator */}
      {zoom !== 1 && (
        <div className="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-full bg-ios-surface/80 backdrop-blur-md shadow-lg text-xs font-medium">
          {Math.round(zoom * 100)}%
        </div>
      )}

      {/* Main Preview Area */}
      <div
        className={cn(
          "relative group bg-white dark:bg-[#1a1a1a] rounded-[32px] shadow-2xl border border-ios-separator/10 flex items-center justify-center overflow-hidden transition-all duration-500",
          isFullscreen ? "w-full h-full rounded-none" : "w-[512px] h-[512px]"
        )}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{
          cursor: zoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default',
        }}
      >
        <div
          className="w-full h-full flex items-center justify-center overflow-hidden"
          style={{
            transform: `scale(${zoom}) translate(${panPosition.x / zoom}px, ${panPosition.y / zoom}px)`,
            transition: isDragging ? 'none' : 'transform 0.1s ease-out',
          }}
        >
          {currentImage ? (
            <img
              src={currentImage}
              alt="Generated Icon"
              className="w-full h-full object-contain"
              draggable={false}
            />
          ) : (
            <div className="text-center space-y-4 p-8">
              <div className="w-24 h-24 rounded-3xl bg-ios-surface2 mx-auto flex items-center justify-center border-2 border-dashed border-ios-separator/30">
                <div className="w-12 h-12 rounded-xl bg-ios-separator/20" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-ios-text-primary">Ready to Create</h3>
                <p className="text-sm text-ios-text-secondary max-w-[200px] mx-auto">
                  Enter a prompt above and hit generate to see the magic happen.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Loading Overlay */}
        {status === 'generating' && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center z-20">
            <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mb-4" />
            <span className="text-white font-medium tracking-wide">{progress}%</span>
          </div>
        )}

        {/* Hover Actions */}
        {currentImage && status !== 'generating' && (
          <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex justify-center gap-3 pb-8">
            <Button
              variant="secondary"
              className="bg-white/10 backdrop-blur-md text-white hover:bg-white/20 shadow-lg gap-2 rounded-full px-6"
              onClick={handleCopyToClipboard}
            >
              <Copy className="w-4 h-4" />
              Copy
            </Button>

            <Button
              variant="secondary"
              className="bg-white/10 backdrop-blur-md text-white hover:bg-white/20 shadow-lg gap-2 rounded-full px-6"
              onClick={handleUpscale}
            >
              <ArrowUpCircle className="w-4 h-4" />
              Upscale 4x
            </Button>

            <Button
              className="bg-white text-black hover:bg-white/90 shadow-lg gap-2 rounded-full px-6"
              onClick={handleExport}
              disabled={isExporting}
            >
              {isExporting ? <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> : <Download className="w-4 h-4" />}
              {isExporting ? 'Exporting...' : 'Save Asset Bundle'}
            </Button>
          </div>
        )}
      </div>

      {/* Grid Pattern Background */}
      <div className="absolute inset-0 -z-10 opacity-[0.03] dark:opacity-[0.05]"
        style={{
          backgroundImage: 'radial-gradient(#888 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      />
    </div>
  );
});

export default CanvasPreview;
