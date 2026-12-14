// Desenha as artes em um canvas de 1080 px de largura. Cada estilo define fundo, caixa de texto e letras.
import { conteudo } from './texto.js';

export const FORMATOS = {
  feed: { nome: 'Feed', w: 1080, h: 1350, topo: 84, base: 76 },
  stories: { nome: 'Stories', w: 1080, h: 1920, topo: 250, base: 290 }, // áreas cobertas pelo Instagram
  quadrado: { nome: 'WhatsApp', w: 1080, h: 1080, topo: 70, base: 62 },
};
export const ESTILOS = [['cartaz', 'Cartaz'], ['foto', 'Foto'], ['metade', 'Metade'], ['arco', 'Arco'], ['vitral', 'Vitral']];
/** O vitral só combina com igreja. */
export const estilosDe = (nicho) => ESTILOS.filter(([k]) => k !== 'vitral' || nicho === 'igreja');
const ASSINATURA = 'feito no Fast Post';

/* cores */
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => '#' + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
export const mistura = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
const alfa = (h, a) => `rgba(${rgb(h).join(',')},${a})`;
const lum = (h) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const sobre = (fundo) => (contraste('#ffffff', fundo) >= 3.6 ? '#ffffff' : mistura(fundo, '#000000', 0.86));
const legivel = (cor, fundo, min = 3, reserva = sobre(fundo)) => (contraste(cor, fundo) >= min ? cor : reserva);
/** Fundo neutro tingido com a cor da igreja, com a letra que combina. */
function tons(cor1, tom) {
  const papel = mistura(cor1, '#ffffff', 0.9), noite = mistura(cor1, '#07080c', 0.8);
  return tom === 'claro' ? { fundo: papel, tinta: contraste(cor1, papel) > 5 ? cor1 : mistura(cor1, '#000000', 0.65) } : { fundo: noite, tinta: '#ffffff' };
}

/* letras */
const ARCHIVO = (peso) => (s) => `${peso} ${s}px "Archivo", sans-serif`;
const GOTICA = (s) => `400 ${s}px "League Gothic", sans-serif`;
const SERIFA = (s) => `400 ${s}px "Young Serif", serif`;

function quebrar(ctx, texto, larg) {
  const out = [];
  for (const par of String(texto).split('\n')) {
    let l = '';
    for (const p of par.split(/\s+/).filter(Boolean)) {
      const t = l ? `${l} ${p}` : p;
      if (l && ctx.measureText(t).width > larg) { out.push(l); l = p; } else l = t;
    }
    if (l) out.push(l);
  }
  return out;
}
function equilibrar(ctx, texto, larg, n) {
  if (n < 2) return quebrar(ctx, texto, larg);
  let a = larg * 0.45, b = larg;
  for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (quebrar(ctx, texto, m).length > n) a = m; else b = m; }
  return quebrar(ctx, texto, b);
}
const cabe = (ctx, ls, w) => ls.every((l) => ctx.measureText(l).width <= w + 0.5);

/** Maior tamanho de letra que cabe na caixa. Se nem o menor couber, corta com reticências. */
function ajustar(ctx, texto, { fonte, max, min, lh = 1.1, linhas = 99, w, h = 1e9, equilibrio = false, semSolta = false }) {
  for (let s = max; s >= min; s -= Math.max(1, s * 0.03)) {
    ctx.font = fonte(s);
    const ls = quebrar(ctx, texto, w);
    if (ls.length <= linhas && ls.length * s * lh <= h && cabe(ctx, ls, w) && !(semSolta && s > max * 0.5 && ls.length > 1 && ls.some((l) => l.length <= 3))) return { s, lh, fonte, ls: equilibrio ? equilibrar(ctx, texto, w, ls.length) : ls };
  }
  ctx.font = fonte(min);
  const todas = quebrar(ctx, texto, w);
  const n = Math.max(1, Math.min(linhas, Math.floor(h / (min * lh)) || 1));
  let ls = todas.slice(0, n).map((l) => encurtar(ctx, l, w));
  if (todas.length > n) ls[n - 1] = encurtar(ctx, ls[n - 1].replace(/…$/, '') + '…', w);
  return { s: min, lh, fonte, ls };
}
function encurtar(ctx, l, w) {
  if (ctx.measureText(l).width <= w) return l;
  while (l.length > 1 && ctx.measureText(l + '…').width > w) l = l.slice(0, -1);
  return l.replace(/…$/, '') + '…';
}
const altura = (b) => b.ls.length * b.s * b.lh;
function escrever(ctx, b, x, y, w, cor, al = 'left') {
  ctx.font = b.fonte(b.s); ctx.fillStyle = cor; ctx.textAlign = al; ctx.textBaseline = 'alphabetic';
  const px = al === 'center' ? x + w / 2 : x;
  b.ls.forEach((l, i) => ctx.fillText(l, px, y + (i + 0.5) * b.s * b.lh + b.s * 0.35));
  return y + altura(b);
}

