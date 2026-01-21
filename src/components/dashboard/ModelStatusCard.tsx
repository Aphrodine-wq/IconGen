import * as React from 'react';
import { Cpu, Cloud, CheckCircle2, AlertCircle, Settings } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

interface Model {
    id: string;
    name: string;
    type: 'local' | 'cloud';
    configured: boolean;
}

export function ModelStatusCard() {
    const navigate = useNavigate();
    const [models, setModels] = React.useState<Model[]>([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        if (!window.electron) {
            // In browser dev mode, just show default state
            setLoading(false);
            return;
        }

        // Request available models from main process
        const handleModels = (data: any) => {
            if (data.type === 'AVAILABLE_MODELS') {
                setModels(data.payload.models || []);
                setLoading(false);
            }
        };

        const cleanup = window.electron.on('fromMain', handleModels);
        window.electron.send('toMain', { type: 'GET_AVAILABLE_MODELS' });

        return cleanup;
    }, []);

    const configuredModels = models.filter((m) => m.configured);
    const hasConfiguredModel = configuredModels.length > 0;

    if (loading) {
        return (
            <div className="p-6 rounded-2xl border border-ios-separator/20 bg-ios-surface/50 animate-pulse">
                <div className="h-5 bg-ios-separator/20 rounded w-24 mb-4" />
                <div className="h-4 bg-ios-separator/20 rounded w-48" />
            </div>
        );
    }

    return (
        <div className={cn(
            'p-6 rounded-2xl border transition-all',
            hasConfiguredModel
                ? 'border-green-500/20 bg-green-500/5'
                : 'border-yellow-500/20 bg-yellow-500/5'
        )}>
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <div className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center',
                        hasConfiguredModel ? 'bg-green-500/10' : 'bg-yellow-500/10'
                    )}>
                        {hasConfiguredModel ? (
                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                        ) : (
                            <AlertCircle className="w-5 h-5 text-yellow-500" />
                        )}
                    </div>
                    <div>
                        <h3 className="font-semibold">AI Model Status</h3>
                        <p className={cn(
                            'text-sm',
                            hasConfiguredModel ? 'text-green-400' : 'text-yellow-400'
                        )}>
                            {hasConfiguredModel
                                ? `${configuredModels.length} model${configuredModels.length > 1 ? 's' : ''} ready`
                                : 'No models configured'}
                        </p>
                    </div>
                </div>

                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/settings')}
                >
                    <Settings className="w-4 h-4 mr-1" />
                    Configure
                </Button>
            </div>

            {hasConfiguredModel && (
                <div className="mt-4 flex flex-wrap gap-2">
                    {configuredModels.map((model) => (
                        <div
                            key={model.id}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-ios-surface border border-ios-separator/20 text-sm"
                        >
                            {model.type === 'local' ? (
                                <Cpu className="w-3.5 h-3.5 text-blue-400" />
                            ) : (
                                <Cloud className="w-3.5 h-3.5 text-purple-400" />
                            )}
                            <span>{model.name}</span>
                        </div>
                    ))}
                </div>
            )}

            {!hasConfiguredModel && (
                <p className="mt-3 text-sm text-ios-text-secondary">
                    Set up a local ONNX model or add your OpenAI/Stability API key to start generating icons.
                </p>
            )}
        </div>
    );
}
