import test from 'node:test';
import assert from 'node:assert/strict';
import { lerPerfis, criarPerfil } from '../js/perfis.js';

test('vazio ou estragado começa com um perfil sem ramo', () => {
  for (const t of [null, '', '{', 'null', '[]', '{"perfis":[]}']) { const b = lerPerfis(t); assert.equal(b.perfis.length, 1); assert.equal(b.perfis[0].nicho, ''); assert.equal(b.atual, b.perfis[0].id); }
});
test('versão só de igrejas', () => {
  const p = lerPerfis(JSON.stringify({ tipo: 'versiculo', estilo: 'vitral', igreja: { nome: 'A' }, campos: { versiculo: { texto: 'T' }, culto: { data: '2020-01-01' } } })).perfis[0];
  assert.deepEqual([p.nicho, p.tipo, p.estilo, p.igreja.nome, p.campos.igreja.versiculo.texto], ['igreja', 'versiculo', 'vitral', 'A', 'T']);
  assert.ok(p.campos.igreja.culto.data > '2026');
});
test('versão com um perfil só', () => {
  const b = lerPerfis(JSON.stringify({ nicho: 'comida', tipo: 'promocao', estilo: 'metade', formato: 'stories', tom: 'claro', igreja: { nome: 'B' }, campos: { comida: { promocao: { titulo: 'X' } } } }));
  assert.equal(b.formato, 'stories');
  assert.deepEqual([b.perfis[0].nicho, b.perfis[0].estilo, b.perfis[0].tom, b.perfis[0].campos.comida.promocao.titulo], ['comida', 'metade', 'claro', 'X']);
});
test('vários perfis voltam iguais e não dividem textos', () => {
  const a = criarPerfil({ nicho: 'igreja' }), b = criarPerfil({ nicho: 'igreja', estilo: 'vitral' });
  a.campos.igreja.aviso.titulo = 'só no A';
  assert.notEqual(b.campos.igreja.aviso.titulo, 'só no A'); assert.notEqual(a.id, b.id);
  const s = { formato: 'feed', atual: b.id, perfis: [a, b] };
  assert.deepEqual(lerPerfis(JSON.stringify(s)), s);
});
