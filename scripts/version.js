#!/usr/bin/env node
// scripts/version.js
// 版本号唯一来源（仓库根目录 VERSION）的同步、校验与升级工具。
// 用法：node scripts/version.js <sync|check|bump patch|bump minor|bump major>

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const VERSION_FILE = path.join(ROOT, 'VERSION');
const PACKAGE_FILE = path.join(ROOT, 'package.json');
const LOCK_FILE = path.join(ROOT, 'package-lock.json');
const README_FILE = path.join(ROOT, 'README.md');
const OPENSPEC_FILE = path.join(ROOT, 'openspec', 'project.md');
const CHANGELOG_FILE = path.join(ROOT, 'CHANGELOG.md');
const ARTIFACT_FILE = path.join(ROOT, 'build', 'douyin_ui_customizer.user.js');
const SRC_DIR = path.join(ROOT, 'src');

const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/;
const HEADER = /^\/\/ (.+?) v(0|[1-9]\d*\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/;

/** 读取唯一来源并校验格式 */
function readVersion() {
  const raw = fs.readFileSync(VERSION_FILE, 'utf8');
  const value = raw.trim();
  if (!SEMVER.test(value)) {
    throw new Error(`VERSION 必须是合法的 MAJOR.MINOR.PATCH：${JSON.stringify(raw)}`);
  }
  return value;
}

function readText(file, fallback = '') {
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : fallback;
}

function writeIfChanged(file, content) {
  if (readText(file) === content) return false;
  fs.writeFileSync(file, content, 'utf8');
  return true;
}

function rel(file) {
  return path.relative(ROOT, file).split(path.sep).join('/');
}

/** 递归收集 src 下的 TypeScript 文件 */
function sourceFiles(dir = SRC_DIR, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) sourceFiles(full, out);
    else if (entry.name.endsWith('.ts')) out.push(full);
  }
  return out;
}

function syncPackageJson(version) {
  const pkg = JSON.parse(readText(PACKAGE_FILE));
  if (pkg.version === version) return false;
  pkg.version = version;
  return writeIfChanged(PACKAGE_FILE, `${JSON.stringify(pkg, null, 2)}\n`);
}

function syncPackageLock(version) {
  const lock = JSON.parse(readText(LOCK_FILE));
  const rootPackage = lock.packages && lock.packages[''];
  if (lock.version === version && (!rootPackage || rootPackage.version === version)) return false;
  lock.version = version;
  if (rootPackage) rootPackage.version = version;
  return writeIfChanged(LOCK_FILE, `${JSON.stringify(lock, null, 2)}\n`);
}

function runtimeConstant(version) {
  return (
    `// src/version.ts v${version}\n` +
    '// 版本号唯一来源为仓库根目录 VERSION；本文件由 scripts/version.js 自动生成，请勿手动修改。\n' +
    '\n' +
    `export const version = '${version}';\n`
  );
}

function syncRuntimeConstant(version) {
  return writeIfChanged(path.join(SRC_DIR, 'version.ts'), runtimeConstant(version));
}

function syncReadme(version) {
  const text = readText(README_FILE);
  const next = text.replace(/version-[0-9A-Za-z.+-]*-blue/g, `version-${version}-blue`);
  return writeIfChanged(README_FILE, next);
}

function syncOpenspec(version) {
  const text = readText(OPENSPEC_FILE);
  const next = text.replace(/^- \*\*项目版本\*\*: .+$/m, `- **项目版本**: ${version}`);
  return writeIfChanged(OPENSPEC_FILE, next);
}

function syncSourceHeaders(version) {
  let changed = 0;
  for (const file of sourceFiles()) {
    const text = readText(file);
    const firstLineEnd = text.indexOf('\n');
    if (firstLineEnd < 0) continue;
    const firstLine = text.slice(0, firstLineEnd);
    const match = HEADER.exec(firstLine);
    if (!match || match[2] === version) continue;
    const next = `// ${match[1]} v${version}${text.slice(firstLineEnd)}`;
    if (writeIfChanged(file, next)) changed += 1;
  }
  return changed;
}

/** 同步全部派生的版本载体，返回变更文件数 */
function syncVersion() {
  const version = readVersion();
  const changes = [
    syncPackageJson(version),
    syncPackageLock(version),
    syncRuntimeConstant(version),
    syncReadme(version),
    syncOpenspec(version),
  ].filter(Boolean).length + syncSourceHeaders(version);
  return { version, changes };
}

