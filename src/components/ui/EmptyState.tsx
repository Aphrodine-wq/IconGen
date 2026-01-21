import * as React from 'react';
import { FolderOpen, Plus, Sparkles, Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

interface EmptyStateProps {
    type: 'library' | 'dashboard' | 'models';
    className?: string;
}

const EMPTY_STATE_CONFIG = {
    library: {
        icon: FolderOpen,
        title: 'No Projects Yet',
        description: 'Your generated icons and projects will appear here. Start creating to fill your library!',
        action: 'Generate Icon',
        actionPath: '/generate',
        color: 'from-purple-500 to-pink-500',
    },
    dashboard: {
        icon: Sparkles,
        title: 'Ready to Create',
        description: 'Generate your first icon to see your recent activity and quick stats here.',
        action: 'Start Creating',
        actionPath: '/generate',
        color: 'from-blue-500 to-cyan-500',
    },
    models: {
        icon: Upload,
        title: 'No Models Configured',
        description: 'Add a local ONNX model or configure cloud API keys to unlock AI generation.',
        action: 'Configure Models',
        actionPath: '/settings',
        color: 'from-orange-500 to-yellow-500',
    },
};

export function EmptyState({ type, className }: EmptyStateProps) {
    const navigate = useNavigate();
    const config = EMPTY_STATE_CONFIG[type];
    const Icon = config.icon;

    return (
        <div className={cn('flex flex-col items-center justify-center text-center p-12', className)}>
            {/* Gradient ring */}
            <div className={cn(
                'relative w-24 h-24 rounded-3xl bg-gradient-to-br mb-6 shadow-lg',
                config.color
            )}>
                <div className="absolute inset-1 bg-ios-background rounded-[22px] flex items-center justify-center">
                    <Icon className="w-10 h-10 text-ios-text-secondary" />
                </div>
            </div>

            <h3 className="text-xl font-semibold mb-2">{config.title}</h3>
            <p className="text-ios-text-secondary max-w-sm mb-6">{config.description}</p>

            <Button onClick={() => navigate(config.actionPath)}>
                <Plus className="w-4 h-4 mr-2" />
                {config.action}
            </Button>
        </div>
    );
}
