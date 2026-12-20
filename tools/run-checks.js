// 顺序执行 tools/check_*.js，汇总 PASS/FAIL，供本地与 GitHub Actions 共用
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const TOOLS = path.join(ROOT, 'tools');
const files = fs.readdirSync(TOOLS)
  .filter(f => /^check_.*\.js$/.test(f))
  .sort();

let pass = 0;
let fail = 0;
for (const f of files) {
  const r = spawnSync(process.execPath, [path.join(TOOLS, f)], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024
  });
  const out = (r.stdout || '') + (r.stderr || '');
  if (r.status === 0) {
    pass++;
    console.log(`PASS  ${f}`);
  } else {
    fail++;
    console.log(`FAIL  ${f}  (exit=${r.status})`);
    console.log(out.split('\n').filter(l => /FAIL|Error/.test(l)).slice(0, 12).join('\n'));
  }
}

console.log(`\n===== CHECK SUMMARY: ${pass} PASS / ${fail} FAIL / ${files.length} TOTAL =====`);
process.exit(fail ? 1 : 0);
