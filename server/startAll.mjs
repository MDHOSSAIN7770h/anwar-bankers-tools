import { spawn } from 'node:child_process';

const storage = spawn(process.execPath, ['server/storageServer.mjs'], {
  stdio: 'inherit',
  env: process.env,
});

const viteCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const vite = spawn(viteCmd, ['vite'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: process.env,
});

const shutdown = () => {
  storage.kill();
  vite.kill();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
