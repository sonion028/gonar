import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { clog } from './log/index.ts';

// 与 package.json 中 devEngines.packageManager 保持一致
const DEFAULT_RANGE = '>=11.8.0';

/** 读取package.json文件 */
export const readPackageJson = (projectPath: string) => {
  const packageJsonPath = path.join(projectPath, 'package.json');
  return JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
};

/**
 * @author sonion
 * @description 获取当前 pnpm 版本号，未安装时返回 null
 * @returns {string|null} 如 "11.8.0"
 */
const getPnpmVersion = () => {
  try {
    return execSync('pnpm --version', {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'ignore'],
    })
      .trim()
      .replace(/^v/, '');
  } catch {
    return null;
  }
};

/**
 * @author sonion
 * @description 比较两个 x.y.z 版本号，返回 -1 / 0 / 1
 * @param {string} a 版本号，如 11.8.0
 * @param {string} b 版本号，如 10.2.1
 * @returns {number} a<b 为 -1，相等为 0，a>b 为 1
 */
const compareSemver = (a: string, b: string) => {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return (pa?.[i] ?? 0) > (pb?.[i] ?? 0) ? 1 : -1;
  }
  return 0;
};

/**
 * @author sonion
 * @description 主逻辑：校验当前 pnpm 版本是否满足要求（支持 >=/^/~ x.y.z 格式，^/~ 按下限处理），不满足则退出码 1
 * @param {string} range 版本范围，默认 ">=11.8.0"
 * @returns {boolean} 是否通过
 */
const checkPnpmVersion = (range: string) => {
  const packageJson = readPackageJson(process.cwd());
  range = packageJson?.devEngines?.packageManager?.version ?? DEFAULT_RANGE;

  // ^/~ 语义上是范围区间，这里作为最低版本下限处理，等价于 >=
  const match = range.match(/^(>=|\^|~)\s*(\d+(?:\.\d+){0,2})$/);
  if (!match) {
    clog(
      `[check-pnpm] 不支持的版本范围：${range}（仅支持 >=/^/~ x.y.z）`,
      'error'
    );
    process.exit(1);
  }
  // 补齐为三段版本号，如 "11" -> "11.0.0"
  const normalizedRequired = `${match[2]}.0.0`.split('.').slice(0, 3).join('.');

  const version = getPnpmVersion();
  if (!version) {
    clog(
      '[check-pnpm] 未检测到 pnpm，请先安装：npm i -g pnpm@latest --allow-scripts=pnpm',
      'error'
    );
    process.exit(1);
  }
  if (compareSemver(version, normalizedRequired) < 0) {
    clog(
      `[check-pnpm] pnpm 版本过低：当前 ${version}，要求 ${range}，请升级：npm i -g pnpm@latest --allow-scripts=pnpm`,
      'error'
    );
    process.exit(1);
  }
  clog(`[check-pnpm] pnpm 版本 ${version} 符合要求 ${range}`, 'success');
  return true;
};

checkPnpmVersion(process.argv[2] ?? DEFAULT_RANGE);
