import { desenhar, FORMATOS, ESTILOS, estilosDe } from './arte.js';
import { lerFrase, lerPromocao, legenda, iso } from './texto.js';
import { NICHOS, tipoDe } from './nichos.js';
import { procurarFotos, baixarFoto } from './fotos.js';

const $ = (id) => document.getElementById(id);
const CHAVE = 'fast-post:1';
const PALETAS = [['#14365d', '#f5b83d'], ['#7a1230', '#f2c46d'], ['#0f5c4c', '#ffd166'], ['#4b2a7b', '#ff9f5a'], ['#c8102e', '#ffe3a3'], ['#1b1f24', '#e8c15a'], ['#f2c230', '#17212b'], ['#1f7fb8', '#fff0b8']];
const TONS = [['escuro', 'Escuro'], ['claro', 'Claro']];

const padrao = { nicho: '', tipo: 'culto', estilo: 'cartaz', formato: 'feed', tom: 'escuro', igreja: { nome: '', arroba: '', fone: '', endereco: '', cor1: PALETAS[0][0], cor2: PALETAS[0][1], logo: '' } };
const st = ler();
let logo = null, foto = null, legendaManual = null;

function ler() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { /* começa do zero */ }
  const r = { ...padrao, ...s, igreja: { ...padrao.igreja, ...s.igreja }, campos: {} };
  // Antes o app era só para igrejas: quem já usava continua nesse ramo, com os textos que salvou.
  const antigo = !('nicho' in s) && s.campos;
  if (antigo) r.nicho = 'igreja';
  if (!NICHOS[r.nicho]) r.nicho = '';
  if (!ESTILOS.some(([k]) => k === r.estilo)) r.estilo = padrao.estilo;
  if (!TONS.some(([k]) => k === r.tom)) r.tom = padrao.tom;
  if (!FORMATOS[r.formato]) r.formato = padrao.formato;
  for (const n in NICHOS) {
    const salvos = antigo ? (n === 'igreja' ? s.campos : {}) : s.campos?.[n];
    r.campos[n] = {};
    for (const k in NICHOS[n].tipos) r.campos[n][k] = { ...NICHOS[n].tipos[k], ...salvos?.[k] };
  }
  arrumar(r);
  // Data de evento que já passou vai para o próximo dia sugerido.
  for (const n in NICHOS) { const c = r.campos[n].culto; if (c?.data && c.data < iso(new Date())) c.data = NICHOS[n].tipos.culto.data; }
  return r;
}
/** Garante tipo e estilo que existem no ramo atual. */
function arrumar(r) {
  const n = r.nicho || 'igreja';
  if (!NICHOS[n].tipos[r.tipo]) r.tipo = Object.keys(NICHOS[n].tipos)[0];
  if (!estilosDe(n).some(([k]) => k === r.estilo)) r.estilo = 'cartaz';
}
const nicho = () => st.nicho || 'igreja';
const atuais = () => st.campos[nicho()][st.tipo];
function guardar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(st)); return true; } catch { return false; }
}
let tAviso;
function avisar(t) {
  $('aviso').textContent = t; $('aviso').classList.add('on');
  clearTimeout(tAviso); tAviso = setTimeout(() => $('aviso').classList.remove('on'), 3200);
}

/* desenho */
const arte = (extra) => ({ tipo: st.tipo, campos: atuais(), estilo: st.estilo, formato: st.formato, tom: st.tom, igreja: st.igreja, logo, foto, foco: $('foco').value / 100, ...extra });
let tMini;
function pintar() {
  desenhar($('previa'), arte());
  clearTimeout(tMini);
  tMini = setTimeout(() => document.querySelectorAll('#estilos canvas').forEach((c) => desenhar(c, arte({ estilo: c.dataset.e, formato: 'feed' }), 240)), 120);
  if (legendaManual === null) $('legenda').value = legenda(st.tipo, atuais(), st.igreja, NICHOS[nicho()]);
  $('refazer').hidden = legendaManual === null;
}
function mudou() { guardar(); pintar(); }

