// Datas, horários, leitura da frase rápida e legendas. Sem DOM, para poder testar no Node.
const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const semAcento = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const maiuscula = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const deIso = (s) => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };

export function dataExtensa(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return '';
  const d = deIso(s);
  return `${maiuscula(DIAS[d.getDay()])}, ${d.getDate() === 1 ? '1º' : d.getDate()} de ${MESES[d.getMonth()]}`;
}
export function horaCurta(s) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s || '');
  return m ? `${Number(m[1])}h${m[2] === '00' ? '' : m[2]}` : '';
}
export function proximoDia(indice, hoje = new Date()) {
  const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  d.setDate(d.getDate() + ((indice - d.getDay() + 7) % 7));
  return iso(d);
}

function acharData(t, hoje) {
  let m = /\b(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*\/\s*(\d{2,4}))?\b/.exec(t);
  let dia, mes, ano;
  if (m) { dia = +m[1]; mes = +m[2] - 1; ano = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : null; }
  else {
    m = /\b(\d{1,2})[ºo]?\s+de\s+([a-z]+)\b/.exec(t);
    const i = m ? MESES.findIndex((x) => semAcento(x) === m[2]) : -1;
    if (i >= 0) { dia = +m[1]; mes = i; ano = null; } else m = null;
  }
  if (m) {
    const base = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    let d = new Date(ano ?? base.getFullYear(), mes, dia);
    if (d.getMonth() !== mes || d.getDate() !== dia) return null;
    if (ano === null && d < base) d = new Date(base.getFullYear() + 1, mes, dia);
    return iso(d);
  }
  if (/\bhoje\b/.test(t)) return iso(hoje);
  if (/\bamanha\b/.test(t)) return iso(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 1));
  const k = /\b(domingo|segunda|terca|quarta|quinta|sexta|sabado)(-feira| feira)?\b/.exec(t);
  return k ? proximoDia(['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'].indexOf(k[1]), hoje) : null;
}
const RE_HORA = /\b([01]?\d|2[0-3])\s*(?:h(?:oras?)?\s*([0-5]\d)?|:\s*([0-5]\d)(?:\s*h)?)(?![a-z0-9])/;
const RE_PESSOA = /^(?:com\s+(?:o\s+|a\s+)?)?(?:pregador(?:a)?|prega[cç][aã]o(?:\s+d[eoa])?|ministra[cç][aã]o(?:\s+d[eoa])?|preletor(?:a)?)\s*:?\s+(.+)$/i;
const RE_TITULO_PESSOA = /^(?:com\s+(?:o\s+|a\s+)?)?((?:pr|pra|pastor|pastora|mission[aá]ri[oa]|bispo|bispa|ap[oó]stolo|di[aá]cono|ev|evangelista|rev|reverendo|irm[aã]o?)\.?\s+.+)$/i;

/** "Culto de jovens, sábado, 19h30, pregador João" → campos do formulário */
export function lerFrase(frase, hoje = new Date()) {
  const r = {};
  const sobra = [];
  for (let parte of frase.split(/[,;\n]+/).map((p) => p.trim()).filter(Boolean)) {
    const n = semAcento(parte);
    const d = acharData(n, hoje);
    const h = RE_HORA.exec(n);
    if (d && !r.data) r.data = d;
    if (h && !r.hora) r.hora = `${h[1].padStart(2, '0')}:${h[2] || h[3] || '00'}`;
    let m;
    if ((m = RE_PESSOA.exec(parte))) { r.pessoa = m[1].trim(); continue; }
    if (r.titulo !== undefined || sobra.length) {
      if ((m = RE_TITULO_PESSOA.exec(parte)) || (m = /^com\s+(.+)$/i.exec(parte))) { r.pessoa = m[1].trim(); continue; }
    }
    if ((m = /^tema\s*:?\s+(.+)$/i.exec(parte))) { r.tema = m[1].replace(/^["“]|["”]$/g, ''); continue; }
    if ((m = /^(?:local|endere[cç]o)\s*:?\s+(.+)$/i.exec(parte)) || (m = /^(?:na|no)\s+(.+)$/i.exec(parte))) {
      if (!d) { r.local = maiuscula(m[1]); continue; }
    }
    if (d || h) {
      // Tira data e hora do trecho; o que sobrar ainda pode ser o título ("Culto da família domingo 18h").
      parte = parte
        .replace(/\b\d{1,2}\s*\/\s*\d{1,2}(\s*\/\s*\d{2,4})?/g, ' ')
        .replace(/\b\d{1,2}[ºo]?\s+de\s+(janeiro|fevereiro|mar[cç]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)/gi, ' ')
        .replace(/\b([01]?\d|2[0-3])\s*(h(oras?)?\s*([0-5]\d)?|:\s*[0-5]\d(\s*h)?)(?![a-z0-9])/gi, ' ')
        .replace(/(^|\s)(domingo|segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|hoje|amanh[aã])(-feira| feira)?(?=\s|$)/gi, ' ')
        .replace(/\s+/g, ' ').trim();
      let antes; do { antes = parte; parte = parte.replace(/(^|\s)(dia|no|na|às|as|ao|à|de|do|e|este|esta|neste|nesta|próximo|próxima)$/i, '').replace(/^(dia|no|na|às|as|neste|nesta|próximo|próxima)(\s|$)/i, '').trim(); } while (parte !== antes);
      if (!parte) continue;
    }
    if (r.titulo === undefined) r.titulo = maiuscula(parte); else sobra.push(maiuscula(parte));
  }
  if (sobra.length && !r.tema) r.tema = sobra.join(', ');
  return r;
}

