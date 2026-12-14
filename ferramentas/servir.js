// Servidor local só para desenvolvimento. Em produção o GitHub Pages entrega os arquivos.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = normalize(fileURLToPath(new URL('..', import.meta.url)));
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const porta = Number(process.env.PORT) || 5190;
createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const arq = normalize(join(raiz, p));
    if (!arq.startsWith(raiz) || arq.includes(sep + '.git')) throw 0;
    const corpo = await readFile(arq);
    res.writeHead(200, { 'content-type': tipos[extname(arq)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(corpo);
  } catch { res.writeHead(404); res.end('Não encontrado'); }
}).listen(porta, '127.0.0.1', () => console.log(`http://localhost:${porta}`));
