# Landing page: Julia Limzz

Landing page de divulgação de uma dançarina e professora de forró, samba raiz e FitDance
(só o FitDance com certificado), com uma página extra para coreografias de debutantes.
HTML semântico, CSS com variáveis e JavaScript puro, sem nenhuma biblioteca. Não tem
build nem dependência para instalar: é abrir e editar.

## Estrutura de pastas

```
landing-danca/
├── index.html              # página principal, seções delimitadas por comentários "SEÇÃO: ..."
├── debutantes.html         # página para debutantes (use nos anúncios desse público)
├── 404.html                # página de erro no mesmo visual (caminhos com "/" no início)
├── favicon.svg             # ícone provisório (arco + fita), troque pelo da marca
├── robots.txt              # libera a indexação; linha do sitemap comentada até ter domínio
├── sitemap.xml             # as duas páginas (troque o domínio ao publicar)
├── _headers                # cache e segurança para Cloudflare Pages / Netlify
├── lighthouserc.json       # limites do Lighthouse usados na verificação automática
├── .htmlvalidate.json      # regras do html-validate (local e na verificação automática)
├── .github/workflows/
│   └── verificacao.yml     # roda html-validate e Lighthouse em todo PR e push na main
├── fonts/                  # Plus Jakarta Sans e Instrument Serif (woff2, licença OFL)
├── scripts/
│   └── copiar-previa.sh    # copia a landing para uma prévia em outro site, com noindex
├── css/
│   └── style.css           # tokens no :root (cores, fontes, medidas) + uma parte por seção
├── js/
│   └── script.js           # CONFIG do WhatsApp no topo + blocos independentes
├── video/                  # trechos curtos em loop, sem áudio (a capa de cada um está em img/)
│   ├── aula-vertical.mp4   # tela do celular (Depoimentos), 9:16
│   ├── aulao-fitdance.mp4  # portfólio, 9:16
│   └── valsa-15-anos.mp4   # portfólio e seção "Na festa" da debutantes.html, 16:9
└── img/
    ├── professora.webp     # hero da principal: recorte (fundo transparente), 1377 px
    ├── professora-720.webp # o mesmo recorte em 720 px (celular)
    ├── debutantes.webp     # hero da página de debutantes: recorte, 1500 px
    ├── debutantes-720.webp # o mesmo recorte em 720 px (celular)
    ├── sobre.webp          # foto do Sobre: recorte em 4:5 sobre o vinho da moldura
    ├── ensaio-1.webp a -3  # retratos do portfólio (720x900, fundo vinho já embutido)
    ├── aulao.webp          # portfólio: aulão Outubro Rosa, recorte sem as crianças da foto original
    ├── aula-vertical.webp, aulao-fitdance.webp, valsa-15-anos.webp # capas dos vídeos
    ├── menu-card.webp      # foto do card de aula experimental no menu lateral
    ├── avatar.webp         # rosto recortado (160x160) para o perfil do menu lateral
    ├── apple-touch-icon.png # ícone do atalho na tela inicial do iPhone (180x180)
    ├── og-image.jpg        # prévia do link da principal no WhatsApp e nas redes (1200x630)
    └── og-debutantes.jpg   # prévia do link da página de debutantes (1200x630)
```

## Como rodar

Qualquer servidor estático serve. Por exemplo:

```bash
cd landing-danca
python3 -m http.server 8000
# abra http://localhost:8000
```

Rodando em `localhost`, o console do navegador lista tudo que ainda está marcado
como pendente (`.ph`), incluindo o número de WhatsApp de exemplo, e mostra cada clique
de WhatsApp registrado (veja "Medição" abaixo).

Para publicar: Cloudflare Pages, Netlify, Vercel ou GitHub Pages, apontando para esta pasta.

## Publicação e fluxo de trabalho

**Repositório privado.** Enquanto o site não for ao ar, deixe o repositório privado (no
GitHub: Settings > General > Danger Zone > Change visibility). Tudo o que está nele vai
para o ar junto com o site, inclusive este README, então não guarde aqui nada interno.

**Cloudflare Pages** (grátis, lê o `_headers` e a `404.html` sem configuração):

1. No painel da Cloudflare: Workers & Pages > Create application > aba Pages >
   Import an existing Git repository.
2. Escolha `landing-danca` e preencha: Production branch `main`, Build command `exit 0`,
   Build output directory vazio (o site está na raiz do repositório).
3. Save and Deploy. O site sai em `landing-danca.pages.dev`; o domínio próprio entra em
   Custom domains.

