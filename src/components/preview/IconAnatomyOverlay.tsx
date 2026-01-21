import * as React from 'react';
import { cn } from '@/lib/utils';
import { Eye, EyeOff, Grid, Ruler, Square } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface IconAnatomyOverlayProps {
    show: boolean;
    size?: number;
    className?: string;
}

export function IconAnatomyOverlay({ show, size = 512, className }: IconAnatomyOverlayProps) {
    if (!show) return null;

    const padding = size * 0.1; // 10% padding
    const safeZone = size * 0.8; // 80% safe zone
    const cornerRadius = size * 0.22; // iOS corner radius ratio

    return (
        <div className={cn('absolute inset-0 pointer-events-none z-10', className)}>
            {/* Grid Lines */}
            <svg className="absolute inset-0 w-full h-full opacity-30">
                <defs>
                    <pattern id="grid" width="64" height="64" patternUnits="userSpaceOnUse">
                        <path d="M 64 0 L 0 0 0 64" fill="none" stroke="white" strokeWidth="0.5" />
                    </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>

            {/* Center Crosshair */}
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-cyan-400/60" />
            <div className="absolute top-1/2 left-0 right-0 h-px bg-cyan-400/60" />

            {/* Safe Zone */}
            <div
                className="absolute border-2 border-dashed border-green-400/60"
                style={{
                    left: padding,
                    top: padding,
                    right: padding,
                    bottom: padding,
                    borderRadius: cornerRadius * 0.8,
                }}
            />

            {/* Corner Radius Guide (iOS) */}
            <svg className="absolute inset-0 w-full h-full">
                <rect
                    x="0"
                    y="0"
                    width="100%"
                    height="100%"
                    rx={cornerRadius}
                    ry={cornerRadius}
                    fill="none"
                    stroke="rgba(255, 165, 0, 0.5)"
                    strokeWidth="2"
                    strokeDasharray="8 4"
                />
            </svg>

            {/* Labels */}
            <div className="absolute top-2 left-2 flex flex-col gap-1">
                <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-black/70 backdrop-blur text-[10px] text-white">
                    <div className="w-2 h-2 rounded-sm bg-green-400" />
                    Safe Zone (80%)
                </div>
                <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-black/70 backdrop-blur text-[10px] text-white">
                    <div className="w-2 h-2 rounded-sm bg-orange-400" />
                    iOS Corner Radius
                </div>
                <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-black/70 backdrop-blur text-[10px] text-white">
                    <div className="w-2 h-2 rounded-sm bg-cyan-400" />
                    Center Guides
                </div>
            </div>

            {/* Dimensions */}
            <div className="absolute bottom-2 right-2 px-2 py-1 rounded bg-black/70 backdrop-blur text-[10px] text-white">
                {size} × {size}px
            </div>
        </div>
    );
}

interface AnatomyToggleProps {
    enabled: boolean;
    onToggle: () => void;
}

export function AnatomyToggle({ enabled, onToggle }: AnatomyToggleProps) {
    return (
        <Button
            variant="secondary"
            size="icon"
            onClick={onToggle}
            className={cn(
                'h-9 w-9 rounded-full transition-all',
                enabled && 'bg-ios-primary/20 text-ios-primary'
            )}
            title={enabled ? 'Hide Guides' : 'Show Guides'}
        >
            {enabled ? (
                <EyeOff className="w-4 h-4" />
            ) : (
                <Grid className="w-4 h-4" />
            )}
        </Button>
    );
}
