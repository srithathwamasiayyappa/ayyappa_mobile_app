const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');
const fs = require('fs');

// Find the project and workspace directories
const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');
const isMonorepo = fs.existsSync(path.join(monorepoRoot, 'pnpm-workspace.yaml'));

const config = getDefaultConfig(projectRoot);

// 1. Only watch monorepo root when actually inside the monorepo (never /Users/expo on EAS Build)
if (isMonorepo) {
  config.watchFolders = [monorepoRoot];
}

// 2. Exclude native build outputs, other workspace apps, and cache directories from resolver
config.resolver.blockList = [
  /.*[/\\]android[/\\]app[/\\]build[/\\].*/,
  /.*[/\\]android[/\\]build[/\\].*/,
  /.*[/\\]android[/\\]\.gradle[/\\].*/,
  /.*[/\\]ios[/\\]build[/\\].*/,
  /.*[/\\]\.expo[/\\].*/,
  /.*[/\\]\.git[/\\].*/,
  /.*[/\\]apps[/\\](api|admin-panel|website)[/\\].*/,
];

// 3. Let Metro know where to resolve packages and in what order
config.resolver.nodeModulesPaths = isMonorepo
  ? [
      path.resolve(projectRoot, 'node_modules'),
      path.resolve(monorepoRoot, 'node_modules'),
    ]
  : [path.resolve(projectRoot, 'node_modules')];

// Enable SVG / module extensions
config.resolver.sourceExts.push('mjs', 'cjs');

// Enable audio and media asset extensions
config.resolver.assetExts.push('mp3', 'mpeg', 'wav', 'm4a');

// Prevent OneDrive / Windows EBUSY and UNKNOWN (-4094) file lock crashes
config.maxWorkers = 2;

module.exports = config;
