# Fast Post

Artes de Instagram para igrejas. A pessoa escreve "Culto de jovens, sábado, 19h30, pregador João" e recebe a arte pronta para feed, Stories e WhatsApp, com a logo, as cores e a legenda da igreja.

- 5 tipos de arte: culto, versículo, aviso, aniversariantes e programação
- 4 estilos, cada um com fundo claro ou escuro
- Tudo roda no navegador: logo, fotos e textos não saem do aparelho
- Pode ser instalado no celular e abre sem internet

## Rodar no computador

Precisa do Node.js. Não há dependências para instalar.

    npm run dev     # abre em http://localhost:5190
    npm test        # testa datas, leitura da frase e legendas

## Onde mexer

| Arquivo | O que faz |
|---|---|
| `js/texto.js` | Lê a frase, formata datas e monta as legendas |
| `js/arte.js` | Desenha as artes; cada estilo é uma função |
| `js/app.js` | Liga a tela ao desenho e salva os dados no aparelho |
| `js/tema.js` | Tema claro e escuro do app |

As fontes Archivo, League Gothic e Young Serif usam a licença SIL Open Font (veja `fontes/`).
