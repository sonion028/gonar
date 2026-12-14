export default {
  // 仅检查受影响的子包：脚本自行解析追加的暂存文件，无子包文件时自动跳过
  '{packages,apps}/**/*.{ts,tsx,vue}': 'node scripts/staged-packages/index.ts',
  '{packages,apps}/**/*.{js,jsx,ts,tsx,vue}': 'oxlint --fix',
  '{packages,apps}/**/*.{js,jsx,ts,tsx,vue,css,scss,less,md,mdx,html,json,yml,yaml}':
    ['oxfmt', 'cspell lint --no-must-find-files'],
};