Cada push na `main` publica sozinho. Cada outra branch ganha um endereço de prévia, por
exemplo `lancamento.landing-danca.pages.dev`, que aparece também no PR.

**Uma branch por mudança.** Crie a branch, faça o ajuste, abra o PR e confira a prévia
antes do merge. Assim a `main` é sempre o que está no ar, e voltar uma mudança é reverter
um merge.

**Verificação automática** (`.github/workflows/verificacao.yml`). Em todo PR e todo push
na `main`:
- `html-validate` nas três páginas, com as regras de `.htmlvalidate.json`;
- Lighthouse no modo celular, 3 medições por página, reprovando se desempenho ficar abaixo
  de 90, acessibilidade ou boas práticas abaixo de 95, ou SEO abaixo de 90
  (`lighthouserc.json`). Os relatórios completos ficam em Actions > a execução >
  Artifacts, por 14 dias.

**Prévia para mostrar a alguém.** `scripts/copiar-previa.sh <pasta> <endereço>` copia a
landing para uma pasta de outro site, com `noindex` nas duas páginas e o endereço real nas
prévias de link. Não escreva o endereço da prévia neste repositório.

Para rodar a verificação localmente:

```bash
npx html-validate index.html debutantes.html 404.html
npx @lhci/cli@0.17.0 autorun
```

## Ordem das seções (index.html)

1. **Hero** em camadas, com "Aulas de forró, samba raiz e FitDance em Pancas, ES" acima do título.
2. **Faixa de prova**: números, logo abaixo do hero.
3. **Nunca dançou?**: responde à objeção mais comum.
4. **Modalidades**, com preço (turmas primeiro).
5. **Turmas e horários** + onde atendo. Preço, nível e horário juntos fecham a decisão.
6. **Depoimentos**: celular com prévia de aula e relatos.
7. **Portfólio**.
8. **Sobre**, com o bento de estilos e diferenciais. A biografia convence mais quem já se
   interessou, por isso vem depois da prova.
9. **Como funciona**: os 3 passos, logo antes do contato.
10. **Dúvidas** (12 perguntas).
11. **Contato** com escolha rápida.

A **debutantes.html** segue a lógica do público de eventos: hero com orçamento,
vídeo da valsa, depoimento da debutante, como funciona (da música ao ensaio final no local), dúvidas e
escolha rápida (coreografia para debutante ou dúvida).

## Direção visual

- **Cores (Paleta 01, regra 60-30-10)**: preto profundo `#0F0F10` como base, vinho
  `#560F1A` como luz de palco e nos blocos de destaque, azul gelo `#B5CFE0` como acento
  (botões, palavras em itálico, selos, ícones e hovers). Títulos em `#F5F7FA` e descrições
  em azul gelo com 75% de opacidade. Tudo em `css/style.css`, parte 02.
- **Tipografia**: Plus Jakarta Sans (títulos e interface) e Instrument Serif itálica para
  as palavras de destaque. Para destacar uma palavra num título, envolva em `<em>`:
  `Quem já dançou <em>comigo</em>`. Use uma ou duas palavras por título, no máximo.
- **Overline**: o rótulo em caixa alta com um fio antes do título é um
  `<p class="sobretitulo">` logo acima do `<h2>`.
- **Menu lateral de vidro**: abre pelo botão de menu da pílula, em qualquer tamanho de
  tela, e desce logo abaixo dele, no canto direito, alinhado à borda da pílula. É um
  painel de vidro fosco transparente (o conteúdo aparece desfocado por trás), com 280 px
  de largura, cantos arredondados e a altura do próprio conteúdo. Tem perfil com foto,
  menu com ícones, subitens (turmas, locais e filtros do portfólio), um card de destaque
  para a aula experimental e atalhos de Instagram e WhatsApp lado a lado. O botão do topo
  do painel alterna entre **aberto** (com textos, página travada) e **recolhido** (trilho
  de 60 px só com ícones, a página continua livre). Fecha com o X, com o próprio botão de
  menu, com Esc ou clicando fora. Movimento: o painel cresce a partir do botão, os itens
  entram em cascata, duas manchas de luz (vinho e gelo) derivam devagar no vidro e um
  destaque desliza até o link sob o mouse, voltando para a seção atual.
- **Tela de carregamento**: só na primeira página vista na sessão. Fundo preto com a luz
  vinho, o nome em itálico e uma linha azul gelo que se enche; sai como uma cortina
  quando a página carrega (mínimo 0,5 s, máximo 2 s). Para tirar, apague o bloco
  `TELA DE CARREGAMENTO` do HTML.
