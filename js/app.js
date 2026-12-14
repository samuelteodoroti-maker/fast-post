import { desenhar, FORMATOS, ESTILOS } from './arte.js';
import { lerFrase, legenda, proximoDia, iso, MESES } from './texto.js';

const $ = (id) => document.getElementById(id);
const CHAVE = 'fast-post:1';
const PALETAS = [['#14365d', '#f5b83d'], ['#7a1230', '#f2c46d'], ['#0f5c4c', '#ffd166'], ['#4b2a7b', '#ff9f5a'], ['#c8102e', '#ffe3a3'], ['#1b1f24', '#e8c15a'], ['#f2c230', '#17212b'], ['#1f7fb8', '#fff0b8']];
const TONS = [['escuro', 'Escuro'], ['claro', 'Claro']];
const mes = MESES[new Date().getMonth()];

// Cada campo: [chave, rótulo, tipo, exemplo, ajuda]
const TIPOS = {
  culto: {
    nome: 'Culto',
    campos: [['titulo', 'Nome do culto ou evento', 'text'], ['data', 'Data', 'date'], ['hora', 'Horário', 'time'], ['pessoa', 'Quem ministra', 'text', 'Pr. João Silva'], ['tema', 'Tema (se tiver)', 'text'], ['local', 'Local (se não for na igreja)', 'text']],
    inicial: { titulo: 'Culto da família', data: proximoDia(0), hora: '18:00', pessoa: '', tema: '', local: '' },
  },
  versiculo: {
    nome: 'Versículo',
    campos: [['texto', 'Versículo', 'textarea', '', 'Copie da tradução que a sua igreja usa.'], ['referencia', 'Referência', 'text', 'Salmos 23:1']],
    inicial: { texto: 'O Senhor é o meu pastor; nada me faltará.', referencia: 'Salmos 23:1' },
  },
  aviso: {
    nome: 'Aviso',
    campos: [['titulo', 'Título', 'text'], ['texto', 'Mensagem', 'textarea'], ['data', 'Data (se tiver)', 'date'], ['hora', 'Horário (se tiver)', 'time'], ['local', 'Local (se tiver)', 'text']],
    inicial: { titulo: 'Campanha do agasalho', texto: 'Traga roupas e cobertores em bom estado na entrada do culto.', data: '', hora: '', local: '' },
  },
  aniversario: {
    nome: 'Aniversariantes',
    campos: [['titulo', 'Título', 'text'], ['lista', 'Aniversariantes, um por linha', 'textarea', '05 - Maria Souza', 'Escreva o dia, um traço e o nome. Cabem até 12.'], ['mensagem', 'Mensagem', 'text']],
    inicial: { titulo: `Aniversariantes de ${mes}`, lista: '05 - Maria\n12 - Carlos\n19 - Ana\n27 - Pedro', mensagem: 'Que Deus abençoe a sua vida!' },
  },
  agenda: {
    nome: 'Programação',
    campos: [['titulo', 'Título', 'text'], ['lista', 'Programação, uma atividade por linha', 'textarea', 'Domingo 18h - Culto da família', 'Escreva o dia e a hora, um traço e a atividade. Cabem até 12.']],
    inicial: { titulo: 'Programação da semana', lista: 'Domingo 9h - Escola bíblica\nDomingo 18h - Culto da família\nQuarta 19h30 - Culto de oração\nSábado 19h - Jovens' },
  },
};

const padrao = { tipo: 'culto', estilo: 'cartaz', formato: 'feed', tom: 'escuro', igreja: { nome: '', arroba: '', endereco: '', cor1: PALETAS[0][0], cor2: PALETAS[0][1], logo: '' } };
const st = ler();
let logo = null, foto = null, legendaManual = null;

function ler() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { /* começa do zero */ }
  const r = { ...padrao, ...s, igreja: { ...padrao.igreja, ...s.igreja }, campos: {} };
  if (!TIPOS[r.tipo]) r.tipo = padrao.tipo;
  if (!ESTILOS.some(([k]) => k === r.estilo)) r.estilo = padrao.estilo;
  if (!TONS.some(([k]) => k === r.tom)) r.tom = padrao.tom;
  if (!FORMATOS[r.formato]) r.formato = padrao.formato;
  for (const k in TIPOS) r.campos[k] = { ...TIPOS[k].inicial, ...s.campos?.[k] };
  // Data de culto que já passou volta para o próximo domingo.
  if (r.campos.culto.data && r.campos.culto.data < iso(new Date())) r.campos.culto.data = proximoDia(0);
  return r;
}
function guardar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(st)); return true; } catch { return false; }
}
let tAviso;
function avisar(t) {
  $('aviso').textContent = t; $('aviso').classList.add('on');
  clearTimeout(tAviso); tAviso = setTimeout(() => $('aviso').classList.remove('on'), 3200);
}