/** "60" → "R$ 60"; "49,9" → "R$ 49,90"; "30%" → "30% OFF"; outro texto fica como está */
export function preco(s) {
  const t = (s || '').trim();
  let m = /^(?:r\$\s*)?(\d{1,3}(?:\.\d{3})+|\d+)(?:[,.](\d{1,2}))?(?:\s*reais)?$/i.exec(t);
  if (m) return `R$ ${m[1].replace(/\./g, '').replace(/\B(?=(\d{3})+$)/g, '.')}${m[2] ? ',' + m[2].padEnd(2, '0') : ''}`;
  m = /^(\d{1,3})\s*%(?:\s*(?:off|de desconto))?$/i.exec(t);
  return m ? `${m[1]}% OFF` : t;
}

/** "Corte e barba, de 80 por 60, até sábado" → campos da promoção */
export function lerPromocao(frase, hoje = new Date()) {
  const r = {}, sobra = [], V = '((?:\\d{1,3}(?:\\.\\d{3})+|\\d+)(?:,\\d{1,2})?)', C = '(?:r\\$\\s*)?';
  const deJa = new RegExp(`(^|\\s)de\\s+${C}${V}\\s*(?:reais\\s+)?por\\s+(?:apenas\\s+|só\\s+)?${C}${V}(?:\\s*reais)?(?=\\s|$)`, 'i');
  const so = new RegExp(`(^|\\s)(?:(?:por|a)\\s+(?:apenas\\s+|só\\s+)?${C}${V}(?:\\s*reais)?|r\\$\\s*${V})(?=\\s|$)`, 'i');
  for (let parte of frase.split(/[;\n]+|,(?!\d{1,2}(?!\d|\s*[/h:%]))/).map((p) => p.trim()).filter(Boolean)) {
    let m;
    if (!r.data && (m = /(^|\s)(?:v[aá]lido\s+)?(?:s[oó]\s+)?at[eé]\s+(.+)$/i.exec(parte))) {
      const d = acharData(semAcento(m[2]), hoje);
      if (d) { r.data = d; parte = parte.slice(0, m.index).trim(); }
    }
    if ((m = deJa.exec(parte))) { r.precoAntes = m[2]; r.preco = m[3]; parte = parte.replace(deJa, ' '); }
    else if (!r.preco && (m = so.exec(parte))) { r.preco = m[2] || m[3]; parte = parte.replace(so, ' '); }
    else if (!r.preco && (m = /(^|\s)(?:com\s+)?(\d{1,3})\s*%(?:\s*(?:off|de desconto))?/i.exec(parte))) { r.preco = `${m[2]}%`; parte = parte.replace(m[0], ' '); }
    parte = parte.replace(/\s+/g, ' ').trim();
    if (!parte) continue;
    if (r.titulo === undefined) r.titulo = maiuscula(parte); else sobra.push(maiuscula(parte));
  }
  if (sobra.length) r.texto = sobra.join(', ');
  return r;
}

/** Uma linha por item. "Domingo 18h - Culto da família" → { a, b } */
export function lerLista(texto) {
  return (texto || '').split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 12).map((l) => {
    const m = /^(.+?)\s*(?:\s[-–—]\s|:\s)\s*(.+)$/.exec(l);
    return m ? { a: m[1], b: m[2] } : { a: '', b: l };
  });
}

