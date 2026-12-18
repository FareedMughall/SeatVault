import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';

const mode = process.argv[2] || 'dev';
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

if (mode === 'build') {
  const child = spawn(nextBin, ['build', ...passThrough], {
    stdio: 'inherit',
    env: { ...process.env, NODE_ENV: 'production' },
  });

  child.on('exit', (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
      return;
    }
    if ((code ?? 0) !== 0) {
      process.exit(code ?? 1);
      return;
    }
    // Sync Next.js static export (out/) into dist/ and clean temporary build caches
    const outDir = path.resolve(process.cwd(), 'out');
    const distDir = path.resolve(process.cwd(), 'dist');
    const nextCacheDir = path.resolve(process.cwd(), '.next', 'cache');
    if (fs.existsSync(outDir)) {
      fs.rmSync(distDir, { recursive: true, force: true });
      fs.cpSync(outDir, distDir, { recursive: true, force: true });
      fs.rmSync(outDir, { recursive: true, force: true });
    }
    if (fs.existsSync(nextCacheDir)) {
      fs.rmSync(nextCacheDir, { recursive: true, force: true });
    }
    process.exit(0);
  });
} else if (mode === 'start') {
  const distDir = path.resolve(process.cwd(), 'dist');
  const outDir = path.resolve(process.cwd(), 'out');
  const staticRoot = fs.existsSync(distDir) ? distDir : outDir;

  if (fs.existsSync(staticRoot)) {
    const app = express();
    app.use(express.static(staticRoot, { extensions: ['html'] }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(staticRoot, 'index.html'));
    });

    const server = app.listen(Number(port), hostname, () => {
      console.log(`SeatVault Next.js production server listening on http://${hostname}:${port}`);
    });

    const shutdown = () => {
      server.close(() => process.exit(0));
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } else {
    const child = spawn(nextBin, ['start', '-p', port, '-H', hostname, ...passThrough], {
      stdio: 'inherit',
      env: { ...process.env, NODE_ENV: 'production' },
    });
    child.on('exit', (code, signal) => {
      if (signal) process.kill(process.pid, signal);
      else process.exit(code ?? 0);
    });
  }
} else {
  const child = spawn(nextBin, ['dev', '-p', port, '-H', hostname, ...passThrough], {
    stdio: 'inherit',
    env: { ...process.env, NODE_ENV: 'development' },
  });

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
}
