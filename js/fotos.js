// Busca no Openverse, só em fotos CC0 ou de domínio público: uso comercial liberado e sem crédito obrigatório.
const API = 'https://api.openverse.org/v1/images/';

// O acervo é indexado em inglês. Este dicionário cobre as buscas mais comuns; o resto vai como foi digitado.
export const PT = { academia: 'gym', açaí: 'acai', advogado: 'lawyer', agua: 'water', amigos: 'friends', amor: 'love', animal: 'animal', aniversario: 'birthday', arvore: 'tree', aula: 'classroom', azul: 'blue', baloes: 'balloons', balao: 'balloon', barba: 'beard', barbearia: 'barber', barbeiro: 'barber', batata: 'potato', batom: 'lipstick', bebe: 'baby', bebida: 'drink', biblia: 'bible', bicicleta: 'bicycle', bolo: 'cake', bolsa: 'handbag', branco: 'white', brinquedo: 'toy', cabelo: 'hair', cabeleireiro: 'hairdresser', cachorro: 'dog', cafe: 'coffee', caminho: 'path', campo: 'field', caridade: 'charity', carne: 'meat', carro: 'car', casa: 'house', casal: 'couple', casamento: 'wedding', cerveja: 'beer', ceu: 'sky', chocolate: 'chocolate', churrasco: 'barbecue', chuva: 'rain', cidade: 'city', coco: 'coconut', comida: 'food', computador: 'computer', construcao: 'construction', coracao: 'heart', coral: 'choir', corrida: 'running', couro: 'leather', cozinha: 'kitchen', crianca: 'child', criancas: 'children', cruz: 'cross', danca: 'dance', dentista: 'dentist', dinheiro: 'money', doce: 'candy', doces: 'dessert', encanador: 'plumber', escola: 'school', escritorio: 'office', esporte: 'sport', estrada: 'road', estrela: 'star', estrelas: 'stars', familia: 'family', farmacia: 'pharmacy', ferramenta: 'tools', ferramentas: 'tools', festa: 'party', flor: 'flower', flores: 'flowers', floresta: 'forest', fogo: 'fire', frutas: 'fruit', fruta: 'fruit', fundo: 'background', futebol: 'soccer', gato: 'cat', gente: 'people', grupo: 'group', guitarra: 'guitar', hamburguer: 'burger', homem: 'man', igreja: 'church', inverno: 'winter', janela: 'window', jantar: 'dinner', jardim: 'garden', joia: 'jewelry', joias: 'jewelry', jovens: 'young people', lanche: 'sandwich', livro: 'book', livros: 'books', loja: 'store', louvor: 'worship', lua: 'moon', luz: 'light', luzes: 'lights', madeira: 'wood', mae: 'mother', mao: 'hand', maos: 'hands', maquiagem: 'makeup', mar: 'sea', mecanico: 'mechanic', medico: 'doctor', mercado: 'market', mesa: 'table', microfone: 'microphone', moda: 'fashion', montanha: 'mountain', morango: 'strawberry', morangos: 'strawberry', laranja: 'orange fruit', limao: 'lemon', banana: 'banana', tomate: 'tomato', queijo: 'cheese', frango: 'chicken meal', camarao: 'shrimp', sushi: 'sushi', tatuagem: 'tattoo', bateria: 'drums', piano: 'piano', fogos: 'fireworks', reuniao: 'meeting', celular: 'smartphone', relogio: 'watch', tijolo: 'brick wall', cavalo: 'horse', cachoeira: 'waterfall', aviao: 'airplane', hotel: 'hotel', moto: 'motorcycle', mulher: 'woman', musculacao: 'gym weights', musica: 'music', natal: 'christmas', natureza: 'nature', neve: 'snow', noite: 'night', noiva: 'bride', oculos: 'glasses', oficina: 'workshop', oracao: 'prayer', orando: 'praying', ouro: 'gold', outono: 'autumn', pai: 'father', palco: 'stage', pao: 'bread', paes: 'bread', papel: 'paper', parede: 'wall', pascoa: 'easter', passaro: 'bird', pasta: 'pasta', peixe: 'fish', perfume: 'perfume', pessoas: 'people', pintura: 'paint', pizza: 'pizza', por: 'sunset', praia: 'beach', prato: 'dish', presente: 'gift', presentes: 'gifts', preto: 'black', primavera: 'spring', restaurante: 'restaurant', rio: 'river', roupa: 'clothes', roupas: 'clothes', salada: 'salad', salao: 'hair salon', sapato: 'shoes', sapatos: 'shoes', sobremesa: 'dessert', sol: 'sun', sorriso: 'smile', sorvete: 'ice cream', suco: 'juice', tenis: 'sneakers', textura: 'texture', trabalho: 'work', treino: 'workout', unha: 'nails', unhas: 'nails', uva: 'grapes', vela: 'candle', velas: 'candles', verao: 'summer', verde: 'green', vermelho: 'red', viagem: 'travel', vinho: 'wine', violao: 'guitar', yoga: 'yoga', ioga: 'yoga' };
const LIGACAO = new Set(['de', 'da', 'do', 'das', 'dos', 'com', 'e', 'em', 'no', 'na', 'o', 'a', 'os', 'as', 'um', 'uma', 'para']);
const FRASES = { 'por do sol': 'sunset', 'nascer do sol': 'sunrise', 'pao de queijo': 'cheese bread', 'batata frita': 'french fries', 'cesta basica': 'groceries', 'ano novo': 'new year fireworks', 'cafe da manha': 'breakfast' };
const limpo = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