/** Junta os campos de cada tipo em um formato único, que todos os estilos sabem desenhar. */
export function conteudo(tipo, c) {
  const quando = dataExtensa(c.data), hora = horaCurta(c.hora);
  switch (tipo) {
    case 'versiculo': return { titulo: c.texto ? `“${c.texto.replace(/^["“]|["”]$/g, '')}”` : '', sub: c.referencia, citacao: true, lista: [], fatos: [] };
    case 'aviso': return { titulo: c.titulo, sub: c.texto, lista: [], quando, hora, fatos: [c.local] };
    case 'aniversario': return { titulo: c.titulo, sub: c.mensagem, lista: lerLista(c.lista), fatos: [] };
    case 'agenda': return { titulo: c.titulo, sub: '', lista: lerLista(c.lista), fatos: [] };
    case 'tabela': return { titulo: c.titulo, sub: '', lista: lerLista(c.lista), tabela: true, fatos: [] };
    case 'promocao': return { titulo: c.titulo, sub: c.texto, lista: [], hora: preco(c.preco), quando: c.precoAntes ? `Antes,\n${preco(c.precoAntes)}` : '', valor: true, fatos: [quando && `Válido até ${quando.toLowerCase()}`] };
    default: return { titulo: c.titulo, sub: c.tema, lista: [], quando, hora, fatos: [c.pessoa && `Com ${c.pessoa}`, c.local] };
  }
}

export function legenda(tipo, c, igreja, nicho = { hashtag: 'igreja', convite: 'Esperamos por você!' }) {
  const ehIgreja = nicho.hashtag === 'igreja';
  const x = conteudo(tipo, c);
  const l = [];
  const itens = x.lista.map((i) => (i.a ? `• ${i.a}: ${i.b}` : `• ${i.b}`));
  if (tipo === 'versiculo') l.push(x.titulo, c.referencia || '', '', 'Marque alguém que precisa ler isso hoje.');
  else if (tipo === 'promocao') l.push(`${c.titulo || 'Promoção'} 🔥`, '', [x.hora && `${c.precoAntes ? `De ${preco(c.precoAntes)} por ` : ''}${x.hora}`, c.texto].filter(Boolean).join('\n'), x.fatos[0] ? `⏰ ${x.fatos[0]}` : '', '', nicho.convite);
  else if (tipo === 'tabela') l.push(c.titulo || '', '', ...itens, '', nicho.convite);
  else if (tipo === 'aniversario') l.push(`${c.titulo || 'Feliz aniversário'}! 🎉`, '', ...itens, '', c.mensagem || '', 'Deixe aqui nos comentários a sua mensagem de carinho.');
  else if (tipo === 'agenda') l.push(`${c.titulo || 'Programação da semana'} 📅`, '', ...itens, '', 'Salve este post para não esquecer e venha estar com a gente!');
  else {
    l.push(c.titulo || '', '');
    if (x.sub) l.push(tipo === 'culto' ? `Tema: ${x.sub}` : x.sub);
    if (x.quando || x.hora) l.push(`🗓 ${[x.quando, x.hora].filter(Boolean).join(', às ')}`);
    if (tipo === 'culto' && c.pessoa) l.push(`🎤 Com ${c.pessoa}`);
    l.push('', tipo === 'culto' ? nicho.convite : 'Compartilhe com quem precisa saber.');
  }
  const local = c.local || (['culto', 'agenda', 'promocao', 'tabela'].includes(tipo) ? igreja.endereco : '');
  if (local) l.push(`📍 ${local}`);
  if (igreja.fone && !['versiculo', 'aniversario'].includes(tipo)) l.push(`📲 WhatsApp: ${igreja.fone}`);
  const marca = semAcento(igreja.nome || '').replace(/[^a-z0-9]/g, '');
  const extra = { culto: ehIgreja ? '#culto' : '#evento', versiculo: ehIgreja ? '#versiculododia' : '#frasedodia', aviso: '#aviso', aniversario: '#aniversariantes', agenda: '#programacao', promocao: '#promocao', tabela: '' }[tipo];
  l.push('', [marca && `#${marca}`, nicho.hashtag && `#${nicho.hashtag}`, extra].filter(Boolean).join(' '));
  return l.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
