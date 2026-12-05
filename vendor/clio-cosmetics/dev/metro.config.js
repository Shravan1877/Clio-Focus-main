// Metro setup for the preview app.
// "clio-cosmetics" points straight at the kit one folder up (../src), like an
// installed package. Everything, including the kit's own imports, resolves from
// dev/node_modules, so there is only one copy of React and every native module.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const appRoot = __dirname;
const kitRoot = path.resolve(appRoot, '..');

const config = getDefaultConfig(appRoot);

config.watchFolders = [kitRoot];
config.resolver.extraNodeModules = { 'clio-cosmetics': kitRoot };
config.resolver.nodeModulesPaths = [path.join(appRoot, 'node_modules')];

// Hide the kit's own node_modules (used only for type checks at the repo root),
// so the kit's imports fall through to dev/node_modules.
const escape = (p) => p.replace(/[/\\]/g, '[/\\\\]').replace(/[.*+?^${}()|]/g, '\\$&');
const kitNodeModules = new RegExp('^' + escape(path.join(kitRoot, 'node_modules')) + '[/\\\\].*');
config.resolver.blockList = [].concat(config.resolver.blockList || [], kitNodeModules);

module.exports = config;
