import * as React from 'react';
import { cn } from '@/lib/utils';
import { Star, TrendingUp, Download } from 'lucide-react';

interface AppStorePreviewProps {
    iconUrl: string | null;
    appName?: string;
    developer?: string;
    className?: string;
}

export function AppStorePreview({ iconUrl, appName = 'Your App', developer = 'Your Studio', className }: AppStorePreviewProps) {
    return (
        <div className={cn('space-y-4', className)}>
            {/* App Store Card */}
            <div className="bg-white dark:bg-[#1c1c1e] rounded-2xl p-4 shadow-xl border border-ios-separator/10">
                <div className="flex gap-4">
                    {/* Icon */}
                    <div className="w-24 h-24 rounded-[22px] overflow-hidden bg-ios-surface shadow-lg flex-shrink-0">
                        {iconUrl ? (
                            <img src={iconUrl} alt={appName} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800" />
                        )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg truncate">{appName}</h3>
                        <p className="text-sm text-ios-text-secondary truncate">{developer}</p>

                        {/* Ratings */}
                        <div className="flex items-center gap-1 mt-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                    key={star}
                                    className={cn(
                                        'w-3.5 h-3.5',
                                        star <= 4 ? 'fill-orange-400 text-orange-400' : 'text-gray-300'
                                    )}
                                />
                            ))}
                            <span className="text-xs text-ios-text-secondary ml-1">4.8 (2.4K)</span>
                        </div>

                        {/* Category */}
                        <div className="flex items-center gap-2 mt-2">
                            <span className="text-xs bg-ios-surface px-2 py-0.5 rounded-full text-ios-text-secondary">
                                Productivity
                            </span>
                            <span className="text-xs text-ios-text-tertiary">#12</span>
                            <TrendingUp className="w-3 h-3 text-green-500" />
                        </div>
                    </div>

                    {/* Get Button */}
                    <div className="flex flex-col items-center justify-center">
                        <button className="px-6 py-1.5 bg-ios-primary rounded-full text-white text-sm font-semibold">
                            GET
                        </button>
                        <span className="text-[10px] text-ios-text-tertiary mt-1">In-App Purchases</span>
                    </div>
                </div>
            </div>

            {/* Search Result Preview */}
            <div className="bg-white dark:bg-[#1c1c1e] rounded-2xl p-3 shadow-lg border border-ios-separator/10">
                <div className="text-xs text-ios-text-secondary mb-2 px-1">Search Result</div>
                <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-ios-surface shadow flex-shrink-0">
                        {iconUrl ? (
                            <img src={iconUrl} alt={appName} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800" />
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm truncate">{appName}</h4>
                        <p className="text-xs text-ios-text-secondary truncate">Productivity</p>
                    </div>
                    <Download className="w-5 h-5 text-ios-primary" />
                </div>
            </div>

            {/* Label */}
            <p className="text-center text-xs text-ios-text-secondary">
                Preview how your app appears in the App Store
            </p>
        </div>
    );
}
