import { spawn } from 'node:child_process';
import process from 'node:process';

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

const services = [
  { name: 'backend', color: '\x1b[36m', args: ['--workspace=backend', 'run', 'dev'] },
  { name: 'frontend', color: '\x1b[35m', args: ['--workspace=frontend', 'run', 'dev'] },
];

const RESET = '\x1b[0m';
const children = [];
let shuttingDown = false;

function pipeLines(stream, label, color, target) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      target.write(`${color}[${label}]${RESET} ${line}\n`);
    }
  });
  stream.on('end', () => {
    if (buffer.trim()) {
      target.write(`${color}[${label}]${RESET} ${buffer}\n`);
    }
  });
}

function shutdown(signal = 'SIGTERM') {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) {
      child.kill(signal);
    }
  }
  setTimeout(() => process.exit(0), 500).unref();
}

console.log('\x1b[1mStarting Tap Out Accessories monorepo...\x1b[0m');
console.log('  Backend  -> http://localhost:4000');
console.log('  Frontend -> http://localhost:5173 (proxying /api -> http://localhost:4000)\n');

for (const svc of services) {
  const child = spawn(npmCmd, svc.args, {
    stdio: ['inherit', 'pipe', 'pipe'],
    env: process.env,
    shell: isWin,
  });

  children.push(child);
  pipeLines(child.stdout, svc.name, svc.color, process.stdout);
  pipeLines(child.stderr, svc.name, svc.color, process.stderr);

  child.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`${svc.color}[${svc.name}]${RESET} exited with code ${code ?? 0}`);
      shutdown();
    }
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
