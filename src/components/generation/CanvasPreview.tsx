import { useGenerationStore } from "@/store/generationStore";
import { Maximize2, ZoomIn, ZoomOut, Download, CheckCircle2, ArrowUpCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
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
  const [isExporting, setIsExporting] = React.useState(false);

  React.useEffect(() => {
    const handleExportComplete = () => {
      setIsExporting(false);
    };

    const handleExportError = () => {
      setIsExporting(false);
    };

    window.addEventListener('exportComplete', handleExportComplete);
    window.addEventListener('exportError', handleExportError);

    return () => {
      window.removeEventListener('exportComplete', handleExportComplete);
      window.removeEventListener('exportError', handleExportError);
    };
  }, []);

  const handleExport = () => {
    if (!currentImage) return;
    setIsExporting(true);
    window.electron.send('toMain', { 
        type: 'EXPORT_ASSETS', 
        payload: { image: currentImage } 
    });
  };

  const handleUpscale = () => {
    if (!currentImage) return;
    setStatus('generating');
    setProgress(0);
    window.electron.send('toMain', {
      type: 'UPSCALE_IMAGE',
      payload: { image: currentImage }
    });
  };

  // IPC listeners are now handled in the parent component via useIpcListeners hook
  // to prevent re-render loops and duplicate listeners.

  return (
    <div className="flex-1 relative flex items-center justify-center bg-ios-background/50 overflow-hidden p-8">
      {/* Canvas Controls */}
      <div className="absolute top-4 right-4 flex gap-2 z-10">
        <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full bg-ios-surface/50 backdrop-blur-md shadow-sm">
            <ZoomIn className="w-4 h-4" />
        </Button>
        <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full bg-ios-surface/50 backdrop-blur-md shadow-sm">
            <ZoomOut className="w-4 h-4" />
        </Button>
        <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full bg-ios-surface/50 backdrop-blur-md shadow-sm">
            <Maximize2 className="w-4 h-4" />
        </Button>
      </div>

      {/* Main Preview Area */}
      <div className="relative group w-[512px] h-[512px] bg-white dark:bg-[#1a1a1a] rounded-[32px] shadow-2xl border border-ios-separator/10 flex items-center justify-center overflow-hidden transition-all duration-500">
        {currentImage ? (
            <img 
                src={currentImage} 
                alt="Generated Icon" 
                className="w-full h-full object-cover"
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
