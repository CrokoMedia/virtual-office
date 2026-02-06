import * as fs from 'fs';
import * as path from 'path';
import type { DiscoveredProject } from '@virtual-office/shared';

export class ProjectScanner {
  /**
   * Scans a directory for AIOS projects
   * @param directory - The directory to scan
   * @param recursive - Whether to scan subdirectories (default: true)
   * @param maxDepth - Maximum depth to scan (default: 3)
   */
  async scanDirectory(
    directory: string,
    recursive: boolean = true,
    maxDepth: number = 3
  ): Promise<DiscoveredProject[]> {
    const projects: DiscoveredProject[] = [];

    try {
      await this._scanDirectoryRecursive(directory, projects, 0, maxDepth, recursive);
    } catch (error) {
      console.error(`Error scanning directory ${directory}:`, error);
      throw new Error(`Failed to scan directory: ${directory}`);
    }

    return projects;
  }

  /**
   * Validates if a given path is an AIOS project
   * @param projectPath - The path to validate
   */
  async validateProject(projectPath: string): Promise<{
    isValid: boolean;
    hasAiosCore: boolean;
    hasAiosConfig: boolean;
    aiosVersion: string | null;
    error?: string;
  }> {
    try {
      const stats = await fs.promises.stat(projectPath);
      if (!stats.isDirectory()) {
        return {
          isValid: false,
          hasAiosCore: false,
          hasAiosConfig: false,
          aiosVersion: null,
          error: 'Path is not a directory',
        };
      }

      const hasAiosCore = await this._hasAiosCore(projectPath);
      const hasAiosConfig = await this._hasAiosConfig(projectPath);
      const aiosVersion = await this._getAiosVersion(projectPath);

      const isValid = hasAiosCore || hasAiosConfig;

      return {
        isValid,
        hasAiosCore,
        hasAiosConfig,
        aiosVersion,
      };
    } catch (error) {
      return {
        isValid: false,
        hasAiosCore: false,
        hasAiosConfig: false,
        aiosVersion: null,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private async _scanDirectoryRecursive(
    directory: string,
    projects: DiscoveredProject[],
    currentDepth: number,
    maxDepth: number,
    recursive: boolean
  ): Promise<void> {
    // Check if directory exists and is accessible
    try {
      const stats = await fs.promises.stat(directory);
      if (!stats.isDirectory()) {
        return;
      }
    } catch (error) {
      // Skip inaccessible directories
      return;
    }

    // Check if this directory is an AIOS project
    const hasAiosCore = await this._hasAiosCore(directory);
    const hasAiosConfig = await this._hasAiosConfig(directory);

    if (hasAiosCore || hasAiosConfig) {
      const aiosVersion = await this._getAiosVersion(directory);
      const projectName = path.basename(directory);

      projects.push({
        name: projectName,
        path: directory,
        aiosVersion,
        hasAiosCore,
        hasAiosConfig,
      });

      // If we found a project, don't scan its subdirectories
      return;
    }

    // Check if we should scan subdirectories
    // For the root level (currentDepth === 0), always check immediate children
    // For deeper levels, only continue if recursive is enabled and we haven't reached max depth
    const shouldScanSubdirectories =
      currentDepth === 0 || (recursive && currentDepth < maxDepth);

    if (shouldScanSubdirectories) {
      try {
        const entries = await fs.promises.readdir(directory, { withFileTypes: true });

        // Filter out hidden directories and common non-project folders
        const subdirectories = entries.filter(
          (entry) =>
            entry.isDirectory() &&
            !entry.name.startsWith('.') &&
            !this._isExcludedDirectory(entry.name)
        );

        // Scan subdirectories
        await Promise.all(
          subdirectories.map((subdir) =>
            this._scanDirectoryRecursive(
              path.join(directory, subdir.name),
              projects,
              currentDepth + 1,
              maxDepth,
              recursive
            )
          )
        );
      } catch (error) {
        // Skip directories we can't read
        console.warn(`Cannot read directory ${directory}:`, error);
      }
    }
  }

  private async _hasAiosCore(directory: string): Promise<boolean> {
    try {
      const aiosCorePath = path.join(directory, '.aios-core');
      const stats = await fs.promises.stat(aiosCorePath);
      return stats.isDirectory();
    } catch {
      return false;
    }
  }

  private async _hasAiosConfig(directory: string): Promise<boolean> {
    try {
      const configPath = path.join(directory, 'aios.config.js');
      await fs.promises.access(configPath, fs.constants.F_OK);
      return true;
    } catch {
      // Also check for .ts version
      try {
        const configPath = path.join(directory, 'aios.config.ts');
        await fs.promises.access(configPath, fs.constants.F_OK);
        return true;
      } catch {
        return false;
      }
    }
  }

  private async _getAiosVersion(directory: string): Promise<string | null> {
    try {
      // Try to read version from .aios-core/version file
      const versionPath = path.join(directory, '.aios-core', 'version');
      const versionContent = await fs.promises.readFile(versionPath, 'utf-8');
      return versionContent.trim();
    } catch {
      // Try to read from aios.config.js
      try {
        const configPath = path.join(directory, 'aios.config.js');
        const configContent = await fs.promises.readFile(configPath, 'utf-8');

        // Simple regex to extract version
        const versionMatch = configContent.match(/version[:\s]+['"]([^'"]+)['"]/);
        if (versionMatch) {
          return versionMatch[1];
        }
      } catch {
        // Version not found
      }

      // Try to read from package.json
      try {
        const packagePath = path.join(directory, 'package.json');
        const packageContent = await fs.promises.readFile(packagePath, 'utf-8');
        const packageJson = JSON.parse(packageContent);

        // Look for aios-core dependency
        const aiosDep =
          packageJson.dependencies?.['@synkra/aios-core'] ||
          packageJson.devDependencies?.['@synkra/aios-core'];

        if (aiosDep) {
          return aiosDep.replace(/[\^~>=<]/g, '').trim();
        }
      } catch {
        // Package.json not found or invalid
      }
    }

    return null;
  }

  private _isExcludedDirectory(name: string): boolean {
    const excluded = [
      'node_modules',
      'dist',
      'build',
      'out',
      'coverage',
      '.git',
      '.next',
      '.nuxt',
      'vendor',
      'tmp',
      'temp',
      '.cache',
      '.vscode',
      '.idea',
    ];

    return excluded.includes(name);
  }
}