/* peças comuns */
function cobrir(ctx, img, x, y, w, h, foco = 0.5) {
  const e = Math.max(w / img.width, h / img.height), iw = img.width * e, ih = img.height * e;
  ctx.drawImage(img, x - (iw - w) * foco, y - (ih - h) * foco, iw, ih);
}
function selo(ctx, logo, cx, cy, r) {
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  const e = (r * 1.38) / Math.hypot(logo.width, logo.height) * 1.36;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
  ctx.drawImage(logo, cx - (logo.width * e) / 2, cy - (logo.height * e) / 2, logo.width * e, logo.height * e);
  ctx.restore();
}
function cabecalho(ctx, p, x, y, w, cor) {
  let tx = x;
  if (p.logo) { selo(ctx, p.logo, x + 46, y + 46, 46); tx += 114; }
  const b = ajustar(ctx, p.igreja.nome, { fonte: ARCHIVO(700), max: 36, min: 24, linhas: 2, w: w - (tx - x) });
  escrever(ctx, b, tx, p.logo ? y + 46 - altura(b) / 2 : y, w, cor);
  return y + (p.logo ? 92 : altura(b));
}
function rodape(ctx, p, x, yBase, w, cor, al = 'left') {
  // Desenha de baixo para cima e devolve o topo ocupado.
  let y = yBase;
  const txt = [p.igreja.arroba, ASSINATURA].filter(Boolean).join('   ·   ');
  const a = ajustar(ctx, txt, { fonte: ARCHIVO(500), max: 24, min: 18, linhas: 1, w });
  y -= altura(a); ctx.globalAlpha = 0.78; escrever(ctx, a, x, y, w, cor, al); ctx.globalAlpha = 1;
  const contato = [!p.temLocal && p.igreja.endereco, p.igreja.fone && `WhatsApp ${p.igreja.fone}`].filter(Boolean).join('   ·   ');
  if (contato && !['versiculo', 'aniversario'].includes(p.tipo)) {
    const b = ajustar(ctx, contato, { fonte: ARCHIVO(500), max: 28, min: 21, linhas: 2, w, lh: 1.2 });
    y -= altura(b) + 8; escrever(ctx, b, x, y, w, cor, al);
  }
  return y;
}

