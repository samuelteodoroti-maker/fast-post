# Fast Post

Posts prontos para igrejas e pequenos negócios. A pessoa escreve "Corte e barba, de 80 por 60, até sábado" e recebe a arte para feed, Stories e WhatsApp, com a logo, as cores e a legenda dela.

- 6 ramos: igreja, beleza, comida, academia, loja e outro negócio, cada um com seus modelos
- Vários perfis no mesmo aparelho, cada um com ramo, logo, cores e textos próprios
- Promoção, tabela de preços, evento, horários, frase, aviso e aniversariantes
- 5 estilos (o Vitral é só para igrejas), cada um com fundo claro ou escuro
- Foto de fundo: a da pessoa ou uma do Openverse, só CC0 ou domínio público
- Logo, fotos próprias e textos não saem do aparelho; só a palavra pesquisada vai para o Openverse
- Pode ser instalado no celular e abre sem internet (a busca de fotos precisa de internet)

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
| `js/nichos.js` | Ramos, tipos de arte, exemplos e fotos sugeridas |
| `js/perfis.js` | Perfis salvos e conversão de versões antigas |
| `js/fotos.js` | Busca de fotos e tradução das palavras |
| `js/sugestoes.json` | Fotos já separadas; gere com `node ferramentas/sugestoes.js` |
| `js/tema.js` | Tema claro e escuro do app |

As fontes Archivo, League Gothic e Young Serif usam a licença SIL Open Font (veja `fontes/`).
