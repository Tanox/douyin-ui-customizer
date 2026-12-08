const fs = require('fs');
const path = require('path');
const { readVersion, checkVersion } = require('./scripts/version');

let esbuild = null;
try {
  esbuild = require('esbuild');
} catch (e) {
  esbuild = null;
}

const CONFIG = {
  buildDir: 'build',
  srcDir: 'src',
  entryFile: 'src/main.ts',
  artifactName: 'douyin_ui_customizer.user.js'
};

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function userScriptMetadata(version) {
  return `// ==UserScript==
// @name         抖音 Web UI 定制器
// @namespace    https://github.com/sutchan/douyin-ui-customizer
// @version      ${version}
// @description  抖音网页版全站 UI 定制：可视化拾取任意页面元素并显示/隐藏，支持按页面规则、视频/直播净化、弹幕样式与深色主题
// @author       SutChan (https://github.com/sutchan)
// @match        https://www.douyin.com/*
// @match        https://douyin.com/*
// @match        https://live.douyin.com/*
// @match        https://v.douyin.com/*
// @grant        GM_addStyle
// @grant        GM_registerMenuCommand
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @grant        GM_removeValueChangeListener
// @run-at       document-end
// @icon         https://www.douyin.com/favicon.ico
// @updateURL    https://raw.githubusercontent.com/sutchan/douyin-ui-customizer/main/build/douyin_ui_customizer.user.js
// @downloadURL  https://raw.githubusercontent.com/sutchan/douyin-ui-customizer/main/build/douyin_ui_customizer.user.js
// ==/UserScript==

`;
}

async function buildUserScript() {
  try {
    const version = readVersion();

    // 构建前置门禁：版本载体必须一致（产物本身稍后重新生成，暂不参与比对）
    const gate = checkVersion({ skipArtifact: true });
    if (gate.issues.length > 0) {
      console.error(`版本一致性校验失败（来源 v${version}）：`);
      gate.issues.forEach(issue => console.error(`  - ${issue}`));
      console.error('请先执行 node scripts/version.js sync');
      process.exit(1);
    }

    console.log(`Building user script v${version}...`);
    ensureDir(path.resolve(CONFIG.buildDir));
    const outputFile = path.join(CONFIG.buildDir, CONFIG.artifactName);

    if (esbuild) {
      const result = await esbuild.build({
        entryPoints: [CONFIG.entryFile],
        bundle: true,
        platform: 'browser',
        format: 'iife',
        target: ['es2020'],
        write: false,
        sourcemap: false,
        minifyIdentifiers: false,
        minifySyntax: false,
        minifyWhitespace: false,
        banner: { js: userScriptMetadata(version) },
        logLevel: 'warning'
      });
      fs.writeFileSync(outputFile, result.outputFiles[0].text, 'utf-8');
      console.log(`Build completed (esbuild): ${outputFile}`);
      console.log(`Output size: ${(result.outputFiles[0].text.length / 1024).toFixed(2)} KB`);
    } else {
      // esbuild 缺失时回退到 tsc 编译（仅作构建产物验证，不入 header）
      console.log('esbuild 未安装，回退使用 tsc 编译验证...');
      const { execSync } = require('child_process');
      execSync('npx tsc --outDir build/tsc-out --module esnext --target es2020 --moduleResolution node --skipLibCheck', { stdio: 'pipe' });
      const compiled = path.join('build', 'tsc-out', 'main.js');
      if (!fs.existsSync(compiled)) {
        throw new Error('tsc 编译产物缺失: ' + compiled);
      }
      const code = fs.readFileSync(compiled, 'utf-8');
      fs.writeFileSync(outputFile, userScriptMetadata(version) + code, 'utf-8');
      console.log(`Build completed (tsc fallback): ${outputFile}`);
    }
  } catch (error) {
    console.error('Build failed:', error.message);
    if (error.errors) {
      console.error('esbuild errors:', JSON.stringify(error.errors, null, 2));
    }
    process.exit(1);
  }
}

function cleanupOldDist() {
  const distDir = path.resolve('dist');
  if (fs.existsSync(distDir)) {
    try {
      fs.rmSync(distDir, { recursive: true, force: true });
      console.log('Removed old dist directory');
    } catch (error) {
      console.warn('Failed to remove dist directory:', error.message);
    }
  }
}

async function main() {
  if (process.argv.slice(2).length > 0) {
    console.log('提示：构建不再修改版本号，升级请执行 node scripts/version.js bump <patch|minor|major>');
  }
  await buildUserScript();
  cleanupOldDist();
}

main();
