import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ProjectScanner } from './project-scanner';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

describe('ProjectScanner', () => {
  let scanner: ProjectScanner;
  let tempDir: string;

  beforeEach(async () => {
    scanner = new ProjectScanner();
    // Create a temporary directory for testing
    tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'project-scanner-test-'));
  });

  afterEach(async () => {
    // Clean up temporary directory
    await fs.promises.rm(tempDir, { recursive: true, force: true });
  });

  describe('validateProject', () => {
    it('should return invalid for non-existent path', async () => {
      const result = await scanner.validateProject('/non/existent/path');
      expect(result.isValid).toBe(false);
      expect(result.hasAiosCore).toBe(false);
      expect(result.hasAiosConfig).toBe(false);
    });

    it('should return invalid for a file path', async () => {
      const filePath = path.join(tempDir, 'test.txt');
      await fs.promises.writeFile(filePath, 'test');

      const result = await scanner.validateProject(filePath);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Path is not a directory');
    });

    it('should return invalid for directory without AIOS markers', async () => {
      const projectDir = path.join(tempDir, 'empty-project');
      await fs.promises.mkdir(projectDir);

      const result = await scanner.validateProject(projectDir);
      expect(result.isValid).toBe(false);
      expect(result.hasAiosCore).toBe(false);
      expect(result.hasAiosConfig).toBe(false);
    });

    it('should return valid for directory with .aios-core folder', async () => {
      const projectDir = path.join(tempDir, 'aios-core-project');
      await fs.promises.mkdir(projectDir);
      await fs.promises.mkdir(path.join(projectDir, '.aios-core'));

      const result = await scanner.validateProject(projectDir);
      expect(result.isValid).toBe(true);
      expect(result.hasAiosCore).toBe(true);
      expect(result.hasAiosConfig).toBe(false);
    });

    it('should return valid for directory with aios.config.js', async () => {
      const projectDir = path.join(tempDir, 'config-project');
      await fs.promises.mkdir(projectDir);
      await fs.promises.writeFile(path.join(projectDir, 'aios.config.js'), '');

      const result = await scanner.validateProject(projectDir);
      expect(result.isValid).toBe(true);
      expect(result.hasAiosCore).toBe(false);
      expect(result.hasAiosConfig).toBe(true);
    });

    it('should return valid for directory with both markers', async () => {
      const projectDir = path.join(tempDir, 'full-project');
      await fs.promises.mkdir(projectDir);
      await fs.promises.mkdir(path.join(projectDir, '.aios-core'));
      await fs.promises.writeFile(path.join(projectDir, 'aios.config.js'), '');

      const result = await scanner.validateProject(projectDir);
      expect(result.isValid).toBe(true);
      expect(result.hasAiosCore).toBe(true);
      expect(result.hasAiosConfig).toBe(true);
    });

    it('should detect aios.config.ts as valid config', async () => {
      const projectDir = path.join(tempDir, 'ts-config-project');
      await fs.promises.mkdir(projectDir);
      await fs.promises.writeFile(path.join(projectDir, 'aios.config.ts'), '');

      const result = await scanner.validateProject(projectDir);
      expect(result.isValid).toBe(true);
      expect(result.hasAiosConfig).toBe(true);
    });

    it('should extract version from .aios-core/version file', async () => {
      const projectDir = path.join(tempDir, 'versioned-project');
      await fs.promises.mkdir(projectDir);
      const aiosCoreDir = path.join(projectDir, '.aios-core');
      await fs.promises.mkdir(aiosCoreDir);
      await fs.promises.writeFile(path.join(aiosCoreDir, 'version'), '2.0.0\n');

      const result = await scanner.validateProject(projectDir);
      expect(result.aiosVersion).toBe('2.0.0');
    });

    it('should extract version from aios.config.js', async () => {
      const projectDir = path.join(tempDir, 'config-version-project');
      await fs.promises.mkdir(projectDir);
      const configContent = `
        module.exports = {
          version: "1.5.0",
          name: "test-project"
        };
      `;
      await fs.promises.writeFile(path.join(projectDir, 'aios.config.js'), configContent);

      const result = await scanner.validateProject(projectDir);
      expect(result.aiosVersion).toBe('1.5.0');
    });

    it('should extract version from package.json', async () => {
      const projectDir = path.join(tempDir, 'package-version-project');
      await fs.promises.mkdir(projectDir);
      await fs.promises.writeFile(path.join(projectDir, 'aios.config.js'), '');

      const packageJson = {
        name: 'test-project',
        version: '1.0.0',
        dependencies: {
          '@synkra/aios-core': '^2.1.0',
        },
      };
      await fs.promises.writeFile(
        path.join(projectDir, 'package.json'),
        JSON.stringify(packageJson, null, 2)
      );

      const result = await scanner.validateProject(projectDir);
      expect(result.aiosVersion).toBe('2.1.0');
    });
  });

  describe('scanDirectory', () => {
    it('should find project in direct directory', async () => {
      const projectDir = path.join(tempDir, 'my-project');
      await fs.promises.mkdir(projectDir);
      await fs.promises.mkdir(path.join(projectDir, '.aios-core'));

      const projects = await scanner.scanDirectory(tempDir, false);
      expect(projects).toHaveLength(1);
      expect(projects[0].name).toBe('my-project');
      expect(projects[0].path).toBe(projectDir);
      expect(projects[0].hasAiosCore).toBe(true);
    });

    it('should find projects in subdirectories when recursive', async () => {
      // Create nested structure
      const project1 = path.join(tempDir, 'project1');
      const project2 = path.join(tempDir, 'workspace', 'project2');

      await fs.promises.mkdir(project1);
      await fs.promises.mkdir(path.join(project1, '.aios-core'));

      await fs.promises.mkdir(path.join(tempDir, 'workspace'));
      await fs.promises.mkdir(project2);
      await fs.promises.writeFile(path.join(project2, 'aios.config.js'), '');

      const projects = await scanner.scanDirectory(tempDir, true);
      expect(projects).toHaveLength(2);

      const names = projects.map((p) => p.name).sort();
      expect(names).toEqual(['project1', 'project2']);
    });

    it('should not scan subdirectories when recursive is false', async () => {
      const project1 = path.join(tempDir, 'workspace', 'project1');
      await fs.promises.mkdir(path.join(tempDir, 'workspace'));
      await fs.promises.mkdir(project1);
      await fs.promises.mkdir(path.join(project1, '.aios-core'));

      const projects = await scanner.scanDirectory(tempDir, false);
      expect(projects).toHaveLength(0);
    });

    it('should respect max depth', async () => {
      // Create deeply nested project
      const level1 = path.join(tempDir, 'level1');
      const level2 = path.join(level1, 'level2');
      const level3 = path.join(level2, 'level3');
      const level4 = path.join(level3, 'level4');

      await fs.promises.mkdir(level1);
      await fs.promises.mkdir(level2);
      await fs.promises.mkdir(level3);
      await fs.promises.mkdir(level4);
      await fs.promises.mkdir(path.join(level4, '.aios-core'));

      // Default max depth is 3, so level4 should not be found
      const projects = await scanner.scanDirectory(tempDir, true, 3);
      expect(projects).toHaveLength(0);

      // With max depth 4, it should be found
      const projectsDeep = await scanner.scanDirectory(tempDir, true, 4);
      expect(projectsDeep).toHaveLength(1);
    });

    it('should not scan excluded directories', async () => {
      // Create projects in excluded directories
      const nodeModules = path.join(tempDir, 'node_modules', 'some-package');
      await fs.promises.mkdir(path.join(tempDir, 'node_modules'));
      await fs.promises.mkdir(nodeModules);
      await fs.promises.mkdir(path.join(nodeModules, '.aios-core'));

      const dist = path.join(tempDir, 'dist', 'project');
      await fs.promises.mkdir(path.join(tempDir, 'dist'));
      await fs.promises.mkdir(dist);
      await fs.promises.writeFile(path.join(dist, 'aios.config.js'), '');

      const projects = await scanner.scanDirectory(tempDir, true);
      expect(projects).toHaveLength(0);
    });

    it('should not scan subdirectories of found projects', async () => {
      // Create project with nested structure
      const project = path.join(tempDir, 'my-project');
      const subProject = path.join(project, 'sub-project');

      await fs.promises.mkdir(project);
      await fs.promises.mkdir(path.join(project, '.aios-core'));

      await fs.promises.mkdir(subProject);
      await fs.promises.mkdir(path.join(subProject, '.aios-core'));

      const projects = await scanner.scanDirectory(tempDir, true);
      // Should only find the parent project, not the nested one
      expect(projects).toHaveLength(1);
      expect(projects[0].name).toBe('my-project');
    });

    it('should handle empty directories gracefully', async () => {
      const projects = await scanner.scanDirectory(tempDir, true);
      expect(projects).toHaveLength(0);
    });

    it('should handle inaccessible directories gracefully', async () => {
      const restrictedDir = path.join(tempDir, 'restricted');
      await fs.promises.mkdir(restrictedDir);

      // Create a project in an accessible directory
      const accessibleProject = path.join(tempDir, 'accessible');
      await fs.promises.mkdir(accessibleProject);
      await fs.promises.mkdir(path.join(accessibleProject, '.aios-core'));

      const projects = await scanner.scanDirectory(tempDir, true);
      // Should find the accessible project and skip the restricted one
      expect(projects).toHaveLength(1);
      expect(projects[0].name).toBe('accessible');
    });

    it('should not include hidden directories', async () => {
      const hiddenProject = path.join(tempDir, '.hidden-project');
      await fs.promises.mkdir(hiddenProject);
      await fs.promises.mkdir(path.join(hiddenProject, '.aios-core'));

      const projects = await scanner.scanDirectory(tempDir, true);
      expect(projects).toHaveLength(0);
    });
  });
});
