import fs from 'node:fs';
import path from 'node:path';

function getDate() {
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, '0');
  const d = String(today.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('Usage: npm run new-thought -- <filename>');
  process.exit(1);
}

let fileName = args[0];
if (!/\.(md|mdx)$/i.test(fileName)) {
  fileName += '.md';
}

const targetDir = path.resolve('src/content/thoughts');
fs.mkdirSync(targetDir, { recursive: true });
const fullPath = path.join(targetDir, fileName);

if (fs.existsSync(fullPath)) {
  console.error(`Error: ${fullPath} already exists`);
  process.exit(1);
}

const title = args[0].replace(/\.(md|mdx)$/i, '');
const content = `---
title: "${title}"
published: ${getDate()}
series: "偶得"
tags: ["随想"]
pinned: false
draft: false
---

`;

fs.writeFileSync(fullPath, content, 'utf8');
console.log(`Thought created: ${fullPath}`);
