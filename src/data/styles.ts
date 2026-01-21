import { Component, Layers, Box, Cpu, Palette, Zap, Sparkles, Smile, PenTool, Globe } from 'lucide-react';

export interface StylePreset {
    id: string;
    name: string;
    description: string;
    icon: any; // Lucide icon
    msg: string; // The suffix appended to the prompt
    color: string; // Tailwinc color class for UI accent
}

export const STYLE_PRESETS: StylePreset[] = [
    {
        id: 'apple-flat',
        name: 'Apple Native',
        description: 'Clean, flat, standard iOS aesthetics',
        icon: Component,
        color: 'bg-blue-500',
        msg: ', apple ios app icon style, vector, flat design, minimal, white background, rounded corners, high resolution, 4k'
    },
    {
        id: 'clay-3d',
        name: '3D Clay',
        description: 'Soft, playful 3D claymorphism',
        icon: Smile,
        color: 'bg-orange-500',
        msg: ', 3d clay render, soft lighting, cute, playful, matte finish, blender 3d, pastel colors, high detail'
    },
    {
        id: 'glass',
        name: 'Glassmorphism',
        description: 'Translucent, frosted glass effects',
        icon: Layers,
        color: 'bg-cyan-500',
        msg: ', glassmorphism, transparent glass, frosted acrylic, blur effect, modern ui, soft shadows, futuristic, clean'
    },
    {
        id: 'pixel',
        name: 'Pixel Art',
        description: 'Retro 8-bit/16-bit gaming style',
        icon: Cpu,
        color: 'bg-purple-500',
        msg: ', pixel art, 16-bit, retro game asset, vibrant colors, sharp edges, sprite sheet style'
    },
    {
        id: 'neon',
        name: 'Neon Cyber',
        description: 'Glowing, dark mode cyberpunk vibes',
        icon: Zap,
        color: 'bg-pink-500',
        msg: ', cyberpunk, neon lights, glowing edges, dark background, futuristic, synthwave, digital art'
    },
    {
        id: 'sketch',
        name: 'Hand Drawn',
        description: 'Artistic pencil or ink sketch style',
        icon: PenTool,
        color: 'bg-yellow-500',
        msg: ', hand drawn sketch, pencil illustration, rough lines, artistic, doodle style, ink on paper'
    },
    {
        id: 'ultra-real',
        name: 'Photorealistic',
        description: 'High fidelity, texture-rich realism',
        icon: Globe,
        color: 'bg-green-500',
        msg: ', photorealistic, unreal engine 5, octane render, ray tracing, 8k, highly detailed textures, dramatic lighting'
    },
    {
        id: 'none',
        name: 'No Style',
        description: 'Raw model output without modifiers',
        icon: Box,
        color: 'bg-zinc-500',
        msg: ''
    }
];
