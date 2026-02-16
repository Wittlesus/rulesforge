const { walkFiles } = require('../utils/file-walker');
const path = require('path');

/**
 * Mapping of file extensions to language names
 */
const EXTENSION_MAP = {
  '.js': 'javascript',
  '.jsx': 'javascript',
  '.mjs': 'javascript',
  '.cjs': 'javascript',
  '.ts': 'typescript',
  '.tsx': 'typescript',
  '.py': 'python',
  '.go': 'go',
  '.rs': 'rust',
  '.java': 'java',
  '.rb': 'ruby',
  '.php': 'php',
  '.swift': 'swift',
  '.kt': 'kotlin',
  '.kts': 'kotlin',
  '.c': 'c',
  '.cpp': 'cpp',
  '.cc': 'cpp',
  '.cxx': 'cpp',
  '.h': 'c',
  '.hpp': 'cpp',
  '.cs': 'csharp',
  '.scala': 'scala',
  '.r': 'r',
  '.jl': 'julia',
  '.sh': 'shell',
  '.bash': 'shell',
  '.zsh': 'shell',
  '.vue': 'vue',
  '.svelte': 'svelte',
};

/**
 * Detect languages used in a project
 * @param {string} projectPath - Absolute path to project root
 * @returns {Promise<Array<{name: string, percentage: number, files: number}>>}
 */
async function detectLanguages(projectPath) {
  try {
    // Get all source files
    const allFiles = await walkFiles(projectPath);

    // Count files by language
    const languageCounts = {};
    let totalSourceFiles = 0;

    for (const filePath of allFiles) {
      const ext = path.extname(filePath).toLowerCase();
      const language = EXTENSION_MAP[ext];

      if (language) {
        totalSourceFiles++;
        languageCounts[language] = (languageCounts[language] || 0) + 1;
      }
    }

    // If no source files found, return empty array
    if (totalSourceFiles === 0) {
      return [];
    }

    // Convert counts to percentages and sort by count
    const languages = Object.entries(languageCounts)
      .map(([name, count]) => ({
        name,
        files: count,
        percentage: Math.round((count / totalSourceFiles) * 1000) / 10, // Round to 1 decimal
      }))
      .sort((a, b) => b.files - a.files);

    return languages;
  } catch (error) {
    console.error('Error detecting languages:', error.message);
    return [];
  }
}

/**
 * Get list of source files for a specific language
 * @param {string} projectPath - Absolute path to project root
 * @param {string} language - Language name (e.g., 'javascript', 'typescript')
 * @returns {Promise<string[]>} Array of file paths
 */
async function getSourceFiles(projectPath, language) {
  const extensionsForLanguage = Object.entries(EXTENSION_MAP)
    .filter(([_, lang]) => lang === language)
    .map(([ext, _]) => ext);

  if (extensionsForLanguage.length === 0) {
    return [];
  }

  return await walkFiles(projectPath, { extensions: extensionsForLanguage });
}

/**
 * Get all source files (any recognized language)
 * @param {string} projectPath - Absolute path to project root
 * @returns {Promise<string[]>} Array of file paths
 */
async function getAllSourceFiles(projectPath) {
  const extensions = Object.keys(EXTENSION_MAP);
  return await walkFiles(projectPath, { extensions });
}

module.exports = {
  detectLanguages,
  getSourceFiles,
  getAllSourceFiles,
  EXTENSION_MAP,
};
