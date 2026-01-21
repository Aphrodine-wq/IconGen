import * as React from 'react';
import { Wifi, WifiOff, CloudOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export function OfflineIndicator() {
    const [isOnline, setIsOnline] = React.useState(navigator.onLine);
    const [showBanner, setShowBanner] = React.useState(false);

    React.useEffect(() => {
        const handleOnline = () => {
            setIsOnline(true);
            setShowBanner(true);
            // Hide the "back online" banner after 3 seconds
            setTimeout(() => setShowBanner(false), 3000);
        };

        const handleOffline = () => {
            setIsOnline(false);
            setShowBanner(true);
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    return (
        <AnimatePresence>
            {showBanner && (
                <motion.div
                    initial={{ opacity: 0, y: -50 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -50 }}
                    className={cn(
                        'fixed top-4 left-1/2 -translate-x-1/2 z-[9999] flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-xl shadow-2xl',
                        isOnline
                            ? 'bg-green-500/10 border-green-500/30 text-green-400'
                            : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'
                    )}
                >
                    {isOnline ? (
                        <>
                            <Wifi className="w-5 h-5" />
                            <span className="text-sm font-medium">Back Online</span>
                        </>
                    ) : (
                        <>
                            <WifiOff className="w-5 h-5" />
                            <div>
                                <span className="text-sm font-medium block">You're Offline</span>
                                <span className="text-xs opacity-80">Cloud models unavailable</span>
                            </div>
                        </>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );
}

// Small status dot for the navbar
export function NetworkStatus() {
    const [isOnline, setIsOnline] = React.useState(navigator.onLine);

    React.useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    return (
        <div
            className={cn(
                'w-2 h-2 rounded-full transition-colors',
                isOnline ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'
            )}
            title={isOnline ? 'Online' : 'Offline'}
        />
    );
}
