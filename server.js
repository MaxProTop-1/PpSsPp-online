// Локальный сервер с заголовками COOP/COEP для EmulatorJS (PPSSPP).
// Запуск: node server.js [порт]   (по умолчанию 8080)
const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const GAME_EXT = ['.iso', '.cso', '.pbp', '.chd'];
const COVER_EXT = ['.jpg', '.jpeg', '.png', '.webp'];
function listGames() {
  const dir = path.join(__dirname, 'roms');
  fs.mkdirSync(dir, { recursive: true });
  const names = fs.readdirSync(dir);
  return names.filter(f => GAME_EXT.includes(path.extname(f).toLowerCase())).sort().map(f => {
    const stem = path.basename(f, path.extname(f));
    const c = COVER_EXT.map(e => stem + e).find(n => names.includes(n));
    return { title: stem.replace(/_/g, ' '), description: '',
             cover: c ? 'roms/' + encodeURIComponent(c) : '', romUrl: 'roms/' + encodeURIComponent(f) };
  });
}

const PORT = Number(process.argv[2] || process.env.PORT || 8080);
const ROOT = __dirname;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.wasm': 'application/wasm'
};

http.createServer((req, res) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Cache-Control', 'no-cache');

  if (new URL(req.url, 'http://x').pathname === '/games.json') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(listGames()));
    return;
  }

  let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.join(ROOT, path.normalize(rel));
  if (!file.startsWith(ROOT)) { res.writeHead(403).end('Forbidden'); return; }

  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404).end('Not found'); return; }
    const type = TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const range = req.headers.range && /bytes=(\d*)-(\d*)/.exec(req.headers.range);
    if (range) {
      const start = range[1] ? parseInt(range[1], 10) : 0;
      const end = range[2] ? parseInt(range[2], 10) : st.size - 1;
      res.writeHead(206, {
        'Content-Type': type, 'Accept-Ranges': 'bytes',
        'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1
      });
      fs.createReadStream(file, { start, end }).pipe(res);
    } else {
      res.writeHead(200, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': st.size });
      fs.createReadStream(file).pipe(res);
    }
  });
}).listen(PORT, () => {
  const url = `http://localhost:${PORT}`;
  console.log(`Сайт запущен: ${url}  (закрой это окно, чтобы остановить)`);
  const cmd = process.platform === 'win32' ? `start ${url}` : process.platform === 'darwin' ? `open ${url}` : `xdg-open ${url}`;
  exec(cmd);
});