/** Data, hora e demais informações. Mede antes de desenhar. */
function blocoFatos(ctx, p, w, e, k = 1) {
  const { quando, hora, fatos } = p.c, blocos = [];
  const meio = e.al === 'center';
  if (hora || quando) {
    const bh = hora && ajustar(ctx, hora, { fonte: e.fonteHora, max: e.maxHora * k, min: 56, lh: 0.95, linhas: 1, w: w * (p.c.valor ? (quando ? 0.66 : 1) : 0.5) });
    ctx.font = bh ? bh.fonte(bh.s) : ''; const lw = bh ? ctx.measureText(bh.ls[0]).width : 0;
    const vao = bh ? 34 : 0;
    const bq = quando && ajustar(ctx, (p.c.valor ? quando.replace(',', '') : quando.replace(', ', ',\n')), { fonte: ARCHIVO(700), max: 46 * k, min: 27, linhas: 2, lh: 1.12, w: w - lw - vao });
    const risco = p.c.valor && bq;
    let qw = 0; if (bq) { ctx.font = bq.fonte(bq.s); qw = Math.max(...bq.ls.map((l) => ctx.measureText(l).width)); }
    const h = Math.max(bh ? altura(bh) : 0, bq ? altura(bq) : 0);
    blocos.push({ h, d: (x, y) => {
      const ini = meio ? x + (w - lw - (bq ? vao + qw : 0)) / 2 : x;
      if (bh) escrever(ctx, bh, ini, y + (h - altura(bh)) / 2, lw, e.corHora);
      if (bq) escrever(ctx, bq, ini + lw + vao, y + (h - altura(bq)) / 2, qw, e.cor);
      if (risco) { // risca o preço antigo
        ctx.font = bq.fonte(bq.s); const l = bq.ls.length - 1, ry = y + (h - altura(bq)) / 2 + (l + 0.5) * bq.s * bq.lh + bq.s * 0.03;
        ctx.fillRect(ini + lw + vao - 4, ry, ctx.measureText(bq.ls[l]).width + 8, Math.max(3, bq.s * 0.08));
      }
    } });
  }
  for (const f of (fatos || []).filter(Boolean)) {
    const b = ajustar(ctx, f, { fonte: ARCHIVO(500), max: 38 * k, min: 25, linhas: 2, lh: 1.2, w, equilibrio: meio });
    blocos.push({ h: altura(b), d: (x, y) => escrever(ctx, b, x, y, w, e.cor, e.al) });
  }
  return { h: blocos.reduce((s, b) => s + b.h, 0) + Math.max(0, blocos.length - 1) * 16, d: (x, y) => blocos.forEach((b) => { b.d(x, y); y += b.h + 16; }) };
}
function blocoLista(ctx, p, w, hMax, e) {
  const itens = p.c.lista;
  if (!itens.length) return { h: 0, d() {} };
  const uma = medirLista(ctx, p, itens, w, hMax, e, 1);
  if (itens.length < 7) return uma;
  const duas = medirLista(ctx, p, itens, w, hMax, e, 2);
  return duas.s > uma.s * 1.12 ? duas : uma;
}
function medirLista(ctx, p, itens, wTotal, hMax, e, cols) {
  const n = Math.ceil(itens.length / cols), vao = cols > 1 ? 44 : 0, w = (wTotal - vao) / cols;
  const tab = p.c.tabela, meio = e.al === 'center' && cols === 1 && !tab, rotulo = itens.some((i) => i.a);
  const larg = (peso, s, t) => { ctx.font = ARCHIVO(peso)(s); return ctx.measureText(t).width; };
  let s = Math.min(n <= 5 ? 58 : 50, hMax / n / 1.45), wa = 0;
  for (; s > 22; s -= 1) {
    wa = rotulo && !meio ? Math.min(w * (tab ? 0.72 : 0.44), Math.max(...itens.map((i) => larg(700, s, i.a))) + s * 0.6) : 0;
    if (itens.every((i) => (meio ? larg(700, s, [i.a, i.b].filter(Boolean).join('  ')) <= w : (!i.a || larg(700, s, i.a) <= wa - s * 0.3) && larg(i.a && !tab ? 500 : 700, s, i.b) <= w - wa))) break;
  }
  const linha = Math.min(s * 1.75, hMax / n);
  const item = (it, x, my) => {
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.font = ARCHIVO(700)(s);
    if (meio) {
      const t = encurtar(ctx, [it.a, it.b].filter(Boolean).join('  '), w), ini = x + (w - ctx.measureText(t).width) / 2;
      const comA = it.a && t.startsWith(it.a), la = comA ? ctx.measureText(it.a + '  ').width : 0;
      if (comA) { ctx.fillStyle = e.corHora; ctx.fillText(it.a, ini, my); }
      ctx.fillStyle = e.cor; ctx.fillText(comA ? t.slice(it.a.length + 2) : t, ini + la, my);
      return;
    }
    if (it.a) { ctx.fillStyle = tab ? e.cor : e.corHora; ctx.fillText(encurtar(ctx, it.a, wa - s * 0.3), x, my); }
    ctx.font = ARCHIVO(it.a && !tab ? 500 : 700)(s); ctx.fillStyle = tab && it.a ? e.corHora : e.cor;
    const tb = encurtar(ctx, it.b, it.a ? w - wa : w);
    ctx.fillText(tb, tab && it.a ? x + w - ctx.measureText(tb).width : x + (it.a || !tab ? wa : 0), my);
  };
  return { s, h: linha * n, d: (x, y) => itens.forEach((it, i) => {
    const l = i % n, cx = x + Math.floor(i / n) * (w + vao);
    if (l && !meio) { ctx.fillStyle = e.cor; ctx.globalAlpha = 0.25; ctx.fillRect(cx, y + linha * l - 1, w, 2); ctx.globalAlpha = 1; }
    item(it, cx, y + linha * (l + 0.5) + s * 0.35);
  }) };
}

