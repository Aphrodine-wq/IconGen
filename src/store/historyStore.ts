import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface HistoryItem {
    id: string;
    prompt: string;
    timestamp: number;
    previewUrl?: string;
    modelId: string;
    styleId?: string;
}

interface HistoryState {
    items: HistoryItem[];
    maxItems: number;
    addItem: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
    removeItem: (id: string) => void;
    clearHistory: () => void;
    getRecent: (count?: number) => HistoryItem[];
}

export const useHistoryStore = create<HistoryState>()(
    persist(
        (set, get) => ({
            items: [],
            maxItems: 50,

            addItem: (item) => {
                const newItem: HistoryItem = {
                    ...item,
                    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                    timestamp: Date.now(),
                };

                set((state) => {
                    const updated = [newItem, ...state.items];
                    // Keep only the most recent items
                    return { items: updated.slice(0, state.maxItems) };
                });
            },

            removeItem: (id) => {
                set((state) => ({
                    items: state.items.filter((item) => item.id !== id),
                }));
            },

            clearHistory: () => set({ items: [] }),

            getRecent: (count = 10) => {
                return get().items.slice(0, count);
            },
        }),
        {
            name: 'icongen-history',
        }
    )
);
