const fs = require('node:fs');
const path = require('node:path');
const jsonServer = require('json-server');

const projectRoot = path.resolve(__dirname, '..');
const seedDatabase = path.join(projectRoot, 'db.json');
const localDatabase = path.join(projectRoot, 'db.local.json');

if (!fs.existsSync(localDatabase)) {
  fs.copyFileSync(seedDatabase, localDatabase);
}

const server = jsonServer.create();
const router = jsonServer.router(localDatabase);

server.use(jsonServer.defaults());
server.use(router);

server.listen(3000, '127.0.0.1', () => {
  console.log('Mock API pronta em http://127.0.0.1:3000');
});
