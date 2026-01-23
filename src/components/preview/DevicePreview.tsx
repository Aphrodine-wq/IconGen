import * as React from 'react';
import { cn } from '@/lib/utils';
import { Smartphone, Monitor, TabletSmartphone } from 'lucide-react';

interface DevicePreviewProps {
    iconUrl: string | null;
    className?: string;
}

type DeviceType = 'iphone' | 'android' | 'ipad';

const DEVICE_CONFIGS = {
    iphone: {
        name: 'iPhone',
        icon: Smartphone,
        gridCols: 4,
        iconSize: 60,
        iconRadius: 14,
        bgColor: 'bg-slate-200 dark:bg-slate-800',
        dockBg: 'bg-white/20',
    },
    android: {
        name: 'Android',
        icon: Smartphone,
        gridCols: 5,
        iconSize: 48,
        iconRadius: 24,
        bgColor: 'bg-slate-300 dark:bg-slate-900',
        dockBg: 'bg-black/30',
    },
    ipad: {
        name: 'iPad',
        icon: TabletSmartphone,
        gridCols: 6,
        iconSize: 72,
        iconRadius: 18,
        bgColor: 'bg-slate-200 dark:bg-slate-800',
        dockBg: 'bg-white/20',
    },
};

// Placeholder app icons
const PLACEHOLDER_APPS = [
    { name: 'Messages', color: 'bg-green-500' },
    { name: 'Phone', color: 'bg-green-600' },
    { name: 'Safari', color: 'bg-blue-500' },
    { name: 'Mail', color: 'bg-blue-600' },
    { name: 'Photos', color: 'bg-orange-500' },
    { name: 'Camera', color: 'bg-gray-700' },
    { name: 'Settings', color: 'bg-gray-600' },
    { name: 'Music', color: 'bg-pink-500' },
];

export function DevicePreview({ iconUrl, className }: DevicePreviewProps) {
    const [device, setDevice] = React.useState<DeviceType>('iphone');
    const config = DEVICE_CONFIGS[device];

    return (
        <div className={cn('space-y-4', className)}>
            {/* Device Selector */}
            <div className="flex justify-center gap-2">
                {(Object.keys(DEVICE_CONFIGS) as DeviceType[]).map((d) => {
                    const DeviceIcon = DEVICE_CONFIGS[d].icon;
                    return (
                        <button
                            key={d}
                            onClick={() => setDevice(d)}
                            className={cn(
                                'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all',
                                device === d
                                    ? 'bg-ios-primary text-white'
                                    : 'bg-ios-surface text-ios-text-secondary hover:bg-ios-surface/80'
                            )}
                        >
                            <DeviceIcon className="w-4 h-4" />
                            {DEVICE_CONFIGS[d].name}
                        </button>
                    );
                })}
            </div>

            {/* Device Frame */}
            <div className="flex justify-center">
                <div
                    className={cn(
                        'relative rounded-[40px] p-3 bg-black shadow-2xl',
                        device === 'ipad' ? 'w-[380px]' : 'w-[280px]'
                    )}
                >
                    {/* Screen */}
                    <div
                        className={cn(
                            'relative overflow-hidden rounded-[32px]',
                            config.bgColor,
                            device === 'ipad' ? 'aspect-[4/3]' : 'aspect-[9/19]'
                        )}
                    >
                        {/* Status Bar */}
                        <div className="h-6 flex items-center justify-between px-6 text-white text-[10px] font-medium">
                            <span>9:41</span>
                            <div className="flex items-center gap-1">
                                <div className="w-4 h-2 border border-white rounded-sm">
                                    <div className="w-3/4 h-full bg-white rounded-sm" />
                                </div>
                            </div>
                        </div>

                        {/* App Grid */}
                        <div
                            className="px-4 py-6 grid gap-4"
                            style={{ gridTemplateColumns: `repeat(${config.gridCols}, 1fr)` }}
                        >
                            {PLACEHOLDER_APPS.slice(0, config.gridCols * 2 - 1).map((app, i) => (
                                <div key={i} className="flex flex-col items-center gap-1">
                                    <div
                                        className={cn(
                                            'shadow-lg',
                                            app.color
                                        )}
                                        style={{
                                            width: config.iconSize,
                                            height: config.iconSize,
                                            borderRadius: config.iconRadius,
                                        }}
                                    />
                                    <span className="text-white text-[9px] truncate max-w-full opacity-90">
                                        {app.name}
                                    </span>
                                </div>
                            ))}

                            {/* YOUR ICON */}
                            <div className="flex flex-col items-center gap-1">
                                <div
                                    className="bg-white shadow-lg overflow-hidden ring-2 ring-white/50"
                                    style={{
                                        width: config.iconSize,
                                        height: config.iconSize,
                                        borderRadius: config.iconRadius,
                                    }}
                                >
                                    {iconUrl ? (
                                        <img src={iconUrl} alt="Your Icon" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full bg-ios-surface2 flex items-center justify-center text-white text-lg font-bold">
                                            ?
                                        </div>
                                    )}
                                </div>
                                <span className="text-white text-[9px] font-medium">Your App</span>
                            </div>
                        </div>

                        {/* Dock */}
                        <div className={cn(
                            'absolute bottom-4 left-4 right-4 py-3 px-4 rounded-3xl',
                            config.dockBg
                        )}>
                            <div className="flex justify-around">
                                {PLACEHOLDER_APPS.slice(0, 4).map((app, i) => (
                                    <div
                                        key={i}
                                        className={cn('shadow-lg', app.color)}
                                        style={{
                                            width: config.iconSize * 0.9,
                                            height: config.iconSize * 0.9,
                                            borderRadius: config.iconRadius,
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Home Indicator */}
                    <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-white rounded-full" />
                </div>
            </div>

            {/* Label */}
            <p className="text-center text-xs text-ios-text-secondary">
                See how your icon looks on a real device
            </p>
        </div>
    );
}
