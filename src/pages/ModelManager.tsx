import * as React from 'react';
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Download, HardDrive, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModelInfo {
  id: string;
  name: string;
  files: string[];
  size: string;
  status: 'not_installed' | 'downloading' | 'installed' | 'error';
  progress: number;
}

export default function ModelManager() {
  const [models, setModels] = React.useState<ModelInfo[]>([]);
  const [refreshing, setRefreshing] = React.useState(false);

  const fetchModels = React.useCallback(() => {
    setRefreshing(true);
    window.electron.send('toMain', { type: 'GET_MODELS' });
  }, []);

  const handleDownload = (modelId: string) => {
    window.electron.send('toMain', { 
        type: 'DOWNLOAD_MODEL', 
        payload: { modelId } 
    });
    
    // Optimistic update
    setModels(prev => prev.map(m => 
        m.id === modelId ? { ...m, status: 'downloading', progress: 0 } : m
    ));
  };

  React.useEffect(() => {
    fetchModels();

    const cleanup = window.electron.on('fromMain', (data: any) => {
        if (data.type === 'MODELS_LIST') {
            setModels(data.payload);
            setRefreshing(false);
        } else if (data.type === 'MODEL_DOWNLOAD_PROGRESS') {
            setModels(prev => prev.map(m => 
                m.id === data.payload.modelId ? { ...m, status: 'downloading', progress: data.payload.progress } : m
            ));
        } else if (data.type === 'MODEL_DOWNLOAD_COMPLETE') {
            setModels(prev => prev.map(m => 
                m.id === data.payload.modelId ? { ...m, status: 'installed', progress: 100 } : m
            ));
        }
    });

    return cleanup;
  }, [fetchModels]);

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
            <h1 className="text-2xl font-bold">Model Manager</h1>
            <p className="text-ios-text-secondary mt-1">Manage your local AI models and checkpoints.</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchModels} disabled={refreshing}>
            <RefreshCw className={cn("w-4 h-4 mr-2", refreshing && "animate-spin")} />
            Refresh
        </Button>
      </header>

      <div className="grid gap-4">
        {models.map((model) => (
            <Card key={model.id} className="p-0 overflow-hidden flex flex-col md:flex-row">
                <div className="p-6 flex-1">
                    <div className="flex items-start justify-between">
                        <div>
                            <h3 className="text-lg font-semibold flex items-center gap-2">
                                {model.name}
                                {model.status === 'installed' && <CheckCircle2 className="w-4 h-4 text-ios-success" />}
                            </h3>
                            <p className="text-sm text-ios-text-secondary mt-1">{model.files.length} files • {model.size}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            {model.status === 'not_installed' && (
                                <Button onClick={() => handleDownload(model.id)}>
                                    <Download className="w-4 h-4 mr-2" />
                                    Download
                                </Button>
                            )}
                            {model.status === 'downloading' && (
                                <Button disabled variant="secondary">
                                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                                    {model.progress}%
                                </Button>
                            )}
                            {model.status === 'installed' && (
                                <Button variant="secondary" disabled>
                                    <HardDrive className="w-4 h-4 mr-2" />
                                    Installed
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Progress Bar */}
                    {model.status === 'downloading' && (
                        <div className="mt-4 w-full bg-ios-separator/20 h-2 rounded-full overflow-hidden">
                            <div 
                                className="bg-ios-primary h-full transition-all duration-300" 
                                style={{ width: `${model.progress}%` }}
                            />
                        </div>
                    )}
                </div>
            </Card>
        ))}

        {models.length === 0 && !refreshing && (
            <div className="text-center py-12 text-ios-text-secondary">
                <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No models found in catalog.</p>
            </div>
        )}
      </div>
    </div>
  );
}
