const { spawn } = require('child_process');
const path = require('path');

const services = [
  { name: 'auth-service', dir: 'auth-service', port: 5001 },
  { name: 'user-service', dir: 'user-service', port: 5002 },
  { name: 'property-service', dir: 'property-service', port: 5003 },
  { name: 'search-service', dir: 'search-service', port: 5004 },
  { name: 'enquiry-service', dir: 'enquiry-service', port: 5005 },
  { name: 'visit-service', dir: 'visit-service', port: 5006 },
  { name: 'notification-service', dir: 'notification-service', port: 5007 },
  { name: 'api-gateway', dir: 'api-gateway', port: 5000 },
];

const children = [];
let shuttingDown = false;

console.log('Starting Real Estate Property Management System microservices...\n');

for (const svc of services) {
  const cwd = path.resolve(__dirname, '..', svc.dir);
  const child = spawn(process.execPath, ['src/server.js'], {
    cwd,
    env: { ...process.env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  child.stdout.on('data', (chunk) => {
    const lines = chunk.toString().trim().split(/\r?\n/);
    lines.forEach((line) => console.log(`[${svc.name}:${svc.port}] ${line}`));
  });
  child.stderr.on('data', (chunk) => {
    const lines = chunk.toString().trim().split(/\r?\n/);
    lines.forEach((line) => console.error(`[${svc.name}:${svc.port} ERR] ${line}`));
  });
  child.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`[${svc.name}] exited unexpectedly with code ${code}`);
    }
  });
  children.push(child);
}

const shutdown = () => {
  shuttingDown = true;
  console.log('\nStopping all microservices...');
  children.forEach((c) => {
    try {
      c.kill();
    } catch {}
  });
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
