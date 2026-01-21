import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface PromptTemplate {
    id: string;
    name: string;
    prompt: string;
    styleId?: string;
    modelId?: string;
    createdAt: number;
    isDefault?: boolean;
}

interface TemplateState {
    templates: PromptTemplate[];
    addTemplate: (template: Omit<PromptTemplate, 'id' | 'createdAt'>) => void;
    removeTemplate: (id: string) => void;
    updateTemplate: (id: string, updates: Partial<PromptTemplate>) => void;
}

const DEFAULT_TEMPLATES: PromptTemplate[] = [
    {
        id: 'default-app-icon',
        name: 'Modern App Icon',
        prompt: 'A modern app icon, clean design, simple shape, vibrant gradient background',
        styleId: 'apple-flat',
        createdAt: 0,
        isDefault: true,
    },
    {
        id: 'default-game-icon',
        name: 'Game Icon',
        prompt: 'A game app icon, bold colors, dynamic composition, glossy finish',
        styleId: 'clay-3d',
        createdAt: 0,
        isDefault: true,
    },
    {
        id: 'default-minimal',
        name: 'Minimal Logo',
        prompt: 'Minimalist logo icon, single color, geometric shape, white background',
        styleId: 'none',
        createdAt: 0,
        isDefault: true,
    },
];

export const useTemplateStore = create<TemplateState>()(
    persist(
        (set, get) => ({
            templates: DEFAULT_TEMPLATES,

            addTemplate: (template) => {
                const newTemplate: PromptTemplate = {
                    ...template,
                    id: `template-${Date.now()}`,
                    createdAt: Date.now(),
                };
                set((state) => ({
                    templates: [...state.templates, newTemplate],
                }));
            },

            removeTemplate: (id) => {
                set((state) => ({
                    templates: state.templates.filter((t) => t.id !== id || t.isDefault),
                }));
            },

            updateTemplate: (id, updates) => {
                set((state) => ({
                    templates: state.templates.map((t) =>
                        t.id === id ? { ...t, ...updates } : t
                    ),
                }));
            },
        }),
        {
            name: 'icongen-templates',
        }
    )
);