/* desenho */
const arte = (extra) => ({ tipo: st.tipo, campos: st.campos[st.tipo], estilo: st.estilo, formato: st.formato, tom: st.tom, igreja: st.igreja, logo, foto, foco: $('foco').value / 100, ...extra });
let tMini;
function pintar() {
  desenhar($('previa'), arte());
  clearTimeout(tMini);
  tMini = setTimeout(() => document.querySelectorAll('#estilos canvas').forEach((c) => desenhar(c, arte({ estilo: c.dataset.e, formato: 'feed' }), 240)), 120);
  if (legendaManual === null) $('legenda').value = legenda(st.tipo, st.campos[st.tipo], st.igreja);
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
  const def = TIPOS[st.tipo], val = st.campos[st.tipo];
  $('campos').replaceChildren(...def.campos.map(([k, rotulo, tipo, exemplo, ajuda]) => {
    const l = document.createElement('label');
    if (tipo === 'date' || tipo === 'time') l.className = 'meia';
    const i = document.createElement(tipo === 'textarea' ? 'textarea' : 'input');
    if (tipo === 'textarea') i.rows = k === 'lista' ? 5 : 3; else i.type = tipo;
    i.name = k; i.value = val[k] || ''; if (exemplo) i.placeholder = exemplo;
    i.maxLength = tipo === 'textarea' ? 600 : 90;
    i.oninput = () => { val[k] = i.value; mudou(); };
    l.append(rotulo, i);
    if (ajuda) { const s = document.createElement('small'); s.textContent = ajuda; l.append(s); }
    return l;
  }));
  $('rapido').hidden = !['culto', 'aviso'].includes(st.tipo);
}
function verFoto() {
  $('blocoFoto').hidden = st.estilo !== 'foto';
  $('tirarFoto').hidden = $('focoRotulo').hidden = !foto;
}
function verIgreja() {
  $('nomeIgreja').textContent = st.igreja.nome || 'Cadastrar igreja';
  const [a, b] = $('amostra').children; a.style.background = st.igreja.cor1; b.style.background = st.igreja.cor2;
}

botoes($('tipos'), Object.entries(TIPOS).map(([k, v]) => [k, v.nome]), st.tipo, (k) => { st.tipo = k; legendaManual = null; montarCampos(); mudou(); });
botoes($('formatos'), Object.entries(FORMATOS).map(([k, v]) => [k, v.nome]), st.formato, (k) => { st.formato = k; mudou(); });
botoes($('estilos'), ESTILOS, st.estilo, (k) => { st.estilo = k; verFoto(); mudou(); });
$('estilos').querySelectorAll('button').forEach((b) => { const c = document.createElement('canvas'); c.width = 240; c.height = 300; c.dataset.e = b.dataset.k; b.prepend(c); });

botoes($('tons'), TONS, st.tom, (k) => { st.tom = k; mudou(); });

$('campos').onsubmit = (e) => e.preventDefault();
$('rapido').onsubmit = (e) => {
  e.preventDefault();
  const r = lerFrase($('frase').value);
  if (!Object.keys(r).length) { avisar('Escreva, por exemplo: Culto de jovens, sábado, 19h30'); $('frase').focus(); return; }
  const c = st.campos[st.tipo];
  if (st.tipo === 'culto') Object.assign(c, { data: '', hora: '', pessoa: '', tema: '', local: '' }, r);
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

$('foto').onchange = async (e) => {
  const a = e.target.files[0]; if (!a) return;
  try { foto = await abrirImagem(a, 2200); $('foco').value = 50; verFoto(); pintar(); } catch { avisar('Não consegui abrir essa foto. Tente uma em JPG ou PNG.'); }
  e.target.value = '';
};
$('tirarFoto').onclick = () => { foto = null; verFoto(); pintar(); };
$('foco').oninput = pintar;

/* igreja */
const dlg = $('dlgIgreja'), fi = $('formIgreja').elements;
let logoNova = '', depois = null;
function verLogo() {
  $('logoPrev').replaceChildren(logoNova ? Object.assign(new Image(), { src: logoNova, alt: 'Logo da igreja' }) : 'Sem logo');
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
function abrirIgreja(aoSalvar = null) {
  depois = aoSalvar; $('erroIgreja').textContent = '';
  for (const k of ['nome', 'arroba', 'endereco', 'cor1', 'cor2']) fi[k].value = st.igreja[k];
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
  if (!nome) { $('erroIgreja').textContent = 'Escreva o nome da igreja.'; fi.nome.focus(); return; }
  const ar = fi.arroba.value.trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '').replace(/[/?].*$/, '').replace(/^@+/, '').replace(/\s/g, '');
  st.igreja = { nome, arroba: ar && `@${ar}`, endereco: fi.endereco.value.trim(), cor1: fi.cor1.value, cor2: fi.cor2.value, logo: logoNova };
  logo = logoNova ? await carregar(logoNova).catch(() => null) : null;
  const ok = guardar(); verIgreja(); pintar(); dlg.close();
  avisar(ok ? 'Igreja salva' : 'Igreja aplicada, mas o navegador não deixou salvar neste aparelho');
  const f = depois; depois = null; if (f) f();
};

/* saída */
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
function gerar(formato) {
  const c = document.createElement('canvas'); desenhar(c, arte({ formato }));
  const v = st.campos[st.tipo], nome = `${slug(v.titulo || v.referencia || '') || 'arte'}-${slug(FORMATOS[formato].nome)}.png`;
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
montarCampos(); verFoto(); verIgreja(); pintar();
Promise.all(['800 40px Archivo', '500 40px Archivo', '40px "League Gothic"', '40px "Young Serif"'].map((f) => document.fonts.load(f, 'Ação')))
  .catch(() => {})
  .then(async () => { if (st.igreja.logo) logo = await carregar(st.igreja.logo).catch(() => null); pintar(); });
if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register('sw.js').catch(() => {});
