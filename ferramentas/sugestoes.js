// Guarda fotos dos assuntos mais comuns em js/sugestoes.json, para a busca abrir na hora.
// Rode com: node ferramentas/sugestoes.js (só busca o que ainda falta; confira as fotos novas antes de publicar)
import { readFile, writeFile } from 'node:fs/promises';
import { NICHOS } from '../js/nichos.js';
import { buscarFotos, PT } from '../js/fotos.js';
const arq = new URL('../js/sugestoes.json', import.meta.url);
const fotos = JSON.parse(await readFile(arq, 'utf8').catch(() => '{}'));
const doRamo = new Set(Object.values(NICHOS).flatMap((n) => n.fotos.map((f) => f[1])));
const todos = [...new Set([...doRamo, ...Object.values(PT)])];
for (const k in fotos) if (!todos.includes(k)) delete fotos[k];
const fila = todos.filter((t) => !fotos[t]);
console.log('faltam', fila.length);
await Promise.all([1, 2, 3].map(async () => {
  for (let t; (t = fila.shift()); ) {
    try {
      const l = (await buscarFotos(t, undefined, doRamo.has(t) ? '' : 'stocksnap')).slice(0, 12).map(({ id, titulo }) => ({ id, titulo }));
      if (l.length >= 3) { fotos[t] = l; await writeFile(arq, JSON.stringify(fotos)); } else console.log('poucas:', t, l.length);
    } catch (e) { console.log('falhou:', t, e.message); }
  }
}));
console.log('assuntos guardados', Object.keys(fotos).length);