/** Título, apoio, lista e fatos empilhados dentro de uma caixa. */
function empilhar(ctx, p, cx, e) {
  const { x, y, w, h } = cx, c = p.c, vao = e.vao ?? 34;
  let fatos, sub, usados, resto;
  const temLista = c.lista.length > 0;
  const lista = blocoLista(ctx, p, w, h * 0.62, e);
  for (let k = 1; k >= 0.55; k -= 0.09) {
    fatos = e.semFatos ? { h: 0, d() {} } : blocoFatos(ctx, p, w, e, k);
    sub = c.sub && ajustar(ctx, c.sub, { fonte: c.citacao ? ARCHIVO(700) : e.fonteSub ?? ARCHIVO(500), max: (c.citacao ? 44 : 46) * k, min: 26, linhas: p.tipo === 'aviso' ? 7 : 3, lh: 1.24, w, h: h * 0.32, equilibrio: e.al === 'center' });
    usados = [sub && altura(sub), temLista && lista.h, fatos.h].filter(Boolean);
    resto = h - usados.reduce((s, v) => s + v + vao, 0);
    if (resto >= h * (temLista ? 0.18 : 0.34)) break;
  }
  const tit = ajustar(ctx, e.caixaAlta ? (c.titulo || '').toUpperCase() : c.titulo || '', {
    fonte: c.citacao ? e.fonteCitacao ?? e.fonteTitulo : e.fonteTitulo, max: c.citacao ? Math.min(e.maxTitulo, e.maxCitacao ?? 120) : temLista ? Math.min(e.maxTitulo, e.maxTituloLista ?? e.maxTitulo) : e.maxTitulo,
    min: 34, lh: c.citacao ? e.lhCitacao ?? e.lhTitulo : e.lhTitulo, w, h: Math.max(60, resto), semSolta: true, equilibrio: e.al === 'center',
  });
  const total = altura(tit) + usados.reduce((s, v) => s + v + vao, 0);
  let cy = e.valign === 'base' ? y + h - total : e.valign === 'topo' ? y : y + (h - total) / 2;
  cy = escrever(ctx, tit, x, cy, w, e.corTitulo, e.al) + vao;
  if (sub) cy = escrever(ctx, sub, x, cy, w, c.citacao ? e.corHora : e.cor, e.al) + vao;
  if (temLista) { lista.d(x, cy); cy += lista.h + vao; }
  // No cartaz os fatos ficam presos no pé da caixa; nos outros seguem o texto.
  if (fatos.h) fatos.d(x, e.valign === 'topo' ? y + h - fatos.h : cy);
  return cy;
}

/** Ladrilhos de quartos de círculo nas cores da marca, sempre no mesmo desenho. */
function mosaico(ctx, w, h, cores) {
  const n = 5, t = w / n;
  for (let l = 0; l * t < h; l++) for (let c = 0; c < n; c++) {
    const k = (c * 7 + l * 5 + c * l * 3) % 12, x = c * t, y = l * t, q = k % 4;
    ctx.fillStyle = cores[(k + l) % cores.length]; ctx.fillRect(x, y, t + 1, t + 1);
    ctx.fillStyle = cores[(k + l + 2) % cores.length]; ctx.beginPath();
    if (k % 3 === 0) ctx.arc(x + t / 2, y + t / 2, t * 0.36, 0, 7);
    else { const cx = x + (q % 2 ? t : 0), cy = y + (q > 1 ? t : 0); ctx.moveTo(cx, cy); ctx.arc(cx, cy, t, [0, Math.PI / 2, -Math.PI / 2, Math.PI][q], [0, Math.PI / 2, -Math.PI / 2, Math.PI][q] + Math.PI / 2); }
    ctx.fill();
  }
}

