const { exec } = require('child_process');
const path = require('path');

const serverCmd = process.platform === 'win32'
  ? 'npx tsx src/index.ts'
  : 'npx tsx src/index.ts';

const clientCmd = process.platform === 'win32'
  ? 'npx vite --port 3000'
  : 'npx vite --port 3000';

console.log('Starting server...');
const server = exec(serverCmd, {
  cwd: path.join(__dirname, '..', 'server'),
});
server.stdout.pipe(process.stdout);
server.stderr.pipe(process.stderr);

console.log('Starting client...');
const client = exec(clientCmd, {
  cwd: path.join(__dirname, '..', 'client'),
});
client.stdout.pipe(process.stdout);
client.stderr.pipe(process.stderr);

process.on('SIGINT', () => {
  server.kill();
  client.kill();
  process.exit();
});

process.on('SIGTERM', () => {
  server.kill();
  client.kill();
  process.exit();
});
