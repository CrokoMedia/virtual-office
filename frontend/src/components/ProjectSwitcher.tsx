import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, FolderOpen, Lock } from 'lucide-react';
import { useProjectStore } from '../store/projects';
import { useLicenseStore } from '../store/license';

export const ProjectSwitcher: React.FC = () => {
  const { projects, activeProjectId, setActiveProject } = useProjectStore();
  const hasMultiProjectFeature = useLicenseStore((state) => state.hasFeature('multiProject'));
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const activeProjects = projects.filter((p) => !p.isArchived);
  const activeProject = activeProjects.find((p) => p.id === activeProjectId);

  // Check if user is trying to use multi-project without license
  const needsUpgrade = activeProjects.length > 1 && !hasMultiProjectFeature;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  if (activeProjects.length === 0) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-surface-secondary rounded-md text-text-secondary text-sm">
        <FolderOpen className="w-4 h-4" />
        <span>No projects</span>
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Switcher Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-surface-secondary hover:bg-surface-tertiary rounded-md transition-colors text-text-primary text-sm min-w-[200px] justify-between"
        aria-label="Switch project"
        aria-expanded={isOpen}
        disabled={needsUpgrade}
      >
        <div className="flex items-center gap-2 flex-1 overflow-hidden">
          <FolderOpen className="w-4 h-4 text-text-secondary flex-shrink-0" />
          <span className="truncate font-medium">
            {activeProject ? activeProject.name : 'Select Project'}
          </span>
        </div>
        {needsUpgrade ? (
          <Lock className="w-4 h-4 text-yellow-500" />
        ) : (
          <ChevronDown className={`w-4 h-4 text-text-secondary transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        )}
      </button>

      {/* Upgrade Prompt for Multi-Project */}
      {needsUpgrade && (
        <div className="absolute top-full right-0 mt-2 w-80 bg-surface-primary border-2 border-blue-500 rounded-md shadow-xl z-50 p-4">
          <div className="flex items-start gap-3 mb-3">
            <Lock className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-text-primary mb-1">
                Multi-Project Access (Enterprise)
              </h3>
              <p className="text-xs text-text-secondary mb-3">
                You have {activeProjects.length} projects. The Open Source edition supports 1 project at a time.
                Upgrade to Enterprise to switch between multiple projects.
              </p>
              <a
                href="https://virtualoffice.dev/pricing"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded transition-colors font-semibold"
              >
                Upgrade to Enterprise
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Dropdown */}
      {isOpen && !needsUpgrade && (
        <div className="absolute top-full right-0 mt-2 w-64 bg-surface-primary border border-surface-tertiary rounded-md shadow-lg z-50 overflow-hidden">
          <div className="max-h-80 overflow-y-auto">
            {activeProjects.map((project) => (
              <button
                key={project.id}
                onClick={() => {
                  setActiveProject(project.id);
                  setIsOpen(false);
                }}
                className={`w-full px-4 py-3 text-left hover:bg-surface-secondary transition-colors ${
                  project.id === activeProjectId ? 'bg-surface-secondary' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-text-primary truncate">
                        {project.name}
                      </span>
                      {project.id === activeProjectId && (
                        <span className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0" aria-label="Active project" />
                      )}
                    </div>
                    <p className="text-xs text-text-tertiary font-mono truncate">
                      {project.path}
                    </p>
                    {project.aiosVersion && (
                      <p className="text-xs text-text-secondary mt-1">
                        AIOS {project.aiosVersion}
                      </p>
                    )}
                  </div>
                  <span
                    className={`px-2 py-0.5 text-xs rounded flex-shrink-0 ml-2 ${
                      project.status === 'valid'
                        ? 'bg-green-500 bg-opacity-20 text-green-500'
                        : project.status === 'warning'
                        ? 'bg-yellow-500 bg-opacity-20 text-yellow-500'
                        : 'bg-red-500 bg-opacity-20 text-red-500'
                    }`}
                  >
                    {project.status}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Empty State */}
          {activeProjects.length === 0 && (
            <div className="px-4 py-8 text-center text-text-tertiary text-sm">
              <FolderOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No projects yet</p>
              <p className="text-xs mt-1">Add your first project in Settings</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
