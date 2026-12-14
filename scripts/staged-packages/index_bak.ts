import { spawnSync } from 'node:child_process';
import { getSubPackagePaths } from './utils.ts';

// lint-staged 会把匹配 glob 的暂存文件路径追加到本脚本参数后面，直接从这里拿
const files: string[] = process.argv.slice(2);
const subPackages: Set<string> = getSubPackagePaths(files);

// 没有子包文件（如只改了根目录文件）时直接跳过，不跑 turbo
if (!subPackages.size) process.exit(0);

// 从根目录跑 turbo，typecheck 有 dependsOn: ^build 会先构建依赖子包
const filters: string[] = [...subPackages].map((p) => `--filter=./${p}`);
// win32 下 spawn 需要 shell:true 才能找到 pnpm.cmd
const res = spawnSync(
  'pnpm',
  ['exec', 'turbo', 'run', 'typecheck', ...filters],
  {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  }
);
process.exit(res.status ?? 1);
