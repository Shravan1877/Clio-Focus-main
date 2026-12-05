// Same rule as metro.config.js: packages imported by the kit's files (../src) resolve
// from the preview app, so there's one copy of React and every native library.
const path = require('path');
const presetResolver = require('@react-native/jest-preset/jest/resolver.js');

const appRoot = path.resolve(__dirname, '..');
const kitSrc = path.resolve(appRoot, '..', 'src');

module.exports = (request, options) => {
  const isPackage = !request.startsWith('.') && !path.isAbsolute(request);
  if (isPackage && path.resolve(options.basedir).startsWith(kitSrc)) {
    return presetResolver(request, { ...options, basedir: appRoot });
  }
  return presetResolver(request, options);
};
