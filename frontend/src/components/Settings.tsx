import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  FolderOpen,
  Settings as SettingsIcon,
  FolderCog,
  Search,
  Key,
} from 'lucide-react';
import { useProjectStore } from '../store/projects';
import { ProjectManagement } from './ProjectManagement';
import { ProjectScanner } from './ProjectScanner';
import { LicenseManager } from './LicenseManager';

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

type Tab = 'general' | 'projects' | 'discover' | 'license';

export const Settings: React.FC<SettingsProps> = ({ isOpen, onClose }) => {
  const { scanDirectories, addProject, addScanDirectory, removeScanDirectory } =
    useProjectStore();
  const [newDirectory, setNewDirectory] = useState('');
  const [manualProjectPath, setManualProjectPath] = useState('');
  const [manualProjectName, setManualProjectName] = useState('');
  const [activeTab, setActiveTab] = useState<Tab>('general');

  if (!isOpen) return null;

  const handleAddDirectory = () => {
    if (newDirectory.trim()) {
      addScanDirectory(newDirectory.trim());
      setNewDirectory('');
    }
  };

  const handleAddManualProject = () => {
    if (manualProjectPath.trim() && manualProjectName.trim()) {
      addProject({
        name: manualProjectName.trim(),
        path: manualProjectPath.trim(),
        aiosVersion: null,
        status: 'warning', // Will be validated
        isArchived: false,
      });
      setManualProjectPath('');
      setManualProjectName('');
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-surface-primary border border-surface-tertiary rounded-lg shadow-2xl z-50 max-h-[80vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
      >
        {/* Header */}
        <div className="border-b border-surface-secondary sticky top-0 bg-surface-primary z-10">
          <div className="flex items-center justify-between p-6">
            <h2 id="settings-title" className="text-xl font-semibold text-text-primary">
              Settings
            </h2>
            <button
              onClick={onClose}
              className="p-2 rounded-md hover:bg-surface-secondary transition-colors"
              aria-label="Close settings"
            >
              <X className="w-5 h-5 text-text-secondary" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 px-6">
            <button
              onClick={() => setActiveTab('general')}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors border-b-2 ${
                activeTab === 'general'
                  ? 'border-blue-500 text-text-primary'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              <SettingsIcon className="w-4 h-4" />
              General
            </button>
            <button
              onClick={() => setActiveTab('discover')}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors border-b-2 ${
                activeTab === 'discover'
                  ? 'border-blue-500 text-text-primary'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              <Search className="w-4 h-4" />
              Discover Projects
            </button>
            <button
              onClick={() => setActiveTab('projects')}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors border-b-2 ${
                activeTab === 'projects'
                  ? 'border-blue-500 text-text-primary'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              <FolderCog className="w-4 h-4" />
              Manage Projects
            </button>
            <button
              onClick={() => setActiveTab('license')}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors border-b-2 ${
                activeTab === 'license'
                  ? 'border-blue-500 text-text-primary'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              <Key className="w-4 h-4" />
              License
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-8">
          {activeTab === 'general' && (
            <>
          {/* Scan Directories Section */}
          <section>
            <h3 className="text-lg font-semibold text-text-primary mb-4">
              Project Scan Directories
            </h3>
            <p className="text-sm text-text-secondary mb-4">
              Add directories to automatically discover AIOS projects
            </p>

            {/* Directory List */}
            <div className="space-y-2 mb-4">
              {scanDirectories.length === 0 ? (
                <div className="text-sm text-text-tertiary text-center py-4">
                  No scan directories configured
                </div>
              ) : (
                scanDirectories.map((dir, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-surface-secondary p-3 rounded-md"
                  >
                    <div className="flex items-center gap-2 flex-1 overflow-hidden">
                      <FolderOpen className="w-4 h-4 text-text-secondary flex-shrink-0" />
                      <span className="text-sm text-text-primary font-mono truncate">
                        {dir}
                      </span>
                    </div>
                    <button
                      onClick={() => removeScanDirectory(dir)}
                      className="p-1 rounded hover:bg-surface-tertiary transition-colors text-text-secondary hover:text-red-500"
                      aria-label="Remove directory"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Add Directory */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newDirectory}
                onChange={(e) => setNewDirectory(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddDirectory()}
                placeholder="/Users/username/projects"
                className="flex-1 px-3 py-2 text-sm bg-surface-secondary border border-surface-tertiary rounded text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleAddDirectory}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
          </section>

          {/* Manual Project Add Section */}
          <section>
            <h3 className="text-lg font-semibold text-text-primary mb-4">Add Project Manually</h3>
            <p className="text-sm text-text-secondary mb-4">
              Enter project details to add it without scanning
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-text-secondary block mb-1">Project Name</label>
                <input
                  type="text"
                  value={manualProjectName}
                  onChange={(e) => setManualProjectName(e.target.value)}
                  placeholder="My AIOS Project"
                  className="w-full px-3 py-2 text-sm bg-surface-secondary border border-surface-tertiary rounded text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-xs text-text-secondary block mb-1">Project Path</label>
                <input
                  type="text"
                  value={manualProjectPath}
                  onChange={(e) => setManualProjectPath(e.target.value)}
                  placeholder="/Users/username/my-aios-project"
                  className="w-full px-3 py-2 text-sm bg-surface-secondary border border-surface-tertiary rounded text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>

              <button
                onClick={handleAddManualProject}
                disabled={!manualProjectName.trim() || !manualProjectPath.trim()}
                className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-surface-tertiary disabled:text-text-tertiary text-white text-sm rounded transition-colors font-semibold"
              >
                Add Project
              </button>
            </div>
          </section>

            </>
          )}

          {activeTab === 'discover' && <ProjectScanner />}

          {activeTab === 'projects' && <ProjectManagement />}

          {activeTab === 'license' && <LicenseManager />}
        </div>
      </div>
    </>
  );
};
