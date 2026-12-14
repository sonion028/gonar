import { relative } from 'node:path';

// 转相对路径（统一 / 分隔，兼容 win）
export const toRelativePath = (file: string) =>
  relative(process.cwd(), file).replaceAll('\\', '/');

// 从文件路径列表提取涉及的子包路径（packages/xxx、apps/xxx）
export const getSubPackagePaths = (files: string[]): Set<string> => {
  const subPackagePaths = new Set<string>();
  for (const cur of files.map(toRelativePath)) {
    const match = cur.match(/^(packages|apps)\/([^/]+)\//);
    if (match) subPackagePaths.add(`${match[1]}/${match[2]}`);
  }
  return subPackagePaths;
};
