// Cada ramo escolhe os tipos de arte, os exemplos, as fotos sugeridas e a chamada da legenda.
import { proximoDia, MESES } from './texto.js';
const mes = MESES[new Date().getMonth()];

// Campo: [chave, rótulo, tipo, exemplo, ajuda]
const TITULO = ['titulo', 'Título', 'text'];
export const TIPOS = {
  promocao: {
    nome: 'Promoção', frase: 'Corte e barba, de 80 por 60, até sábado',
    campos: [['titulo', 'O que está em promoção', 'text'], ['precoAntes', 'Preço antes (se tiver)', 'text', '80'], ['preco', 'Preço agora', 'text', '60 ou 30%'], ['texto', 'Detalhe (se tiver)', 'text'], ['data', 'Válido até (se tiver)', 'date']],
  },
  culto: {
    nome: 'Evento', frase: 'Festa de aniversário da loja, sábado, 19h30, com DJ Léo',
    campos: [['titulo', 'Nome do evento', 'text'], ['data', 'Data', 'date'], ['hora', 'Horário', 'time'], ['pessoa', 'Com quem (se tiver)', 'text'], ['tema', 'Tema (se tiver)', 'text'], ['local', 'Local (se for em outro lugar)', 'text']],
  },
  tabela: {
    nome: 'Preços',
    campos: [TITULO, ['lista', 'Um item por linha', 'textarea', 'Corte - R$ 40', 'Escreva o item, um traço e o preço. Cabem até 12.']],
  },
  agenda: {
    nome: 'Horários',
    campos: [TITULO, ['lista', 'Uma atividade por linha', 'textarea', 'Segunda 19h - Funcional', 'Escreva o dia e a hora, um traço e a atividade. Cabem até 12.']],
  },
  versiculo: { nome: 'Frase', campos: [['texto', 'Frase', 'textarea'], ['referencia', 'Autor (se tiver)', 'text']] },
  aviso: {
    nome: 'Aviso', frase: 'Novo horário, segunda, 9h, tema atendimento até as 20h',
    campos: [TITULO, ['texto', 'Mensagem', 'textarea'], ['data', 'Data (se tiver)', 'date'], ['hora', 'Horário (se tiver)', 'time'], ['local', 'Local (se tiver)', 'text']],
  },
  aniversario: {
    nome: 'Aniversariantes',
    campos: [TITULO, ['lista', 'Aniversariantes, um por linha', 'textarea', '05 - Maria Souza', 'Escreva o dia, um traço e o nome. Cabem até 12.'], ['mensagem', 'Mensagem', 'text']],
  },
};

const FERIADO = { titulo: 'Horário especial', texto: 'Confira nossos dias de atendimento no fim de ano e programe a sua visita.', data: '', hora: '', local: '' };

