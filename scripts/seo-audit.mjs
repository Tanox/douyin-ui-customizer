#!/usr/bin/env node
/**
 * GitHub 仓库 SEO / GEO 自检脚本（v2.3.2）
 * 用法：node scripts/seo-audit.mjs
 * 可选：GITHUB_REPO=douyin-ui-customizer GITHUB_OWNER=sutchan
 * 无依赖，使用 GitHub 公共 API 与页面 HTML；未认证时受 60 次/小时限流。
 */

import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const OWNER = process.env.GITHUB_OWNER || 'sutchan';
const REPO = process.env.GITHUB_REPO || 'douyin-ui-customizer';
const GH_TOKEN = process.env.GITHUB_TOKEN || '';
const API = `https://api.github.com/repos/${OWNER}/${REPO}`;
const PAGE = `https://github.com/${OWNER}/${REPO}`;
const EXPECTED_TOPICS = [
  'douyin', 'douyin-web', 'tampermonkey', 'userscript', 'greasemonkey',
  'browser-extension', 'ui-customizer', 'web-customizer', 'element-picker',
  'content-filtering', 'live-streaming', 'video', 'css', 'typescript',
  'javascript', 'spa', 'vite', 'esbuild', 'privacy', 'open-source',
];
const REQUIRED_FILES = [
  'README.md', 'LICENSE', 'CONTRIBUTING.md', 'CODE_OF_CONDUCT.md',
  'SECURITY.md', 'CITATION.cff', 'llms.txt', 'docs/seo-geo.md',
  'docs/assets/social-preview.jpg', 'build/douyin_ui_customizer.user.js',
];
const REQUIRED_SECTIONS = [
  ['H1 项目名', /^# 抖音 Web UI 定制器/m],
  ['项目简介', /^## 项目简介/m],
  ['核心功能', /^## 核心功能/m],
  ['适用页面', /^## 适用页面/m],
  ['安装', /^## 安装/m],
  ['使用教程', /^## 使用教程/m],
  ['示例场景', /^## 示例场景/m],
  ['常见问题 FAQ', /^## 常见问题 FAQ/m],
  ['权限与隐私', /^## 权限与隐私/m],
  ['开发与构建', /^## 开发与构建/m],
  ['贡献', /^## 贡献/m],
  ['许可证', /^## 许可证/m],
  ['引用与链接', /^## 引用与链接/m],
  ['项目速览', /^### 项目速览/m],
];
const FORBIDDEN = [
  ['旧 owner 链接', /SutChan\/douyin_tool/i],
  ['错误安装路径', /raw\.githubusercontent\.com\/[^\s)]+\/dist\/douyin_ui_customizer\.user\.js/i],
  ['错误许可证声明', /MIT License/i],
];

const results = [];
function add(level, name, detail = '') {
  results.push({ level, name, detail });
}
const pass = (name, detail) => add('PASS', name, detail);
const fail = (name, detail) => add('FAIL', name, detail);
const warn = (name, detail) => add('WARN', name, detail);

async function getJson(url, accept = 'application/vnd.github+json') {
  const headers = { 'User-Agent': 'douyin-ui-customizer-seo-audit', Accept: accept };
  if (GH_TOKEN) headers.Authorization = `Bearer ${GH_TOKEN}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

async function checkFiles() {
  for (const file of REQUIRED_FILES) {
    const ok = existsSync(file);
    ok ? pass(`文件存在：${file}`) : fail(`缺少文件：${file}`);
  }
}

async function checkReadme() {
  const text = await readFile('README.md', 'utf8');
  for (const [name, re] of REQUIRED_SECTIONS) {
    re.test(text) ? pass(`README 章节：${name}`) : fail(`README 缺少章节：${name}`);
  }
  const faqCount = (text.match(/^### .*？/gm) || []).length;
  faqCount >= 6 ? pass('FAQ 数量 >= 6', `${faqCount} 组`) : fail('FAQ 数量不足', `${faqCount} 组`);

  const install = `https://raw.githubusercontent.com/${OWNER}/${REPO}/main/build/douyin_ui_customizer.user.js`;
  text.includes(install) ? pass('README 安装链接正确') : fail('README 安装链接不是期望地址', install);
  text.includes(`https://github.com/${OWNER}/${REPO}`)
    ? pass('README 仓库链接正确')
    : fail('README 未使用规范仓库地址');

  for (const [name, re] of FORBIDDEN) {
    re.test(text) ? fail(`README 残留：${name}`) : pass(`README 无残留：${name}`);
  }
  (text.includes('AGPL-3.0') || text.includes('AGPL'))
    ? pass('README 许可证为 AGPL')
    : fail('README 许可证声明缺失');
}

async function checkStructured() {
  const citation = await readFile('CITATION.cff', 'utf8');
  const version = (await readFile('VERSION', 'utf8')).trim();
  citation.includes(`version: "${version}"`) ? pass(`CITATION 版本 ${version}`) : warn('CITATION 版本未同步');
  citation.includes(`https://github.com/${OWNER}/${REPO}`)
    ? pass('CITATION 仓库地址正确')
    : fail('CITATION 仓库地址错误');
  const llms = await readFile('llms.txt', 'utf8');
  llms.includes(`https://github.com/${OWNER}/${REPO}`)
    ? pass('llms.txt 仓库地址正确')
    : fail('llms.txt 仓库地址错误');
}

async function checkGithub() {
  let repo;
  try {
    repo = await getJson(API);
  } catch (error) {
    fail('GitHub API 仓库读取失败', error.message);
    return;
  }
  repo.name === REPO ? pass('仓库名正确', repo.name) : fail('仓库名不符', repo.name);
  repo.description && repo.description.length >= 60
    ? pass('Description 长度 >= 60', `${repo.description.length} 字符`)
    : fail('Description 过短或为空');
  const descTokens = ['抖音', '全站', '拾取', '隐藏', '直播', 'Tampermonkey'];
  const missingDesc = descTokens.filter((token) => !(repo.description || '').includes(token));
  missingDesc.length === 0
    ? pass('Description 覆盖核心关键词')
    : warn('Description 缺少关键词', missingDesc.join(', '));

  const topics = repo.topics || [];
  const missingTopics = EXPECTED_TOPICS.filter((topic) => !topics.includes(topic));
  missingTopics.length === 0
    ? pass('Topics 完整', `${topics.length} 个`)
    : fail('Topics 缺少', missingTopics.join(', '));

  repo.has_wiki ? pass('Wiki 已启用') : fail('Wiki 未启用');
  repo.homepage && repo.homepage.includes('douyin_ui_customizer.user.js')
    ? pass('Homepage 指向安装产物', repo.homepage)
    : fail('Homepage 未指向安装产物');
  (repo.license?.spdx_id === 'AGPL-3.0')
    ? pass('GitHub 许可证识别为 AGPL-3.0')
    : warn('GitHub 许可证识别', repo.license?.spdx_id || '未知');

  try {
    const release = await getJson(`${API}/releases/latest`);
    const expectedTag = `v${(await readFile('VERSION', 'utf8')).trim()}`;
    release.tag_name === expectedTag
      ? pass(`最新 Release 为 ${expectedTag}`)
      : warn('最新 Release 版本', release.tag_name);
    (release.body || '').length >= 200
      ? pass('Release 说明足够详细', `${release.body.length} 字符`)
      : fail('Release 说明过短');
  } catch (error) {
    fail('无法读取最新 Release', error.message);
  }

  try {
    const page = await fetch(PAGE, { headers: { 'User-Agent': 'seo-audit' } }).then((r) => r.text());
    const image =
      page.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      page.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)?.[1] ||
      '';
    if (!image) fail('未找到 og:image');
    else if (image.includes('opengraph.githubassets.com')) warn('社交预览可能仍是默认图', image);
    else pass('已设置自定义社交预览', image);
    const title = page.match(/<title>([^<]+)<\/title>/i)?.[1] || '';
    title.includes(`${OWNER}/${REPO}`) ? pass('页面标题包含仓库名', title) : warn('页面标题', title);
  } catch (error) {
    warn('仓库页面 HTML 读取失败', error.message);
  }
}

function report() {
  const width = Math.max(...results.map((r) => r.name.length), 10);
  console.log(`\nSEO/GEO 审计：${OWNER}/${REPO}\n${'='.repeat(60)}`);
  for (const r of results) console.log(`${r.level.padEnd(5)} ${r.name.padEnd(width)} ${r.detail}`);
  const counts = results.reduce((acc, r) => ((acc[r.level] = (acc[r.level] || 0) + 1), acc), {});
  console.log(`${'='.repeat(60)}\nPASS ${counts.PASS || 0} / WARN ${counts.WARN || 0} / FAIL ${counts.FAIL || 0}`);
  if (counts.FAIL) process.exitCode = 1;
}

await checkFiles();
await checkReadme();
await checkStructured();
await checkGithub();
report();
