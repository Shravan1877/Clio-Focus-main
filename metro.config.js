const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('lottie');

// The cosmetics kit reads only its own bundled catalog (all 46 items, chat ones too). Cliocus ships its own 24-item
// catalog (7 base + 17 Cliocus prizes, CLAUDE 21.3), so the kit's `assets/catalog.json` is swapped for it at build time.
const CLIOCUS_CATALOG = path.join(__dirname, 'docs', 'cosmetics', 'catalog.cliocus.json');
const KIT = `${path.sep}node_modules${path.sep}clio-cosmetics${path.sep}`;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName.endsWith('assets/catalog.json') && context.originModulePath.includes(KIT)) {
    return { type: 'sourceFile', filePath: CLIOCUS_CATALOG };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