- **Movimento ao rolar**: os cabeçalhos de seção entram em sequência (o fio da overline
  se desenha, o título surge palavra por palavra saindo de um leve desfoque e o texto de
  apoio vem depois); cards, relatos, perguntas do FAQ e itens do portfólio entram um de
  cada vez; os números da faixa de prova contam do zero até o valor. Ligados à própria
  rolagem: a palavra gigante "primeira aula" desliza devagar, o celular dos depoimentos
  flutua no sentido contrário e fotos reais dentro das molduras ganham profundidade. O
  hero tem profundidade própria (palavra, foto e luz em velocidades diferentes) e os
  cards sobem no hover. Tudo desliga com o "reduzir movimento" do sistema.

## O que preencher

Tudo que falta está entre colchetes. No navegador, os trechos pendentes aparecem com
contorno tracejado azul gelo (`<span class="ph">`). Ao preencher, apague o `span` e deixe
só o texto. Para achar tudo de uma vez: busque por `[` no `index.html` e no `debutantes.html`.

1. **WhatsApp**: o número já está em `js/script.js` (`CONFIG.whatsapp`, DDI + DDD +
   número, só dígitos) e escrito no rodapé das duas páginas e no JSON-LD. As mensagens
   ficam em `CONFIG.mensagens` e já abrem com linhas para a pessoa completar (dia
   preferido, data da festa). Todo link com `data-wa="chave"` usa a mensagem daquela
   chave; `experimental`, `orcamento` e `turma` encaixam o texto de `data-wa-servico`, e
   `debutante` é a do orçamento de 15 anos.
2. **Domínio** (nome, cidade e local já estão preenchidos: Julia Limzz, Pancas, ES, CT
   Funcional Cross): enquanto estiver `[SEU-DOMINIO.com.br]`, o Lighthouse marca o
   `canonical` como inválido (é o único ponto que tira a nota de SEO de 100). O domínio
   também vai no `sitemap.xml` e no `robots.txt` (tire o `#` da linha do sitemap).
3. **Palavra gigante do hero**: "dança" na principal e "festa" na de debutantes
   (`.hero-marca`). Pode virar o nome artístico, se for curto (até 6 ou 7 letras).
4. **Oferta da primeira aula**: garantias do hero (`.hero-garantias`), mini-card da tela
   do celular, item "Aula experimental" do card de turmas e as respostas "Tem aula
   experimental?" e "Quanto custa?" do FAQ. Todos precisam dizer a mesma coisa.
5. **Preços**: linha `.servico-preco` de cada card de modalidade e a resposta "Quanto
   custa?" do FAQ. Se ela preferir não mostrar valor em algum serviço, use o formato dos
   cards de evento ("Sob orçamento" + do que depende).
6. **Fotos e vídeo** (pasta `img/`):
   - Fotos do ensaio já aplicadas, todas recortadas (fundo lilás removido) para ficarem
     sobre o preto e o vinho do site: hero da principal, hero de debutantes, Sobre, tela
     do celular, card e avatar do menu. Para trocar uma delas, exporte um recorte com fundo
     transparente no mesmo tamanho (no hero, com a base esfumada) e ajuste `width`,
     `height` e o `srcset` no HTML.
   - Vídeos do site (`video/`): trechos de 5 a 9 segundos, sem áudio. Para trocar, mantenha
     o nome do arquivo e exporte também a capa em `img/`. Cada um só carrega quando aparece
     na tela, para quando sai e tem botão de pausar.
   - Autorização: só publique imagem de aula ou festa com o ok de quem aparece e, no caso de
     menores de idade, dos responsáveis. A valsa não deve ficar junto de um relato de exemplo.
   - Fotos dela dançando: já há uma do aulão. Faltam fotos de palco e bastidores; três
     retratos do ensaio ocupam lugares do portfólio até lá.
   - `palco-01.jpg`, `bastidores-01.jpg`, `evento-01.jpg`: 960x1200, com o rosto na parte de
     cima (é a que o corte preserva)
   - `reel-*.jpg` capas verticais 720x1280 para os links de Reels/TikTok
   - `depo-1.jpg`, `depo-2.jpg`, `depo-3.jpg` e `depo-iniciante.jpg`: fotos quadradas
     96x96 de quem deu o depoimento. Sem foto, o círculo fica com o ícone.
   - `og-image.jpg` (1200x630): já pronta, com a composição do hero. Para a página de
     debutantes, vale gerar uma própria se houver foto de debutante dançando.
   - `apple-touch-icon.png` 180x180
   Ao colocar uma foto ou capa antes da vaga (como nos comentários do HTML), a vaga some
   sozinha.
