import { spawn } from 'node:child_process';

const server = spawn(process.execPath, ['--watch', 'server/index.js'], {
  stdio: 'inherit',
  env: { ...process.env, PORT: process.env.PORT || '3001' },
});

const vite = spawn(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['vite'],
  {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  },
);

function shutdown() {
  server.kill();
  vite.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

server.on('exit', (code) => {
  if (code !== null && code !== 0) {
    console.error(`Server exited with code ${code}`);
  }
});
vite.on('exit', (code) => {
  if (code !== null && code !== 0) {
    console.error(`Vite exited with code ${code}`);
  }
  server.kill();
  process.exit(code ?? 0);
});
