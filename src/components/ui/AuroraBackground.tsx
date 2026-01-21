import * as React from 'react';
import { cn } from '@/lib/utils';

interface AuroraBackgroundProps {
    className?: string;
    intensity?: 'subtle' | 'medium' | 'vibrant';
    children?: React.ReactNode;
}

export function AuroraBackground({ className, intensity = 'medium', children }: AuroraBackgroundProps) {
    const opacities = {
        subtle: 'opacity-20',
        medium: 'opacity-40',
        vibrant: 'opacity-60',
    };

    return (
        <div className={cn('relative overflow-hidden', className)}>
            {/* Aurora Gradient Blobs */}
            <div className={cn('absolute inset-0 pointer-events-none', opacities[intensity])}>
                {/* Primary blob - purple/pink */}
                <div
                    className="absolute w-[600px] h-[600px] rounded-full blur-[120px] animate-aurora-1"
                    style={{
                        background: 'radial-gradient(circle, rgba(139, 92, 246, 0.8) 0%, rgba(236, 72, 153, 0.4) 50%, transparent 70%)',
                        left: '-10%',
                        top: '-20%',
                    }}
                />

                {/* Secondary blob - blue/cyan */}
                <div
                    className="absolute w-[500px] h-[500px] rounded-full blur-[100px] animate-aurora-2"
                    style={{
                        background: 'radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(6, 182, 212, 0.4) 50%, transparent 70%)',
                        right: '-10%',
                        top: '30%',
                    }}
                />

                {/* Tertiary blob - green/teal */}
                <div
                    className="absolute w-[400px] h-[400px] rounded-full blur-[80px] animate-aurora-3"
                    style={{
                        background: 'radial-gradient(circle, rgba(16, 185, 129, 0.6) 0%, rgba(20, 184, 166, 0.3) 50%, transparent 70%)',
                        left: '30%',
                        bottom: '-10%',
                    }}
                />
            </div>

            {/* Content */}
            <div className="relative z-10">{children}</div>
        </div>
    );
}

// Add these keyframes to your global CSS or tailwind config:
// @keyframes aurora-1 {
//   0%, 100% { transform: translate(0, 0) scale(1); }
//   25% { transform: translate(10%, 5%) scale(1.1); }
//   50% { transform: translate(5%, 10%) scale(0.95); }
//   75% { transform: translate(-5%, 5%) scale(1.05); }
// }
// @keyframes aurora-2 {
//   0%, 100% { transform: translate(0, 0) scale(1); }
//   25% { transform: translate(-10%, 10%) scale(1.05); }
//   50% { transform: translate(-5%, -5%) scale(1.1); }
//   75% { transform: translate(10%, -10%) scale(0.95); }
// }
// @keyframes aurora-3 {
//   0%, 100% { transform: translate(0, 0) scale(1); }
//   33% { transform: translate(15%, -10%) scale(1.1); }
//   66% { transform: translate(-10%, 15%) scale(0.9); }
// }