7. **Vídeo do YouTube**: preencha `data-youtube="ID"` no botão `.yt` do portfólio. A capa
   aparece sozinha e o player só carrega no clique.
8. **Reels e TikTok**: troque o `href` do link e coloque uma capa.
9. **Redes sociais**: o Instagram (`@julialzz1`) já está em todos os links. Faltam TikTok e
   YouTube (contato, rodapé e JSON-LD); se ela não usar, apague os links.
10. **Números** (faixa de prova): anos de dança, alunos e coreografias. Só dados reais: número pequeno ou
    incerto atrapalha mais do que ajuda, então apague o bloco dele.
11. **Turmas da semana**: cada turma é um card com selo de nível, dia, horário e
    "Reservar vaga". O `data-wa-servico` entra na mensagem ("quero reservar uma vaga na
    turma de samba raiz do zero, segunda e quarta às 19h"). Use só os quatro níveis do
    comentário no HTML; eles também aparecem em "Qual turma é a minha?" no FAQ.
12. **Onde eu atendo**: o CT já tem endereço e link do Google Maps (o `query_place_id` abre
    a ficha do lugar). Faltam os bairros ou cidades do atendimento a domicílio.
13. **FAQ**: além das respostas antigas, preencha formas de pagamento, idade mínima e o
    que acontece quando a pessoa falta.
14. **Textos**: bio, formação e experiência de palco (no bento do Sobre), estilos e locais.
15. **Depoimentos**: todos são exemplos. Publique só relatos reais, com autorização. Os
    balões da tela do celular repetem trechos dos relatos: ao trocar um relato, troque o balão.
16. **O que está incluso** (`debutantes.html`, seção `#familia`): número de ensaios, o que é
    combinado à parte e se os pais podem assistir aos ensaios (pergunta do FAQ). Os outros
    itens saíram dos textos da página; confirme todos, porque ali viram promessa.

## Medição

Cada clique num link de WhatsApp dispara o evento `clique_whatsapp` com:
`secao` (de onde veio: `inicio`, `modalidades`, `turmas`, `contato`, `menu-lateral`,
`botao-fixo`...), `tipo` (a chave da mensagem) e `servico`. O evento vai para o Google
Analytics 4 / Tag Manager (`dataLayer` ou `gtag`) e para o Pixel da Meta (`fbq`), se
estiverem instalados; o `<head>` da index.html tem o código do GA4 comentado, pronto para
colar o ID. Sem eles, nada é enviado a lugar nenhum. Com os dados, dá para ver qual parte
da página gera mais conversas.

## Como estender

- **Nova seção**: copie o bloco de uma seção parecida no HTML (entre `SEÇÃO` e `FIM`),
  troque o `id`, comece com o overline e o `<h2 class="titulo-secao">`, e inclua o link
  na pílula (`.menu-lista`) e no menu lateral (`.lateral-lista`).
- **Animação de entrada**: `data-reveal` num bloco faz ele aparecer ao rolar; se o bloco
  tiver overline ou título de seção, o conteúdo entra em cascata sozinho.
  `data-reveal-group` numa lista faz os filhos entrarem um de cada vez. Não precisa de
  nenhuma outra classe.
- **Novo serviço**: duplique um card da vitrine. O carrossel, o contador e as setas se
  ajustam sozinhos. A ação do card fica em `<a class="cartao-acao">`.
- **Nova turma**: duplique um `<li class="turma cartao">`. No computador é uma grade que se
  completa sozinha; no celular e no tablet, uma lista com dia e hora ao lado do nome.
- **Portfólio e passos no celular**: abaixo de 700 px a galeria é uma fileira que se arrasta
  para o lado, com o que já tem foto ou capa na frente; abaixo de 860 px os três passos do
  "Como funciona" ficam num bloco só.
- **Nova opção na escolha rápida**: duplique um `<a class="escolha">` e troque `data-wa`,
  `data-wa-servico` e os textos.
- **Ícones**: estão no sprite SVG no topo do `<body>` (Lucide, licença ISC, e os de marca).
  Use `<svg class="ico"><use href="#i-nome"/></svg>`. Para um ícone novo, copie o SVG de
  https://lucide.dev, coloque o conteúdo num `<symbol id="i-nome" viewBox="0 0 24 24">` com
  o mesmo `<g fill="none" stroke="currentColor" ...>` dos outros. Se usar o ícone nas duas
  páginas, inclua o símbolo nas duas.
- **Card no bento**: xadrez de 4 cards (vinho, preto, preto, vinho). Para mais cards,
  mantenha a alternância. O ícone (`.bento-ico`) é só ilustração: os cards não são links.
- **Novo item no portfólio**: duplique um `<figure class="obra">`. Categorias:
  `apresentacoes`, `aulas`, `bastidores`, `ensaio`. `.obra-larga` ocupa 2 colunas e `.obra-alta`
  ocupa 2 linhas. Os subitens do menu lateral com `data-filtro-link` abrem o portfólio
  já filtrado.
- **Nova pergunta no FAQ**: duplique um `.faq-item` e troque os ids `faq-b-N` e `faq-p-N`.
- **Trocar as cores**: mude `--preto`, `--vinho`, `--gelo` e `--branco` na parte 02 do CSS.
  Confira o contraste do texto preto sobre o botão `--gelo` (hoje 11,6:1) e das descrições
  (`--texto-2`) sobre o vinho (hoje 5,4:1); o mínimo para texto é 4,5:1.
- **Formulário**: a página usa escolha rápida em vez de formulário (menos passos até o
  WhatsApp). Se um dia ela quiser guardar os contatos numa planilha ou sistema, um
  formulário com backend volta a fazer sentido.

## Notas técnicas

- Sem JavaScript, o conteúdo continua acessível: o header entra no fluxo da página com os
  links visíveis, as respostas do FAQ ficam abertas, as vitrines rolam com o dedo e os
  botões de WhatsApp levam para a seção de contato. O menu lateral só existe com JS.
- Menu lateral: a posição vem de `--lateral-direita`, que o JS (bloco 3) mede na borda
  direita da pílula sempre que a tela muda de tamanho. O destaque deslizante
  (`.lateral-marcador`) é criado pelo JS e acompanha mouse, foco e a seção atual. Aberto,
  o painel trava o resto da página (`inert`), menos o botão de menu, que fica nítido acima
  do fundo escurecido e serve para fechar; o foco volta ao botão quando fecha. Recolhido,
  os textos ficam escondidos só visualmente, então leitores de tela continuam lendo. Em
  tela baixa o miolo do painel rola por dentro. Com "reduzir movimento" ligado, o painel
  abre sem cascata e as manchas ficam paradas.
- O hero em camadas recebe a rolagem e a posição do mouse pelo JS (bloco 10) como
  variáveis CSS (`--sy`, `--px`, `--py`). Só roda com o hero na tela, e fica parado com
  "reduzir movimento".
- Animações de rolagem (JS, bloco 1): o título da cascata é dividido em palavras e recebe
  `aria-label` com o texto inteiro, para leitores de tela não lerem palavra por palavra.
  A contagem dos números só roda quando o `<dd>` tem um número real (ex.: `15`, `+1.200`);
  com o marcador `[00]` nada acontece. Os efeitos ligados à rolagem usam
  `animation-timeline: view()` (Chrome, Edge e Safari recentes); nos outros navegadores
  esses elementos ficam parados, sem quebrar nada.
- Vídeos que tocam sozinhos dentro de um elemento com `data-pausa` ganham botão de pausa
  automático e nem começam a tocar para quem ativou "reduzir movimento".
- O botão fixo vira uma barra na base da tela no celular e uma pílula no canto no
  computador. Aparece quando os botões do hero saem da tela e some no contato, no rodapé
  e com o menu aberto.
- As fontes ficam no próprio site (`fonts/`, só o subconjunto latino, cerca de 70 KB nas
  três): nenhuma conexão com o Google e nenhum IP de visitante enviado para fora. A Jakarta
  e a Instrument itálica, que aparecem na primeira tela, são pré-carregadas no `<head>`.
  As fontes reserva (Arial e Times) foram calibradas com esses arquivos, então o texto não
  pula quando a fonte chega. Licenças em `fonts/OFL-*.txt`.
- Não há biblioteca de ícones: os 32 ícones ficam num sprite SVG dentro do HTML, e a
  página baixa um único arquivo de JavaScript, de cerca de 30 KB sem compressão.
- A foto do hero é pré-carregada no `<head>`. O recorte em WebP tem 312 KB (1377 px,
  computador) e 112 KB (720 px, celular).
- CSS e JS estão sem minificar para facilitar a edição. Cloudflare Pages e Netlify fazem a
  compressão sozinhos.
