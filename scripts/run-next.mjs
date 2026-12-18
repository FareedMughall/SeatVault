import { spawn } from 'node:child_process';
import path from 'node:path';

const mode = process.argv[2] === 'start' ? 'start' : 'dev';
const rawArgs = process.argv.slice(3);

let port = process.env.PORT || '3000';
let hostname = '0.0.0.0';
const passThrough = [];

for (let i = 0; i < rawArgs.length; i += 1) {
  const arg = rawArgs[i];
  if (arg === '--') continue;

  if (arg === '--host' || arg === '-H' || arg === '--hostname') {
    const nextVal = rawArgs[i + 1];
    if (nextVal && !nextVal.startsWith('-')) {
      hostname = nextVal;
      i += 1;
    }
    continue;
  }

  if (arg.startsWith('--host=')) {
    const val = arg.slice('--host='.length);
    if (val) hostname = val;
    continue;
  }

  if (arg.startsWith('--hostname=')) {
    const val = arg.slice('--hostname='.length);
    if (val) hostname = val;
    continue;
  }

  if (arg === '--port' || arg === '-p') {
    const nextVal = rawArgs[i + 1];
    if (nextVal && !nextVal.startsWith('-')) {
      port = nextVal;
      i += 1;
    }
    continue;
  }

  if (arg.startsWith('--port=')) {
    const val = arg.slice('--port='.length);
    if (val) port = val;
    continue;
  }

  passThrough.push(arg);
}

const nextBin = path.resolve(
  process.cwd(),
  'node_modules',
  '.bin',
  process.platform === 'win32' ? 'next.cmd' : 'next'
);

const child = spawn(
  nextBin,
  [mode, '-p', port, '-H', hostname, ...passThrough],
  {
    stdio: 'inherit',
    env: process.env,
  }
);

const forwardSignal = (signal) => {
  if (!child.killed) {
    child.kill(signal);
  }
};

process.on('SIGINT', () => forwardSignal('SIGINT'));
process.on('SIGTERM', () => forwardSignal('SIGTERM'));

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
  } else {
    process.exit(code ?? 0);
  }
});
