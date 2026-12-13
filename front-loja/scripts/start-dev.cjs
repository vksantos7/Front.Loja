const { spawn } = require('node:child_process');
const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..');
const children = [];
let stopping = false;

function stop(exitCode) {
  if (stopping) return;
  stopping = true;
  process.exitCode = exitCode;
  for (const child of children) {
    if (child.exitCode === null) child.kill();
  }
}

function start(label, script, args = []) {
  const child = spawn(process.execPath, [script, ...args], {
    cwd: projectRoot,
    stdio: 'inherit',
  });
  children.push(child);
  child.on('error', error => {
    console.error(`${label} não iniciou:`, error);
    stop(1);
  });
  child.on('exit', (code, signal) => {
    if (!stopping) {
      console.error(`${label} encerrou${signal ? ` (${signal})` : ''}.`);
      stop(code || 1);
    }
  });
  return child;
}

process.once('SIGINT', () => stop(0));
process.once('SIGTERM', () => stop(0));

start('Mock API', path.join(__dirname, 'mock-api.cjs'));
start('Angular', require.resolve('@angular/cli/bin/ng.js'), ['serve', '--configuration', 'mock']);