/* tela */
const marcar = (alvo, k) => alvo.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k));
function botoes(alvo, itens, atual, aoEscolher) {
  alvo.replaceChildren(...itens.map(([k, nome]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.k = k; b.textContent = nome;
    b.onclick = () => { marcar(alvo, k); aoEscolher(k); };
    return b;
  }));
  marcar(alvo, atual);
}
function montarCampos() {
  const def = tipoDe(nicho(), st.tipo), val = atuais();
  $('campos').replaceChildren(...def.campos.map(([k, rotulo, tipo, exemplo, ajuda]) => {
    const l = document.createElement('label');
    if (['time', 'date'].includes(tipo) && k !== 'data' || (k === 'data' && st.tipo !== 'promocao') || k.startsWith('preco')) l.className = 'meia';
    const i = document.createElement(tipo === 'textarea' ? 'textarea' : 'input');
    if (tipo === 'textarea') i.rows = k === 'lista' ? 5 : 3; else i.type = tipo;
    i.name = k; i.value = val[k] || ''; if (exemplo) i.placeholder = exemplo;
    i.maxLength = tipo === 'textarea' ? 600 : 90;
    i.oninput = () => { val[k] = i.value; mudou(); };
    l.append(rotulo, i);
    if (ajuda) { const s = document.createElement('small'); s.textContent = ajuda; l.append(s); }
    return l;
  }));
  $('rapido').hidden = !def.frase; $('frase').placeholder = def.frase || '';
}
function verFoto() {
  $('tirarFoto').hidden = $('focoRotulo').hidden = !foto;
}
function verIgreja() {
  $('nomeIgreja').textContent = st.igreja.nome || 'Criar perfil';
  const [a, b] = $('amostra').children; a.style.background = st.igreja.cor1; b.style.background = st.igreja.cor2;
}

function montarNicho() {
  botoes($('tipos'), Object.keys(NICHOS[nicho()].tipos).map((k) => [k, tipoDe(nicho(), k).nome]), st.tipo, (k) => { st.tipo = k; legendaManual = null; $('frase').value = ''; montarCampos(); mudou(); });
  botoes($('estilos'), estilosDe(nicho()), st.estilo, (k) => { st.estilo = k; mudou(); });
  $('estilos').style.setProperty('--n', estilosDe(nicho()).length);
  $('estilos').querySelectorAll('button').forEach((b) => { const c = document.createElement('canvas'); c.width = 240; c.height = 300; c.dataset.e = b.dataset.k; b.prepend(c); });
  botoes($('sugestoes'), NICHOS[nicho()].fotos.map(([nome, q]) => [q, nome]), '', (q) => { $('termo').value = ''; procurar(q); });
  montarCampos();
}
function trocarNicho(n) {
  if (n === st.nicho) return;
  const primeiro = !st.nicho;
  st.nicho = n; if (primeiro) st.tipo = Object.keys(NICHOS[n].tipos)[0];
  arrumar(st); legendaManual = null; $('frase').value = ''; montarNicho();
}
botoes($('formatos'), Object.entries(FORMATOS).map(([k, v]) => [k, v.nome]), st.formato, (k) => { st.formato = k; mudou(); });

botoes($('tons'), TONS, st.tom, (k) => { st.tom = k; mudou(); });

$('campos').onsubmit = (e) => e.preventDefault();
$('rapido').onsubmit = (e) => {
  e.preventDefault();
  const r = (st.tipo === 'promocao' ? lerPromocao : lerFrase)($('frase').value);
  if (!Object.keys(r).length) { avisar(`Escreva, por exemplo: ${$('frase').placeholder}`); $('frase').focus(); return; }
  const c = atuais();
  if (st.tipo === 'promocao') Object.assign(c, { precoAntes: '', preco: '', texto: '', data: '' }, r);
  else if (st.tipo === 'culto') Object.assign(c, { data: '', hora: '', pessoa: '', tema: '', local: '' }, r);
  else Object.assign(c, { titulo: r.titulo ?? c.titulo, data: r.data ?? '', hora: r.hora ?? '', local: r.local ?? '', texto: r.tema ?? '' });
  legendaManual = null; montarCampos(); mudou(); avisar('Pronto, confira os campos abaixo');
};

/* imagens */
async function abrirImagem(arquivo, lado) {
  const img = await createImageBitmap(arquivo, { imageOrientation: 'from-image' });
  const e = Math.min(1, lado / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.width * e)); c.height = Math.max(1, Math.round(img.height * e));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c;
}
const carregar = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });

