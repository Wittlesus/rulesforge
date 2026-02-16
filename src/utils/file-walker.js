const fg = require('fast-glob');
const path = require('path');
const fs = require('fs/promises');

/**
 * Walk files in a project directory with smart filtering
 * @param {string} projectPath - Absolute path to project root
 * @param {Object} options - Options for file walking
 * @param {string[]} options.extensions - Filter by file extensions (e.g., ['.js', '.ts'])
 * @param {number} options.maxFiles - Maximum number of files to return
 * @returns {Promise<string[]>} Array of absolute file paths
 */
async function walkFiles(projectPath, options = {}) {
  const { extensions = null, maxFiles = Infinity } = options;

  // Default ignore patterns
  const ignorePatterns = [
    '**/node_modules/**',
    '**/.git/**',
    '**/dist/**',
    '**/build/**',
    '**/coverage/**',
    '**/.next/**',
    '**/out/**',
    '**/__pycache__/**',
    '**/.venv/**',
    '**/venv/**',
    '**/vendor/**',
    '**/.vercel/**',
    '**/.turbo/**',
    '**/target/**', // Rust
    '**/bin/**',
    '**/obj/**', // C#
    '**/.cache/**',
    '**/tmp/**',
    '**/temp/**',
    '**/*.min.js',
    '**/*.bundle.js',
    '**/.DS_Store',
  ];

  // Build glob pattern
  let pattern;
  if (extensions && extensions.length > 0) {
    if (extensions.length === 1) {
      pattern = `**/*${extensions[0]}`;
    } else {
      const exts = extensions.map(ext => ext.replace(/^\./, '')).join(',');
      pattern = `**/*.{${exts}}`;
    }
  } else {
    pattern = '**/*';
  }

  try {
    // Check if .gitignore exists and parse it
    const gitignorePath = path.join(projectPath, '.gitignore');
    let gitignorePatterns = [];

    try {
      const gitignoreContent = await fs.readFile(gitignorePath, 'utf-8');
      gitignorePatterns = gitignoreContent
        .split('\n')
        .map(line => line.trim())
        .filter(line => line && !line.startsWith('#'))
        .map(line => {
          // Convert .gitignore patterns to glob patterns
          if (line.endsWith('/')) {
            return `**/${line}**`;
          }
          if (line.startsWith('/')) {
            return line.slice(1);
          }
          return `**/${line}`;
        });
    } catch (err) {
      // .gitignore doesn't exist, that's fine
    }

    const allIgnores = [...ignorePatterns, ...gitignorePatterns];

    const files = await fg(pattern, {
      cwd: projectPath,
      absolute: true,
      ignore: allIgnores,
      onlyFiles: true,
      dot: false, // Don't include hidden files
    });

    // Limit number of files if specified
    if (maxFiles < Infinity) {
      return files.slice(0, maxFiles);
    }

    return files;
  } catch (error) {
    // If something goes wrong, return empty array rather than crash
    console.error(`Error walking files in ${projectPath}:`, error.message);
    return [];
  }
}

/**
 * Check if a path exists
 * @param {string} filePath - Path to check
 * @returns {Promise<boolean>}
 */
async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if a path is a directory
 * @param {string} dirPath - Path to check
 * @returns {Promise<boolean>}
 */
async function isDirectory(dirPath) {
  try {
    const stats = await fs.stat(dirPath);
    return stats.isDirectory();
  } catch {
    return false;
  }
}

module.exports = {
  walkFiles,
  fileExists,
  isDirectory,
};
