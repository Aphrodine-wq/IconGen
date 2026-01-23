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
    },
    dashboard: {
        icon: Sparkles,
        title: 'Ready to Create',
        description: 'Generate your first icon to see your recent activity and quick stats here.',
        action: 'Start Creating',
        actionPath: '/generate',
    },
    models: {
        icon: Upload,
        title: 'No Models Configured',
        description: 'Add a local ONNX model or configure cloud API keys to unlock AI generation.',
        action: 'Configure Models',
        actionPath: '/settings',
    },
};

export function EmptyState({ type, className }: EmptyStateProps) {
    const navigate = useNavigate();
    const config = EMPTY_STATE_CONFIG[type];
    const Icon = config.icon;

    return (
        <div className={cn('flex flex-col items-center justify-center text-center p-12', className)}>
            {/* Icon container */}
            <div className="w-24 h-24 rounded-ios-xl bg-ios-surface2 mb-6 flex items-center justify-center">
                <Icon className="w-10 h-10 text-ios-text-secondary" />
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