// "tipos" guarda os exemplos iniciais; "ajuste" troca nome, frase e campos de um tipo só naquele ramo.
export const NICHOS = {
  igreja: {
    nome: 'Igreja', perfil: 'Sua igreja', rotuloNome: 'Nome da igreja', hashtag: 'igreja', convite: 'Chame a família e os amigos. Esperamos por você!',
    fotos: [['Igreja', 'church interior'], ['Louvor', 'concert lights'], ['Bíblia', 'bible'], ['Oração', 'praying hands'], ['Céu', 'sky clouds'], ['Natal', 'christmas lights']],
    tipos: {
      culto: { titulo: 'Culto da família', data: proximoDia(0), hora: '18:00', pessoa: '', tema: '', local: '' },
      versiculo: { texto: 'O Senhor é o meu pastor; nada me faltará.', referencia: 'Salmos 23:1' },
      aviso: { titulo: 'Campanha do agasalho', texto: 'Traga roupas e cobertores em bom estado na entrada do culto.', data: '', hora: '', local: '' },
      aniversario: { titulo: `Aniversariantes de ${mes}`, lista: '05 - Maria\n12 - Carlos\n19 - Ana\n27 - Pedro', mensagem: 'Que Deus abençoe a sua vida!' },
      agenda: { titulo: 'Programação da semana', lista: 'Domingo 9h - Escola bíblica\nDomingo 18h - Culto da família\nQuarta 19h30 - Culto de oração\nSábado 19h - Jovens' },
    },
    ajuste: {
      culto: { nome: 'Culto', frase: 'Culto de jovens, sábado, 19h30, pregador João', campos: [['titulo', 'Nome do culto ou evento', 'text'], ['data', 'Data', 'date'], ['hora', 'Horário', 'time'], ['pessoa', 'Quem ministra', 'text', 'Pr. João Silva'], ['tema', 'Tema (se tiver)', 'text'], ['local', 'Local (se não for na igreja)', 'text']] },
      versiculo: { nome: 'Versículo', campos: [['texto', 'Versículo', 'textarea', '', 'Copie da tradução que a sua igreja usa.'], ['referencia', 'Referência', 'text', 'Salmos 23:1']] },
      aviso: { frase: 'Ensaio do coral, sexta, 20h, na sala 2' },
      agenda: { nome: 'Programação', campos: [TITULO, ['lista', 'Uma atividade por linha', 'textarea', 'Domingo 18h - Culto da família', 'Escreva o dia e a hora, um traço e a atividade. Cabem até 12.']] },
    },
  },
  beleza: {
    nome: 'Beleza e barbearia', perfil: 'Seu negócio', hashtag: 'beleza', convite: 'Agende o seu horário e venha se cuidar com a gente!',
    fotos: [['Barbearia', 'barber'], ['Cabelo', 'hairdresser'], ['Maquiagem', 'makeup'], ['Unhas', 'manicure'], ['Spa', 'spa'], ['Textura', 'marble texture']],
    tipos: {
      promocao: { titulo: 'Corte e barba', precoAntes: '80', preco: '60', texto: '', data: '' },
      tabela: { titulo: 'Tabela de preços', lista: 'Corte - R$ 40\nBarba - R$ 30\nCorte e barba - R$ 60\nSobrancelha - R$ 15' },
      versiculo: { texto: 'Cuidar de você também é compromisso.', referencia: '' },
      aviso: { ...FERIADO },
    },
  },
  comida: {
    nome: 'Comida e bebida', perfil: 'Seu negócio', hashtag: 'comida', convite: 'Faça o seu pedido ou venha nos visitar!',
    fotos: [['Bolo', 'cake'], ['Hambúrguer', 'burger'], ['Pizza', 'pizza'], ['Café', 'coffee'], ['Doces', 'dessert'], ['Salada', 'salad']],
    tipos: {
      promocao: { titulo: 'Bolo de chocolate', precoAntes: '', preco: '49,90', texto: 'Serve 12 pessoas', data: '' },
      tabela: { titulo: 'Cardápio', lista: 'Coxinha - R$ 7\nPão de queijo - R$ 6\nBolo no pote - R$ 12\nCafé com leite - R$ 8' },
      culto: { titulo: 'Noite de música ao vivo', data: proximoDia(5), hora: '20:00', pessoa: '', tema: '', local: '' },
      aviso: { ...FERIADO },
      versiculo: { texto: 'A vida fica melhor depois da sobremesa.', referencia: '' },
    },
    ajuste: {
      promocao: { frase: 'Bolo de chocolate, de 60 por 49,90, até domingo' },
      tabela: { nome: 'Cardápio', campos: [TITULO, ['lista', 'Um item por linha', 'textarea', 'Coxinha - R$ 7', 'Escreva o item, um traço e o preço. Cabem até 12.']] },
    },
  },
  academia: {
    nome: 'Academia e esporte', perfil: 'Seu negócio', hashtag: 'treino', convite: 'Venha treinar com a gente!',
    fotos: [['Musculação', 'gym weights'], ['Corrida', 'running'], ['Ioga', 'yoga'], ['Luta', 'martial arts'], ['Futebol', 'soccer'], ['Bicicleta', 'cycling']],
    tipos: {
      promocao: { titulo: 'Plano mensal', precoAntes: '120', preco: '89,90', texto: 'Matrícula grátis', data: '' },
      agenda: { titulo: 'Aulas da semana', lista: 'Segunda 19h - Funcional\nTerça 7h - Pilates\nQuarta 19h - Dança\nSexta 18h - Circuito' },
      versiculo: { texto: 'Comece hoje. O resto vem com o tempo.', referencia: '' },
      culto: { titulo: 'Aulão aberto', data: proximoDia(6), hora: '09:00', pessoa: '', tema: '', local: '' },
      aviso: { ...FERIADO },
    },
    ajuste: { promocao: { frase: 'Plano mensal, de 120 por 89,90, até sexta' }, agenda: { nome: 'Aulas' }, culto: { frase: 'Aulão de funcional, sábado, 9h, com Prof. Bia' } },
  },
  loja: {
    nome: 'Loja', perfil: 'Sua loja', rotuloNome: 'Nome da loja', hashtag: 'loja', convite: 'Garanta o seu antes que acabe!',
    fotos: [['Roupas', 'clothing store'], ['Sapatos', 'shoes'], ['Compras', 'shopping'], ['Presentes', 'gift box'], ['Pets', 'dog'], ['Tecnologia', 'laptop']],
    tipos: {
      promocao: { titulo: 'Toda a loja', precoAntes: '', preco: '30%', texto: 'Peças selecionadas', data: '' },
      tabela: { titulo: 'Ofertas da semana', lista: 'Camiseta básica - R$ 39\nCalça jeans - R$ 99\nTênis casual - R$ 149\nBoné - R$ 35' },
      aviso: { ...FERIADO },
      culto: { titulo: 'Inauguração', data: proximoDia(6), hora: '10:00', pessoa: '', tema: '', local: '' },
      versiculo: { texto: 'Seu estilo conta a sua história.', referencia: '' },
    },
    ajuste: { promocao: { frase: 'Tênis casual, de 199 por 149, até sábado' }, tabela: { nome: 'Ofertas' } },
  },
  outro: {
    nome: 'Outro negócio', perfil: 'Seu negócio', hashtag: '', convite: 'Fale com a gente e saiba mais!',
    fotos: [['Escritório', 'office desk'], ['Equipe', 'teamwork'], ['Cidade', 'city skyline'], ['Natureza', 'nature landscape'], ['Festa', 'party lights'], ['Textura', 'texture background']],
    tipos: {
      promocao: { titulo: 'Oferta da semana', precoAntes: '', preco: '20%', texto: '', data: '' },
      culto: { titulo: 'Nosso evento', data: proximoDia(6), hora: '19:00', pessoa: '', tema: '', local: '' },
      aviso: { ...FERIADO },
      tabela: { titulo: 'Nossos serviços', lista: 'Visita técnica - R$ 80\nInstalação - R$ 150\nManutenção - R$ 120' },
      agenda: { titulo: 'Agenda da semana', lista: 'Segunda 9h - Atendimento\nQuarta 14h - Oficina\nSexta 19h - Encontro' },
      versiculo: { texto: 'Feito com cuidado, do começo ao fim.', referencia: '' },
    },
  },
};

export const tipoDe = (nicho, tipo) => ({ ...TIPOS[tipo], ...NICHOS[nicho].ajuste?.[tipo] });
