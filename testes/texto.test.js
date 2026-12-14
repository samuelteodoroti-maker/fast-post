import test from 'node:test';
import assert from 'node:assert/strict';
import { NICHOS, tipoDe } from '../js/nichos.js';
import { traduzir } from '../js/fotos.js';
import { lerPromocao, preco, conteudo, lerFrase, dataExtensa, horaCurta, lerLista, legenda, proximoDia } from '../js/texto.js';
const hoje = new Date(2026, 11, 14); // segunda-feira

test('frase do exemplo', () => {
  assert.deepEqual(lerFrase('Culto de jovens, sábado, 19h30, pregador João', hoje), { titulo: 'Culto de jovens', data: '2026-12-19', hora: '19:30', pessoa: 'João' });
});
test('tudo em um trecho só', () => {
  assert.deepEqual(lerFrase('Culto da família domingo às 18h', hoje), { titulo: 'Culto da família', data: '2026-12-20', hora: '18:00' });
});
test('data escrita, pastor e tema', () => {
  assert.deepEqual(lerFrase('Vigília de oração, dia 31 de dezembro às 22:00, Pr. Marcos Lima, tema Um novo tempo', hoje), { titulo: 'Vigília de oração', data: '2026-12-31', hora: '22:00', pessoa: 'Pr. Marcos Lima', tema: 'Um novo tempo' });
});
test('data que já passou vai para o ano seguinte', () => assert.equal(lerFrase('Retiro, 10/02', hoje).data, '2027-02-10'));
test('data impossível é ignorada', () => assert.equal(lerFrase('Retiro, 31/02', hoje).data, undefined));
test('no sábado não vira local', () => assert.deepEqual(lerFrase('Ensaio, no sábado, na quadra da escola', hoje), { titulo: 'Ensaio', data: '2026-12-19', local: 'Quadra da escola' }));
test('título com nome de dia e preposição', () => assert.equal(lerFrase('Escola bíblica dominical, domingo 9h', hoje).titulo, 'Escola bíblica dominical'));
test('frase vazia', () => assert.deepEqual(lerFrase('  ,, ', hoje), {}));
test('hoje conta como próximo dia', () => assert.equal(proximoDia(1, hoje), '2026-12-14'));
test('formatos', () => {
  assert.equal(dataExtensa('2026-12-19'), 'Sábado, 19 de dezembro');
  assert.equal(dataExtensa('2027-01-01'), 'Sexta-feira, 1º de janeiro');
  assert.equal(dataExtensa(''), '');
  assert.equal(horaCurta('19:30'), '19h30'); assert.equal(horaCurta('09:00'), '9h'); assert.equal(horaCurta(''), '');
});
test('lista', () => assert.deepEqual(lerLista('Domingo 18h - Culto da família\n\nQuarta 19:30: Oração\nMaria'), [{ a: 'Domingo 18h', b: 'Culto da família' }, { a: 'Quarta 19:30', b: 'Oração' }, { a: '', b: 'Maria' }]));
test('legenda sem campos não deixa lixo', () => {
  for (const t of ['culto', 'versiculo', 'aviso', 'aniversario', 'agenda']) assert.doesNotMatch(legenda(t, {}, {}), /undefined|null|\n{3}/);
});

test('promoção', () => {
  assert.deepEqual(lerPromocao('Corte e barba, de 80 por 60, até sábado', hoje), { titulo: 'Corte e barba', precoAntes: '80', preco: '60', data: '2026-12-19' });
  assert.deepEqual(lerPromocao('Bolo de chocolate, de 60 por 49,90, até domingo', hoje), { titulo: 'Bolo de chocolate', precoAntes: '60', preco: '49,90', data: '2026-12-20' });
  assert.deepEqual(lerPromocao('Tênis casual por R$ 1.149,90 até 24/12, frete grátis', hoje), { titulo: 'Tênis casual', preco: '1.149,90', data: '2026-12-24', texto: 'Frete grátis' });
  assert.deepEqual(lerPromocao('Toda a loja com 30% off', hoje), { titulo: 'Toda a loja', preco: '30%' });
  assert.deepEqual(lerPromocao('Combo família, 2 pizzas grandes, R$ 89', hoje), { titulo: 'Combo família', texto: '2 pizzas grandes', preco: '89' });
});
test('preço', () => {
  for (const [a, b] of [['60', 'R$ 60'], ['R$ 49,9', 'R$ 49,90'], ['1149.90', 'R$ 1.149,90'], ['1.149,90', 'R$ 1.149,90'], ['1.200', 'R$ 1.200'], ['30%', '30% OFF'], ['Grátis', 'Grátis'], ['', '']]) assert.equal(preco(a), b);
});
test('tradução da busca', () => {
  for (const [a, b] of [['Pôr do sol', 'sunset'], ['bolo de chocolate', 'cake chocolate'], ['Café', 'coffee'], ['barber', 'barber'], ['gatos', 'cat']]) assert.equal(traduzir(a), b);
});
test('todo ramo tem campos, exemplo que o app entende e legenda limpa', () => {
  for (const n in NICHOS) for (const k in NICHOS[n].tipos) {
    const t = tipoDe(n, k), c = NICHOS[n].tipos[k];
    assert.deepEqual(t.campos.map((x) => x[0]).sort(), Object.keys(c).sort(), n + '/' + k);
    if (t.frase) assert.ok((k === 'promocao' ? lerPromocao : lerFrase)(t.frase, hoje).titulo, n + '/' + k);
    assert.ok(conteudo(k, c).titulo);
    const l = legenda(k, c, { nome: 'X', fone: '1', endereco: 'Rua' }, NICHOS[n]);
    assert.doesNotMatch(l, /undefined|null|\n{3}/);
    if (n !== 'igreja') assert.doesNotMatch(l, /igreja|culto/i, n + '/' + k);
  }
});
