// 生成可交付 zip（实际压缩逻辑见 tools/pack.py，避免依赖系统 zip）
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const py = process.platform === 'win32' ? 'python' : 'python3';
const r = spawnSync(py, [path.join(__dirname, 'pack.py')], {
  cwd: ROOT,
  encoding: 'utf8'
});
if (r.status !== 0) {
  console.error(r.stderr || r.stdout || 'pack failed');
  process.exit(1);
}
process.stdout.write(r.stdout);
