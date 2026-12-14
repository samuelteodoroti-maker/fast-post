import test from 'node:test';
import assert from 'node:assert/strict';
import { lerFrase, dataExtensa, horaCurta, lerLista, legenda, proximoDia } from '../js/texto.js';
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