/** 校验所有版本载体是否与 VERSION 一致；返回问题列表 */
function checkVersion(options = {}) {
  const version = readVersion();
  const issues = [];

  const expect = (name, actual) => {
    if (actual !== version) issues.push(`${name}: 期望 ${version}，实际 ${actual === null ? '缺失' : actual}`);
  };

  const pkg = JSON.parse(readText(PACKAGE_FILE));
  expect('package.json', pkg.version);

  const lock = JSON.parse(readText(LOCK_FILE));
  expect('package-lock.json (root)', lock.version);
  if (lock.packages && lock.packages['']) expect('package-lock.json (packages[""])', lock.packages[''].version);

  const constant = /export const version = '([^']+)'/.exec(readText(path.join(SRC_DIR, 'version.ts')));
  expect('src/version.ts', constant ? constant[1] : null);

  const badge = /version-([0-9A-Za-z.+-]*)-blue/.exec(readText(README_FILE));
  expect('README.md 版本徽章', badge ? badge[1] : null);

  const projectVersion = /^- \*\*项目版本\*\*: (.+)$/m.exec(readText(OPENSPEC_FILE));
  expect('openspec/project.md', projectVersion ? projectVersion[1].trim() : null);

  for (const file of sourceFiles()) {
    const firstLine = readText(file).split('\n')[0];
    const match = HEADER.exec(firstLine);
    if (match) expect(`${rel(file)} 文件头`, match[2]);
  }

  const changelog = readText(CHANGELOG_FILE);
  const heading = /^## ([0-9A-Za-z.+-]+)/m.exec(changelog);
  expect('CHANGELOG.md 首个版本条目', heading ? heading[1] : null);
  if (/待补充/.test(changelog)) issues.push('CHANGELOG.md: 存在未补全的“待补充”条目');

  if (!options.skipArtifact) {
    const artifact = readText(ARTIFACT_FILE);
    if (artifact) {
      const meta = /^\/\/ @version\s+(.+)$/m.exec(artifact);
      expect('build/douyin_ui_customizer.user.js', meta ? meta[1].trim() : null);
    }
  }

  return { version, issues };
}

function compareVersions(a, b) {
  const pa = a.split('-')[0].split('.').map(Number);
  const pb = b.split('-')[0].split('.').map(Number);
  for (let i = 0; i < 3; i += 1) {
    if (pa[i] !== pb[i]) return pa[i] - pb[i];
  }
  return 0;
}

function bumpVersion(current, type) {
  const parts = current.split('-')[0].split('.').map(Number);
  // 预发布版本执行 patch 视为“转正”：去掉后缀，回到同一基础版本
  if (current.includes('-') && type === 'patch') return current.split('-')[0];
  if (type === 'major') return `${parts[0] + 1}.0.0`;
  if (type === 'minor') return `${parts[0]}.${parts[1] + 1}.0`;
  return `${parts[0]}.${parts[1]}.${parts[2] + 1}`;
}

/** 升级版本：写入来源、同步派生文件、补 CHANGELOG 占位条目 */
function bump(type) {
  if (!['patch', 'minor', 'major'].includes(type)) {
    throw new Error(`未知升级类型：${type}（仅支持 patch / minor / major）`);
  }
  const current = readVersion();
  const next = bumpVersion(current, type);
  const cmp = compareVersions(next, current);
  const promote = current.includes('-') && next === current.split('-')[0];
  if (cmp < 0 || (cmp === 0 && !promote)) throw new Error(`拒绝降级：${current} -> ${next}`);

  writeIfChanged(VERSION_FILE, `${next}\n`);
  const synced = syncVersion();

  let changelogAdded = false;
  const text = readText(CHANGELOG_FILE);
  if (!new RegExp(`^## ${next.replace(/\./g, '\\.')}\\b`, 'm').test(text)) {
    const date = new Date().toISOString().slice(0, 10);
    const lines = text.split('\n');
    const headingIndex = lines.findIndex(line => line.startsWith('# '));
    const block = ['', `## ${next} (${date})`, '', '- **变更（chore）**: 待补充（发布前必须补全）', ''];
    lines.splice(headingIndex < 0 ? 0 : headingIndex + 1, 0, ...block);
    writeIfChanged(CHANGELOG_FILE, `${lines.join('\n').replace(/\n{3,}/g, '\n\n')}`);
    changelogAdded = true;
  }

  return { current, next, changes: synced.changes, changelogAdded };
}

function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'check';
  try {
    if (command === 'sync') {
      const result = syncVersion();
      console.log(`✔ 已同步 v${result.version}，更新 ${result.changes} 个文件`);
    } else if (command === 'bump') {
      const result = bump(args[1] || 'patch');
      console.log(`✔ 版本 ${result.current} -> ${result.next}，同步 ${result.changes} 个文件`);
      console.log(result.changelogAdded ? '已插入 CHANGELOG 占位条目，发布前请补全' : 'CHANGELOG 已存在对应条目');
    } else if (command === 'check') {
      const result = checkVersion();
      if (result.issues.length > 0) {
        console.error(`✘ 版本一致性校验失败（来源 v${result.version}）：`);
        result.issues.forEach(issue => console.error(`  - ${issue}`));
        process.exit(1);
      }
      console.log(`✔ 版本一致性校验通过：v${result.version}`);
    } else {
      console.error(`未知命令：${command}（可用：sync / check / bump patch|minor|major）`);
      process.exit(1);
    }
  } catch (error) {
    console.error(`✘ ${error.message}`);
    process.exit(1);
  }
}

module.exports = { readVersion, syncVersion, checkVersion, bumpVersion };

if (require.main === module) main();
