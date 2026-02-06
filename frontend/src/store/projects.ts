import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Project, ProjectConfig } from '@virtual-office/shared';

interface ProjectStore extends ProjectConfig {
  // Actions
  addProject: (project: Omit<Project, 'id' | 'addedAt' | 'lastAccessedAt'>) => void;
  removeProject: (projectId: string) => void;
  updateProject: (projectId: string, updates: Partial<Project>) => void;
  setActiveProject: (projectId: string | null) => void;
  addScanDirectory: (directory: string) => void;
  removeScanDirectory: (directory: string) => void;
  archiveProject: (projectId: string) => void;
  unarchiveProject: (projectId: string) => void;
  renameProject: (projectId: string, newName: string) => void;
}

export const useProjectStore = create<ProjectStore>()(
  persist(
    (set) => ({
      projects: [],
      scanDirectories: [],
      activeProjectId: null,

      addProject: (projectData) =>
        set((state) => {
          const newProject: Project = {
            ...projectData,
            id: crypto.randomUUID(),
            addedAt: new Date(),
            lastAccessedAt: null,
          };
          return { projects: [...state.projects, newProject] };
        }),

      removeProject: (projectId) =>
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== projectId),
          activeProjectId: state.activeProjectId === projectId ? null : state.activeProjectId,
        })),

      updateProject: (projectId, updates) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId ? { ...p, ...updates } : p
          ),
        })),

      setActiveProject: (projectId) =>
        set((state) => ({
          activeProjectId: projectId,
          projects: state.projects.map((p) =>
            p.id === projectId ? { ...p, lastAccessedAt: new Date() } : p
          ),
        })),

      addScanDirectory: (directory) =>
        set((state) => ({
          scanDirectories: [...new Set([...state.scanDirectories, directory])],
        })),

      removeScanDirectory: (directory) =>
        set((state) => ({
          scanDirectories: state.scanDirectories.filter((d) => d !== directory),
        })),

      archiveProject: (projectId) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId ? { ...p, isArchived: true } : p
          ),
        })),

      unarchiveProject: (projectId) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId ? { ...p, isArchived: false } : p
          ),
        })),

      renameProject: (projectId, newName) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId ? { ...p, name: newName } : p
          ),
        })),
    }),
    {
      name: 'virtual-office-projects',
    }
  )
);
