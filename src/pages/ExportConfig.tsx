import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Download, Monitor, Smartphone, Tablet, CheckCircle2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useProjectStore } from "@/store/projectStore";

export default function ExportConfig() {
  const { projects } = useProjectStore();
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['ios', 'android']);
  const [isExporting, setIsExporting] = useState(false);
  
  const latestProject = projects[0];

  const platforms = [
    { id: 'ios', name: 'iOS', icon: Smartphone, sizes: '1024, 180, 120, 60...' },
    { id: 'android', name: 'Android', icon: Smartphone, sizes: '512, 192, 144, 96...' },
    { id: 'web', name: 'Web / PWA', icon: Monitor, sizes: '512, 192, 32, 16...' },
    { id: 'windows', name: 'Windows', icon: Monitor, sizes: '256, 48, 32, 16...' },
    { id: 'macos', name: 'macOS', icon: Monitor, sizes: '1024, 512, 256, 128...' },
  ];

  const togglePlatform = (id: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  useEffect(() => {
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
    if (!latestProject) return;
    
    setIsExporting(true);
    window.electron.send('toMain', {
      type: 'EXPORT_ASSETS',
      payload: {
        image: latestProject.previewUrl,
        platforms: selectedPlatforms
      }
    });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto h-full flex flex-col">
      <header>
        <h1 className="text-2xl font-bold">Export Configuration</h1>
        <p className="text-ios-text-secondary mt-1">Configure platforms and formats for your assets.</p>
      </header>

      <div className="grid md:grid-cols-2 gap-8 flex-1">
        {/* Preview Section */}
        <div className="space-y-4">
            <h3 className="font-semibold text-lg">Preview</h3>
            <Card className="p-8 flex items-center justify-center bg-ios-surface2 min-h-[300px]">
                {latestProject ? (
                    <div className="relative group">
                        <img 
                            src={latestProject.previewUrl} 
                            alt="Preview" 
                            className="w-48 h-48 rounded-[22%] shadow-2xl"
                        />
                        <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 text-sm font-medium text-ios-text-secondary">
                            {latestProject.name}
                        </div>
                    </div>
                ) : (
                    <div className="text-center text-ios-text-secondary">
                        <div className="w-48 h-48 rounded-[22%] border-2 border-dashed border-ios-separator/20 mx-auto mb-4 flex items-center justify-center">
                            <span className="text-xs">No project selected</span>
                        </div>
                        <p>Select a project from Library to export</p>
                    </div>
                )}
            </Card>
        </div>

        {/* Configuration Section */}
        <div className="space-y-6">
            <div>
                <h3 className="font-semibold text-lg mb-4">Target Platforms</h3>
                <div className="grid gap-3">
                    {platforms.map(platform => (
                        <div 
                            key={platform.id}
                            onClick={() => togglePlatform(platform.id)}
                            className={`
                                flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all
                                ${selectedPlatforms.includes(platform.id) 
                                    ? 'bg-ios-primary/10 border-ios-primary text-ios-primary' 
                                    : 'bg-ios-surface border-ios-separator/20 hover:border-ios-separator/50'}
                            `}
                        >
                            <div className="flex items-center gap-3">
                                <platform.icon className="w-5 h-5" />
                                <div>
                                    <div className="font-medium">{platform.name}</div>
                                    <div className="text-xs opacity-70">Includes sizes: {platform.sizes}</div>
                                </div>
                            </div>
                            {selectedPlatforms.includes(platform.id) && (
                                <CheckCircle2 className="w-5 h-5" />
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <Button 
                className="w-full py-6 text-lg" 
                size="lg"
                disabled={!latestProject || selectedPlatforms.length === 0 || isExporting}
                onClick={handleExport}
            >
                {isExporting ? (
                    "Exporting..."
                ) : (
                    <>
                        <Download className="w-5 h-5 mr-2" />
                        Export All Assets
                    </>
                )}
            </Button>
            
            <p className="text-xs text-center text-ios-text-secondary">
                Assets will be saved to your "Downloads/IconForge" folder by default.
            </p>
        </div>
      </div>
    </div>
  );
}