/** Coloca a foto no fundo e vai para um estilo que mostra foto, se o atual não mostrar. */
async function usarFoto(arquivo) {
  foto = await abrirImagem(arquivo, 2200); $('foco').value = 50;
  if (!['foto', 'metade'].includes(st.estilo)) { st.estilo = 'foto'; marcar($('estilos'), 'foto'); }
  verFoto(); mudou();
}
let busca = null;
async function procurar(termo) {
  busca?.abort(); const eu = busca = new AbortController();
  marcar($('sugestoes'), termo);
  $('resultados').replaceChildren(); $('estadoBusca').textContent = 'Procurando fotos…';
  const demora = setTimeout(() => { if (!eu.signal.aborted) $('estadoBusca').textContent = 'Ainda procurando. O banco de fotos gratuito às vezes demora.'; }, 5000);
  try {
    const { lista, parecida } = await procurarFotos(termo, eu.signal);
    if (eu.signal.aborted) return;
    $('estadoBusca').textContent = parecida ? `Não achei a busca completa. Estas são de "${parecida}".` : lista.length ? 'Toque em uma foto para usar.' : 'Nenhuma foto encontrada. Tente uma palavra mais simples, como "flor" ou "mesa".';
    $('resultados').replaceChildren(...lista.map((x) => {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.k = x.id; b.setAttribute('aria-label', `Usar foto: ${x.titulo}`); b.setAttribute('aria-pressed', 'false');
      const i = new Image(); i.loading = 'lazy'; i.alt = ''; i.src = x.mini; i.onerror = () => b.remove();
      b.append(i);
      b.onclick = async () => {
        eu.escolha?.abort(); const vez = eu.escolha = new AbortController();
        marcar($('resultados'), x.id); $('estadoBusca').textContent = 'Carregando a foto…';
        try { const blob = await baixarFoto(x.id, vez.signal); if (vez.signal.aborted || eu.signal.aborted) return; await usarFoto(blob); $('estadoBusca').textContent = 'Foto aplicada.'; }
        catch (er) { if (er.name !== 'AbortError') { marcar($('resultados'), ''); $('estadoBusca').textContent = 'Essa foto não carregou. Escolha outra.'; } }
      };
      return b;
    }));
  } catch (er) {
    if (er.name === 'AbortError') return;
    $('estadoBusca').textContent = er.message === 'limite' ? 'Muitas buscas seguidas. Espere um minuto e tente de novo.' : 'A busca não respondeu. Confira a internet e tente de novo, ou use uma foto sua.';
  } finally { clearTimeout(demora); }
}
$('buscar').onsubmit = (e) => { e.preventDefault(); const t = $('termo').value.trim(); if (t) procurar(t); else $('termo').focus(); };

$('foto').onchange = async (e) => {
  const a = e.target.files[0]; if (!a) return;
  try { await usarFoto(a); marcar($('resultados'), ''); } catch { avisar('Não consegui abrir essa foto. Tente uma em JPG ou PNG.'); }
  e.target.value = '';
};
$('tirarFoto').onclick = () => { foto = null; marcar($('resultados'), ''); $('estadoBusca').textContent = ''; verFoto(); pintar(); };
$('foco').oninput = pintar;

/* igreja */
const dlg = $('dlgIgreja'), fi = $('formIgreja').elements;
let logoNova = '', depois = null;
function verLogo() {
  $('logoPrev').replaceChildren(logoNova ? Object.assign(new Image(), { src: logoNova, alt: 'Sua logo' }) : 'Sem logo');
  $('tirarLogo').hidden = !logoNova;
}
const verPaleta = () => marcar($('paletas'), `${fi.cor1.value},${fi.cor2.value}`);
$('paletas').append(...PALETAS.map(([a, b], i) => {
  const x = document.createElement('button');
  x.type = 'button'; x.dataset.k = `${a},${b}`; x.setAttribute('aria-label', `Combinação de cores ${i + 1}`);
  x.style.background = `linear-gradient(90deg, ${a} 62%, ${b} 62%)`;
  x.onclick = () => { fi.cor1.value = a; fi.cor2.value = b; verPaleta(); };
  return x;
}));
fi.cor1.oninput = fi.cor2.oninput = verPaleta;
const rotulos = () => { const n = NICHOS[fi.nicho.value]; $('dlgTitulo').textContent = n.perfil; $('rotuloNome').textContent = n.rotuloNome || 'Nome do negócio'; };
fi.nicho.append(...Object.entries(NICHOS).map(([k, v]) => new Option(v.nome, k)));
fi.nicho.onchange = rotulos;
function abrirIgreja(aoSalvar = null) {
  fi.nicho.value = nicho(); rotulos();
  depois = aoSalvar; $('erroIgreja').textContent = '';
  for (const k of ['nome', 'arroba', 'fone', 'endereco', 'cor1', 'cor2']) fi[k].value = st.igreja[k];
  logoNova = st.igreja.logo; verLogo(); verPaleta(); dlg.showModal();
}
$('abrirIgreja').onclick = () => abrirIgreja();
$('cancelar').onclick = () => dlg.close();
$('logo').onchange = async (e) => {
  const a = e.target.files[0]; if (!a) return;
  try { logoNova = (await abrirImagem(a, 400)).toDataURL('image/png'); verLogo(); } catch { $('erroIgreja').textContent = 'Não consegui abrir essa logo. Tente um arquivo PNG ou JPG.'; }
  e.target.value = '';
};
$('tirarLogo').onclick = () => { logoNova = ''; verLogo(); };
$('formIgreja').onsubmit = async (e) => {
  e.preventDefault();
  const nome = fi.nome.value.trim();
  if (!nome) { $('erroIgreja').textContent = 'Escreva o nome que vai aparecer nas artes.'; fi.nome.focus(); return; }
  const ar = fi.arroba.value.trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '').replace(/[/?].*$/, '').replace(/^@+/, '').replace(/\s/g, '');
  st.igreja = { nome, arroba: ar && `@${ar}`, fone: fi.fone.value.trim(), endereco: fi.endereco.value.trim(), cor1: fi.cor1.value, cor2: fi.cor2.value, logo: logoNova };
  logo = logoNova ? await carregar(logoNova).catch(() => null) : null;
  trocarNicho(fi.nicho.value);
  const ok = guardar(); verIgreja(); pintar(); dlg.close();
  avisar(ok ? 'Perfil salvo' : 'Perfil aplicado, mas o navegador não deixou salvar neste aparelho');
  const f = depois; depois = null; if (f) f();
};

