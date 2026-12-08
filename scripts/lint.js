#!/usr/bin/env node
// scripts/lint.js v2.3.2
// 项目规范自检：源代码文件行数上限、禁止 console.log / debugger、禁止 @ts-ignore。
// 用法：node scripts/lint.js

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const MAX_LINES = 200;

const FORBIDDEN = [
  { pattern: /console\.log\s*\(/, message: '禁止 console.log，请使用 src/utils/logger' },
  { pattern: /\bdebugger\s*;?/, message: '禁止遗留 debugger 语句' },
  { pattern: /@ts-ignore\b/, message: '禁止 @ts-ignore，请修正类型' },
];

function collectFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectFiles(full, out);
    else if (entry.name.endsWith('.ts')) out.push(full);
  }
  return out;
}

function rel(file) {
  return path.relative(ROOT, file).split(path.sep).join('/');
}

function main() {
  const issues = [];

  for (const file of collectFiles(SRC_DIR)) {
    const text = fs.readFileSync(file, 'utf8');
    const lines = text.split('\n');
    const lineCount = text.endsWith('\n') ? lines.length - 1 : lines.length;

    if (lineCount > MAX_LINES) {
      issues.push(`${rel(file)}: ${lineCount} 行，超过 ${MAX_LINES} 行上限（请按职责拆分）`);
    }

    lines.forEach((line, index) => {
      for (const rule of FORBIDDEN) {
        if (rule.pattern.test(line)) {
          issues.push(`${rel(file)}:${index + 1} ${rule.message}`);
        }
      }
    });
  }

  if (issues.length > 0) {
    console.error(`✘ 规范自检未通过（${issues.length} 项）：`);
    issues.forEach(issue => console.error(`  - ${issue}`));
    process.exit(1);
  }

  console.log(`✔ 规范自检通过：源文件均不超过 ${MAX_LINES} 行，无 console.log / debugger / @ts-ignore`);
}

main();
