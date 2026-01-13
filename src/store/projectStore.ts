import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Project {
  id: string;
  name: string;
  type: 'icon' | 'image';
  previewUrl: string; // Base64 or file path
  createdAt: number;
  prompt: string;
}

interface ProjectState {
  projects: Project[];
  addProject: (project: Omit<Project, 'id' | 'createdAt'>) => void;
  removeProject: (id: string) => void;
  getRecentProjects: (limit?: number) => Project[];
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set, get) => ({
      projects: [],
      addProject: (project) => set((state) => ({
        projects: [
          {
            ...project,
            id: Math.random().toString(36).substring(2, 9) + Date.now().toString(36),
            createdAt: Date.now(),
          },
          ...state.projects,
        ],
      })),
      removeProject: (id) => set((state) => ({
        projects: state.projects.filter((p) => p.id !== id),
      })),
      getRecentProjects: (limit = 3) => {
        return get().projects.slice(0, limit);
      },
    }),
    {
      name: 'project-storage',
    }
  )
);
