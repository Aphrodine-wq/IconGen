import * as React from 'react';
import { cn } from '@/lib/utils';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
    shimmer?: boolean;
}

export function Skeleton({ className, shimmer = true, ...props }: SkeletonProps) {
    return (
        <div
            className={cn(
                'rounded-lg bg-ios-separator/20',
                shimmer && 'animate-pulse',
                className
            )}
            {...props}
        />
    );
}

export function SkeletonCard() {
    return (
        <div className="p-4 rounded-xl border border-ios-separator/20 bg-ios-surface/50 space-y-4">
            <Skeleton className="h-32 w-full rounded-xl" />
            <div className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
            </div>
        </div>
    );
}

export function SkeletonImage() {
    return (
        <div className="aspect-square rounded-xl overflow-hidden relative">
            <Skeleton className="absolute inset-0" />
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-10 h-10 border-2 border-ios-primary/30 border-t-ios-primary rounded-full animate-spin" />
            </div>
        </div>
    );
}

export function SkeletonText({ lines = 3 }: { lines?: number }) {
    return (
        <div className="space-y-2">
            {Array.from({ length: lines }).map((_, i) => (
                <Skeleton
                    key={i}
                    className="h-3"
                    style={{ width: `${100 - i * 15}%` }}
                />
            ))}
        </div>
    );
}

export function SkeletonGrid({ count = 4 }: { count?: number }) {
    return (
        <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: count }).map((_, i) => (
                <SkeletonCard key={i} />
            ))}
        </div>
    );
}