/* estilos */
const estilos = {
  cartaz(ctx, p, f) {
    const { cor1, cor2 } = p.igreja, corClara = lum(cor1) > 0.4;
    const { fundo, tinta } = corClara === (p.tom === 'claro') ? { fundo: cor1, tinta: sobre(cor1) } : tons(cor1, p.tom);
    const dest = legivel(cor2, fundo, 3, tinta);
    ctx.fillStyle = fundo; ctx.fillRect(0, 0, f.w, f.h);
    const x = 80, w = f.w - 160;
    const y = cabecalho(ctx, p, x, f.topo, w, tinta) + 34;
    const pe = rodape(ctx, p, x, f.h - f.base, w, tinta) - 26;
    ctx.fillStyle = dest; ctx.fillRect(x, y, w, 10); ctx.fillRect(x, pe, w, 4);
    empilhar(ctx, p, { x, y: y + 40, w, h: pe - y - 76 }, {
      fonteTitulo: GOTICA, maxTitulo: 430, maxTituloLista: 230, lhTitulo: 0.97, caixaAlta: true, corTitulo: tinta, cor: tinta, corHora: dest,
      fonteHora: GOTICA, maxHora: 170, al: 'left', valign: 'topo', fonteCitacao: GOTICA, maxCitacao: 190, lhCitacao: 1,
    });
  },
  foto(ctx, p, f) {
    const { fundo: esc, tinta } = tons(p.igreja.cor1, p.tom), dest = legivel(p.igreja.cor2, esc, 3.5, tinta);
    if (p.foto) cobrir(ctx, p.foto, 0, 0, f.w, f.h, p.foco);
    else {
      const g = ctx.createLinearGradient(0, 0, 0, f.h); g.addColorStop(0, mistura(p.igreja.cor1, '#ffffff', 0.12)); g.addColorStop(1, esc);
      ctx.fillStyle = g; ctx.fillRect(0, 0, f.w, f.h);
      [[-0.1, 0.16], [0.24, 0.12], [0.5, 0.2], [0.86, 0.14]].forEach(([a, l], i) => {
        const r = ctx.createLinearGradient(0, 0, 0, f.h * 0.75); const k = i % 2 ? p.igreja.cor2 : '#ffffff';
        r.addColorStop(0, alfa(k, 0.34)); r.addColorStop(1, alfa(k, 0));
        ctx.fillStyle = r; ctx.beginPath(); ctx.moveTo(f.w * 0.62, -120); ctx.lineTo(f.w * 0.66, -120); ctx.lineTo(f.w * (a + l + 0.1), f.h * 0.75); ctx.lineTo(f.w * a, f.h * 0.75); ctx.fill();
      });
    }
    const t = ctx.createLinearGradient(0, 0, 0, f.topo + 190); t.addColorStop(0, alfa(esc, 0.8)); t.addColorStop(1, alfa(esc, 0));
    ctx.fillStyle = t; ctx.fillRect(0, 0, f.w, f.topo + 190);
    const ini = p.c.lista.length || p.c.citacao ? 0.05 : 0.22;
    const g = ctx.createLinearGradient(0, f.h * ini, 0, f.h); g.addColorStop(0, alfa(esc, 0)); g.addColorStop(0.42, alfa(esc, 0.78)); g.addColorStop(0.75, alfa(esc, 0.94)); g.addColorStop(1, esc);
    ctx.fillStyle = g; ctx.fillRect(0, 0, f.w, f.h);
    const x = 80, w = f.w - 160, topo = cabecalho(ctx, p, x, f.topo, w, tinta) + 40;
    const pe = rodape(ctx, p, x, f.h - f.base, w, tinta) - 38;
    const y = Math.max(topo, f.h * (p.c.lista.length || p.c.citacao ? 0.22 : 0.36));
    empilhar(ctx, p, { x, y, w, h: pe - y }, {
      fonteTitulo: ARCHIVO(800), maxTitulo: 138, maxTituloLista: 100, lhTitulo: 1.02, corTitulo: tinta, cor: tinta, corHora: dest,
      fonteHora: ARCHIVO(800), maxHora: 104, al: 'left', valign: 'base', maxCitacao: 96, lhCitacao: 1.12,
    });
  },
  arco(ctx, p, f) {
    const { cor1, cor2 } = p.igreja, tinta = sobre(cor1), { fundo: papel, tinta: texto } = tons(cor1, p.tom);
    ctx.fillStyle = papel; ctx.fillRect(0, 0, f.w, f.h);
    const comFatos = p.c.hora || p.c.quando || p.c.fatos.some(Boolean);
    const st = { fonteTitulo: SERIFA, maxTitulo: 130, maxTituloLista: 88, lhTitulo: 1.08, corTitulo: tinta, cor: tinta, corHora: legivel(cor2, cor1), fonteHora: SERIFA, maxHora: 116, al: 'center', valign: 'meio', maxCitacao: 84, lhCitacao: 1.22 };
    const pe = rodape(ctx, p, 80, f.h - f.base, f.w - 160, texto, 'center') - 34;
    const fora = { ...st, cor: texto, corHora: legivel(cor2, papel, 3.5, texto) };
    let ft = { h: 0, d() {} };
    for (let k = 1; comFatos && k >= 0.55; k -= 0.09) { ft = blocoFatos(ctx, p, f.w - 160, fora, k); if (ft.h <= f.h * 0.22) break; }
    const m = 96, w = f.w - m * 2, r = w / 2, y0 = f.topo - 14, y1 = pe - (ft.h ? ft.h + 36 : 0);
    const ry = Math.min(r, (y1 - y0) * 0.46);
    const arco = (g) => { ctx.beginPath(); ctx.moveTo(m - g, y1 + g); ctx.lineTo(m - g, y0 + ry); ctx.ellipse(m + r, y0 + ry, r + g, ry + g, 0, Math.PI, 0); ctx.lineTo(m + w + g, y1 + g); ctx.closePath(); };
    ctx.fillStyle = cor1; arco(0); ctx.fill();
    ctx.strokeStyle = legivel(cor2, cor1, 1.6); ctx.lineWidth = 5; arco(-20); ctx.stroke();
    let y = y0 + (f.h < 1200 ? 46 : 78);
    if (p.logo) { selo(ctx, p.logo, f.w / 2, y + 50, 50); y += 118; }
    const b = ajustar(ctx, p.igreja.nome, { fonte: ARCHIVO(700), max: 32, min: 22, linhas: 2, w: p.logo ? 560 : 430, equilibrio: true });
    y = Math.max(escrever(ctx, b, m, y, w, tinta, 'center') + 22, y0 + ry * 0.46);
    empilhar(ctx, p, { x: m + 74, y, w: w - 148, h: y1 - 54 - y }, { ...st, semFatos: true });
    if (ft.h) ft.d(80, y1 + 36);
  },
  metade(ctx, p, f) { estilos.vitral(ctx, p, f, true); },
  vitral(ctx, p, f, metade = false) {
    const { cor1, cor2 } = p.igreja, esc = tons(cor1, 'escuro').fundo, { fundo, tinta } = tons(cor1, p.tom);
    const letras = [p.c.titulo, p.c.sub, ...p.c.fatos].join('').length;
    const denso = p.c.lista.length > 0 || p.c.citacao || letras > 110, quad = f.h < 1200;
    ctx.fillStyle = fundo; ctx.fillRect(0, 0, f.w, f.h);
    const alt = f.h * (denso && quad ? 0.22 : denso ? 0.3 : quad ? 0.36 : 0.44);
    const vidros = [cor1, mistura(cor1, '#ffffff', 0.28), cor2, mistura(cor1, '#000000', 0.3), mistura(cor2, '#ffffff', 0.4), mistura(cor1, cor2, 0.45), mistura(cor1, '#ffffff', 0.55)];
    const X = f.w / 2, Y = alt * 0.5, R = f.w * 0.64;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, f.w, alt); ctx.clip();
    if (metade && p.foto) cobrir(ctx, p.foto, 0, 0, f.w, alt, p.foco);
    else if (metade) mosaico(ctx, f.w, alt, vidros);
    else {
    ctx.lineWidth = 8; ctx.strokeStyle = esc; ctx.lineJoin = 'round';
    const aneis = [[0.17, 0.4, 12, 2], [0.4, 0.5, 24, 3], [0.5, 0.82, 12, 1], [0.82, 0.94, 36, 4], [0.94, 1.5, 24, 5]];
    for (const [a, b, n, k] of aneis) for (let i = 0; i < n; i++) {
      const t0 = ((i - 0.5) / n) * Math.PI * 2 - Math.PI / 2, t1 = ((i + 0.5) / n) * Math.PI * 2 - Math.PI / 2;
      ctx.fillStyle = vidros[(i % 2 ? k * 3 + 1 : k + (i % 4 ? 0 : 2)) % vidros.length];
      ctx.beginPath(); ctx.arc(X, Y, R * b, t0, t1); ctx.arc(X, Y, R * a, t1, t0, true); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (n === 12) { const tm = (t0 + t1) / 2, rm = R * (a + b) / 2 + R * 0.03; ctx.fillStyle = vidros[(k + 4 + (i % 2)) % vidros.length]; ctx.beginPath(); ctx.arc(X + Math.cos(tm) * rm, Y + Math.sin(tm) * rm, R * (b - a) * 0.27, 0, 7); ctx.fill(); ctx.stroke(); }
    }
    ctx.fillStyle = vidros[4]; ctx.beginPath(); ctx.arc(X, Y, R * 0.17, 0, 7); ctx.fill(); ctx.stroke();
    const luz = ctx.createRadialGradient(X, Y, 0, X, Y, R); luz.addColorStop(0, 'rgba(255,255,255,.30)'); luz.addColorStop(0.5, 'rgba(255,255,255,0)'); luz.addColorStop(1, alfa(esc, 0.6));
    ctx.fillStyle = luz; ctx.fillRect(0, 0, f.w, alt);
    }
    ctx.restore();
    if (p.logo && !metade) selo(ctx, p.logo, X, Y, R * 0.15);
    ctx.fillStyle = cor2; ctx.fillRect(0, alt, f.w, 10);
    const x = 80, w = f.w - 160, dest = legivel(cor2, fundo, 3.5, tinta);
    let y;
    if (metade && p.logo) y = cabecalho(ctx, p, x, alt + 44, w, tinta) + 26;
    else { const b = ajustar(ctx, p.igreja.nome, { fonte: ARCHIVO(700), max: 34, min: 24, linhas: 1, w }); y = escrever(ctx, b, x, alt + 46, w, dest) + 22; }
    const pe = rodape(ctx, p, x, f.h - f.base, w, tinta) - 32;
    empilhar(ctx, p, { x, y, w, h: pe - y }, {
      fonteTitulo: metade ? ARCHIVO(800) : SERIFA, maxTitulo: 128, maxTituloLista: 92, lhTitulo: 1.06, corTitulo: tinta, cor: tinta, corHora: dest,
      fonteHora: metade ? ARCHIVO(800) : SERIFA, maxHora: 108, al: 'left', valign: 'meio', maxCitacao: 84, lhCitacao: 1.2, vao: 28,
    });
  },
};

/** igreja: {nome, arroba, endereco, cor1, cor2}; logo e foto: imagens já carregadas ou null. */
export function desenhar(canvas, { tipo, campos, estilo, formato, igreja, logo = null, foto = null, foco = 0.5, tom = 'escuro' }, largura = 1080) {
  const f = FORMATOS[formato], e = largura / f.w;
  canvas.width = largura; canvas.height = Math.round(f.h * e);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.setTransform(e, 0, 0, e, 0, 0);
  estilos[estilo](ctx, { tipo, c: conteudo(tipo, campos), igreja: { ...igreja, nome: igreja.nome || 'Seu nome aqui' }, logo, foto, foco, tom, temLocal: !!campos.local }, f);
}
