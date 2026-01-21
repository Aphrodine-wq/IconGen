import * as React from 'react';
import { cn } from '@/lib/utils';
import { Smartphone, Store, Grid, Layers } from 'lucide-react';
import { DevicePreview } from './DevicePreview';
import { AppStorePreview } from './AppStorePreview';
import { IconAnatomyOverlay, AnatomyToggle } from './IconAnatomyOverlay';
import { motion, AnimatePresence } from 'framer-motion';

interface PreviewTabsProps {
    iconUrl: string | null;
    appName?: string;
    className?: string;
}

type TabId = 'device' | 'appstore' | 'anatomy';

const TABS = [
    { id: 'device' as TabId, label: 'Device', icon: Smartphone },
    { id: 'appstore' as TabId, label: 'App Store', icon: Store },
    { id: 'anatomy' as TabId, label: 'Anatomy', icon: Grid },
];

export function PreviewTabs({ iconUrl, appName = 'Your App', className }: PreviewTabsProps) {
    const [activeTab, setActiveTab] = React.useState<TabId>('device');

    return (
        <div className={cn('flex flex-col', className)}>
            {/* Tab Bar */}
            <div className="flex border-b border-ios-separator/20 mb-4">
                {TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                'flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors relative',
                                isActive
                                    ? 'text-ios-primary'
                                    : 'text-ios-text-secondary hover:text-ios-text-primary'
                            )}
                        >
                            <Icon className="w-4 h-4" />
                            {tab.label}
                            {isActive && (
                                <motion.div
                                    layoutId="tab-indicator"
                                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-ios-primary"
                                />
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Tab Content */}
            <div className="flex-1 min-h-0">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.15 }}
                        className="h-full"
                    >
                        {activeTab === 'device' && (
                            <DevicePreview iconUrl={iconUrl} />
                        )}

                        {activeTab === 'appstore' && (
                            <AppStorePreview iconUrl={iconUrl} appName={appName} />
                        )}

                        {activeTab === 'anatomy' && (
                            <div className="flex flex-col items-center gap-4">
                                <p className="text-sm text-ios-text-secondary text-center max-w-xs">
                                    View safe zones, grid lines, and corner radius guides for your icon.
                                </p>
                                <div className="relative w-64 h-64 rounded-[22%] overflow-hidden bg-white shadow-2xl border border-ios-separator/20">
                                    {iconUrl ? (
                                        <img src={iconUrl} alt="Icon" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center">
                                            <Layers className="w-16 h-16 text-ios-text-tertiary" />
                                        </div>
                                    )}
                                    <IconAnatomyOverlay show={true} size={256} />
                                </div>
                                <div className="flex flex-wrap gap-2 justify-center text-xs">
                                    <span className="px-2 py-1 rounded bg-green-500/10 text-green-500">Safe Zone: 80%</span>
                                    <span className="px-2 py-1 rounded bg-orange-500/10 text-orange-500">Corner: 22%</span>
                                    <span className="px-2 py-1 rounded bg-cyan-500/10 text-cyan-500">Grid: 8×8</span>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
