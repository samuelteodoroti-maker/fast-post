// Perfis salvos no aparelho. Cada um tem ramo, identidade e textos próprios.
import { NICHOS } from './nichos.js';
import { estilosDe } from './arte.js';
import { iso } from './texto.js';

export const CORES = ['#14365d', '#f5b83d'];
const FORMATOS = ['feed', 'stories', 'quadrado'];
const IGREJA = { nome: '', arroba: '', fone: '', endereco: '', cor1: CORES[0], cor2: CORES[1], logo: '' };
const novoId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** Garante tipo e estilo que existem no ramo atual. */
export function arrumar(p) {
  const n = p.nicho || 'igreja';
  if (!NICHOS[n].tipos[p.tipo]) p.tipo = Object.keys(NICHOS[n].tipos)[0];
  if (!estilosDe(n).some(([k]) => k === p.estilo)) p.estilo = 'cartaz';
}

/** Monta um perfil completo a partir do que estiver salvo (ou do zero). */
export function criarPerfil(s = {}) {
  // Antes o app era só para igrejas: quem já usava continua nesse ramo, com os textos que salvou.
  const antigo = !('nicho' in s) && s.campos;
  const p = {
    id: s.id || novoId(), nicho: antigo ? 'igreja' : NICHOS[s.nicho] ? s.nicho : '', tipo: s.tipo, estilo: s.estilo || 'cartaz',
    tom: s.tom === 'claro' ? 'claro' : 'escuro', igreja: { ...IGREJA, ...s.igreja }, campos: {},
  };
  const hoje = iso(new Date());
  for (const n in NICHOS) {
    const salvos = antigo ? (n === 'igreja' ? s.campos : {}) : s.campos?.[n];
    p.campos[n] = {};
    for (const k in NICHOS[n].tipos) p.campos[n][k] = { ...NICHOS[n].tipos[k], ...salvos?.[k] };
    // Data de evento que já passou vai para o próximo dia sugerido.
    const c = p.campos[n].culto;
    if (c?.data && c.data < hoje) c.data = NICHOS[n].tipos.culto.data;
  }
  arrumar(p);
  return p;
}

/** Lê o que está salvo, inclusive das versões em que havia um perfil só. */
export function lerPerfis(texto) {
  let s = null;
  try { s = JSON.parse(texto); } catch { /* começa do zero */ }
  s = s && typeof s === 'object' ? s : {};
  const lista = (Array.isArray(s.perfis) && s.perfis.length ? s.perfis : [s]).map(criarPerfil);
  return { formato: FORMATOS.includes(s.formato) ? s.formato : 'feed', atual: lista.some((p) => p.id === s.atual) ? s.atual : lista[0].id, perfis: lista };
}