/* saída */
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
function gerar(formato) {
  const c = document.createElement('canvas'); desenhar(c, arte({ formato }));
  const v = atuais(), nome = `${slug(v.titulo || v.referencia || '') || 'arte'}-${slug(FORMATOS[formato].nome)}.png`;
  return new Promise((ok, erro) => c.toBlob((b) => (b ? ok(new File([b], nome, { type: 'image/png' })) : erro(new Error('canvas'))), 'image/png'));
}
function salvar(arq) {
  const a = document.createElement('a'), url = URL.createObjectURL(arq);
  a.href = url; a.download = arq.name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
const comIgreja = (f) => () => (st.igreja.nome ? f() : abrirIgreja(f));
async function ocupar(bt, f) {
  bt.disabled = true;
  try { await f(); } catch (e) { if (e.name !== 'AbortError') avisar('Não deu certo gerar a arte. Tente de novo.'); } finally { bt.disabled = false; }
}
$('baixar').onclick = comIgreja(() => ocupar($('baixar'), async () => { salvar(await gerar(st.formato)); avisar('Arte baixada'); }));
$('todos').onclick = comIgreja(() => ocupar($('todos'), async () => {
  for (const f of Object.keys(FORMATOS)) { salvar(await gerar(f)); await new Promise((r) => setTimeout(r, 350)); }
  avisar('3 artes baixadas');
}));
if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [new File(['x'], 'x.png', { type: 'image/png' })] })) {
  $('compartilhar').hidden = false; $('todos').hidden = true;
  $('compartilhar').onclick = comIgreja(() => ocupar($('compartilhar'), async () => navigator.share({ files: [await gerar(st.formato)] })));
}
$('legenda').oninput = (e) => { legendaManual = e.target.value; $('refazer').hidden = false; };
$('refazer').onclick = () => { legendaManual = null; pintar(); };
$('copiar').onclick = async () => {
  try { await navigator.clipboard.writeText($('legenda').value); } catch { $('legenda').select(); document.execCommand('copy'); }
  avisar('Legenda copiada');
};

/* tema do app: segue o aparelho até a pessoa escolher */
function verTema() {
  const escuro = document.documentElement.dataset.tema === 'escuro';
  $('tema').setAttribute('aria-label', escuro ? 'Usar o app no tema claro' : 'Usar o app no tema escuro');
  $('tema').title = escuro ? 'Tema claro' : 'Tema escuro';
}
$('tema').onclick = () => { window.trocarTema(); verTema(); };
verTema();

/* início */
montarNicho(); verFoto(); verIgreja(); pintar();
if (!st.nicho) {
  const d = $('dlgNicho');
  $('listaNichos').append(...Object.entries(NICHOS).map(([k, v]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'bt'; b.textContent = v.nome; b.onclick = () => { trocarNicho(k); mudou(); d.close(); }; return b; }));
  d.onclose = () => { if (!st.nicho) { trocarNicho('outro'); mudou(); } };
  d.showModal();
}
Promise.all(['800 40px Archivo', '500 40px Archivo', '40px "League Gothic"', '40px "Young Serif"'].map((f) => document.fonts.load(f, 'Ação')))
  .catch(() => {})
  .then(async () => { if (st.igreja.logo) logo = await carregar(st.igreja.logo).catch(() => null); pintar(); });
if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register('sw.js').catch(() => {});
