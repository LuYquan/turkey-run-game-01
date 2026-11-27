// Serves game/ on http://localhost:8080 so the game can be playtested
// in a desktop browser. Static files only; nothing is built or bundled.
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, 'game');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' };
const types2 = { '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const mime = { ...types, ...types2 };
const server = createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://localhost:8080');
  let path = url.pathname === '/' ? '/index.html' : url.pathname;
  const file = join(root, path);
  if (!file.startsWith(root) || !existsSync(file)) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found\n');
    return;
  }
  res.writeHead(200, { 'content-type': mime[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
});
const port = Number(process.env.PORT || 8080);
server.listen(port, () => console.log(`Turkey Run at http://localhost:${port}/`));

