const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const extraBlocks = [/\/node_modules_old\/.*/, /\/healthcare_old\/.*/, /\/server\/.*/];
const existingBlockList = config.resolver.blockList;
config.resolver.blockList = existingBlockList
  ? Array.isArray(existingBlockList)
    ? [...existingBlockList, ...extraBlocks]
    : [existingBlockList, ...extraBlocks]
  : extraBlocks;

module.exports = config;
