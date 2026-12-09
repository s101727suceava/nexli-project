import { spawn } from 'node:child_process';

const children = [
  spawn(process.execPath, ['server/index.mjs'], { stdio: 'inherit', env: process.env }),
  spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '0.0.0.0', '--port', '5173'], { stdio: 'inherit', env: process.env }),
];
let shuttingDown = false;
function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) if (child.exitCode === null) child.kill('SIGTERM');
  setTimeout(() => process.exit(code), 250).unref();
}
for (const child of children) child.on('exit', (code) => { if (!shuttingDown && code && code !== 0) shutdown(code); });
process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
