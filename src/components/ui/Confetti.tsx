import * as React from 'react';
import { cn } from '@/lib/utils';

interface ConfettiProps {
    active: boolean;
    duration?: number;
}

interface Particle {
    id: number;
    x: number;
    y: number;
    rotation: number;
    color: string;
    size: number;
    velocity: { x: number; y: number };
}

const COLORS = [
    '#6366f1', // indigo
    '#8b5cf6', // violet
    '#ec4899', // pink
    '#f59e0b', // amber
    '#10b981', // emerald
    '#06b6d4', // cyan
    '#3b82f6', // blue
];

export function Confetti({ active, duration = 3000 }: ConfettiProps) {
    const [particles, setParticles] = React.useState<Particle[]>([]);
    const containerRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        if (!active) {
            setParticles([]);
            return;
        }

        // Generate particles
        const newParticles: Particle[] = [];
        for (let i = 0; i < 50; i++) {
            newParticles.push({
                id: i,
                x: 50 + (Math.random() - 0.5) * 20, // Start near center
                y: 50,
                rotation: Math.random() * 360,
                color: COLORS[Math.floor(Math.random() * COLORS.length)],
                size: 8 + Math.random() * 8,
                velocity: {
                    x: (Math.random() - 0.5) * 15,
                    y: -10 - Math.random() * 10,
                },
            });
        }
        setParticles(newParticles);

        // Clear after duration
        const timeout = setTimeout(() => {
            setParticles([]);
        }, duration);

        return () => clearTimeout(timeout);
    }, [active, duration]);

    if (particles.length === 0) return null;

    return (
        <div
            ref={containerRef}
            className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden"
        >
            {particles.map((particle) => (
                <div
                    key={particle.id}
                    className="absolute animate-confetti-fall"
                    style={{
                        left: `${particle.x}%`,
                        top: `${particle.y}%`,
                        width: particle.size,
                        height: particle.size * 0.6,
                        backgroundColor: particle.color,
                        borderRadius: 2,
                        transform: `rotate(${particle.rotation}deg)`,
                        '--velocity-x': particle.velocity.x,
                        '--velocity-y': particle.velocity.y,
                        '--rotation': particle.rotation,
                    } as React.CSSProperties}
                />
            ))}
        </div>
    );
}

// Hook for triggering confetti
export function useConfetti() {
    const [isActive, setIsActive] = React.useState(false);

    const trigger = React.useCallback(() => {
        setIsActive(true);
        // Auto-reset after animation
        setTimeout(() => setIsActive(false), 100);
    }, []);

    return { isActive, trigger };
}