export function traduzir(termo) {
  let t = limpo(termo);
  if (FRASES[t]) return FRASES[t];
  const ps = t.split(' ').filter((p) => p && !LIGACAO.has(p)).map((p) => PT[p] ?? PT[p.replace(/s$/, '')] ?? p);
  return ps.join(' ') || t;
}

async function pedir(params, sinal) {
  const url = `${API}?${new URLSearchParams({ license: 'cc0,pdm', category: 'photograph', mature: 'false', page_size: '20', ...params })}`;
  for (let vez = 0; ; vez++) {
    const r = await fetch(url, { signal: sinal }).catch((e) => { if (e.name === 'AbortError' || vez > 1) throw e; return null; });
    if (r?.ok) return (await r.json()).results ?? [];
    if (r && r.status === 429) throw new Error('limite');
    if (vez > 1) throw new Error('falha');
    await new Promise((ok) => setTimeout(ok, 700)); // o serviço às vezes falha na primeira tentativa
  }
}

/** Assuntos comuns já vêm guardados no app (js/sugestoes.json), sem esperar o serviço. */
let guardadas;
async function acervo(q) {
  guardadas ??= fetch('js/sugestoes.json').then((r) => r.json()).catch(() => { guardadas = null; return {}; });
  return ((await guardadas)[q] || []).map(comMini);
}
const comMini = (x) => ({ ...x, mini: `${API}${encodeURIComponent(x.id)}/thumb/` });

/** Devolve { lista, parecida }. "parecida" é a palavra usada quando a busca exata não respondeu. */
export async function procurarFotos(termo, sinal) {
  const q = traduzir(termo), exatas = await acervo(q);
  if (exatas.length) return { lista: exatas };
  let erro, lista = [];
  try { lista = await buscarFotos(q, sinal); } catch (e) { if (e.name === 'AbortError') throw e; erro = e; }
  if (lista.length) return { lista };
  for (const p of limpo(termo).split(' ')) { const l = LIGACAO.has(p) ? [] : await acervo(traduzir(p)); if (l.length) return { lista: l, parecida: p }; }
  if (erro) throw erro;
  return { lista };
}

/** Primeiro os bancos de fotos profissionais; se vier pouco, completa com o acervo geral. "q" em inglês. */
export async function buscarFotos(q, sinal, so = '') {
  const grande = (x) => x.width >= 900 || x.height >= 900;
  let lista = (await pedir({ q, source: so || 'stocksnap,rawpixel' }, sinal)).filter(grande);
  if (lista.length < 6 && !so) {
    const mais = await pedir({ q }, sinal).catch((e) => { if (e.name === 'AbortError' || !lista.length) throw e; return []; });
    const ids = new Set(lista.map((x) => x.id));
    lista = [...lista, ...mais.filter((x) => grande(x) && !ids.has(x.id))];
  }
  return lista.slice(0, 18).map((x) => comMini({ id: x.id, titulo: x.title || 'Foto' }));
}

export async function baixarFoto(id, sinal) {
  for (let vez = 0; ; vez++) {
    const r = await fetch(`${API}${encodeURIComponent(id)}/thumb/?full_size=true`, { signal: sinal }).catch((e) => { if (e.name === 'AbortError') throw e; return null; });
    if (r?.ok) return r.blob();
    if (vez) throw new Error('falha');
  }
}
