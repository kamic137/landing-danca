/* =========================================================================
   LANDING PAGE: Julia Limzz
   Interações em JavaScript puro, sem dependências (os ícones ficam num sprite SVG no HTML)

   Índice
   0.  CONFIG: número do WhatsApp e mensagens prontas  <- edite aqui
   1.  Animações de entrada (IntersectionObserver)
   2.  Links de WhatsApp (data-wa) + registro dos cliques
   3.  Header (vidro ao rolar) + menu lateral de vidro curvo
   4.  Link do menu da seção visível
   5.  Filtro do portfólio (também pelos subitens do menu lateral)
   6.  YouTube leve (carrega o player só no clique)
   7.  FAQ (acordeão)
   8.  Botão fixo de agendamento
   9.  Vídeos que tocam sozinhos: botão de pausa e movimento reduzido
   10. Hero em camadas: profundidade ao rolar e ao mexer o mouse
   11. Vitrines (carrosséis): setas e contador
   12. Ano do rodapé
   13. Aviso de conteúdo pendente (só em ambiente local)

   Cada bloco roda isolado: se um falhar, os outros continuam funcionando.
   ========================================================================= */

/* === 0. CONFIG =========================================================== */
const CONFIG = {
  // Número com DDI + DDD, só dígitos
  whatsapp: '5527998731682',

  // Mensagens que já chegam escritas no WhatsApp. Use {chave} para inserir dados
  // e \n para pular linha. As linhas que terminam em ":" ou "?" são para a pessoa
  // completar: poucas e curtas, só o que evita a primeira ida e volta.
  mensagens: {
    padrao: 'Olá! Vi seu site e quero saber mais sobre as aulas de dança.',
    agendar: 'Olá! Vi seu site e quero agendar uma aula experimental.\n\nEstilo (forró, samba raiz ou FitDance): \nJá dancei antes? \nMelhor dia e horário: ',
    experimental: 'Olá! Vi seu site e quero agendar uma aula experimental ({servico}).\n\nO que quero aprender: \nJá dancei antes? \nMelhor dia e horário: ',
    debutante: 'Olá! Vi seu site e quero um orçamento de coreografia para debutante.\n\nData da festa: \nCidade e local: \nQuantas pessoas vão dançar: \nMúsica (se já tiver): ',
    orcamento: 'Olá! Vi seu site e quero um orçamento de {servico}.\n\nData: \nCidade e local: \nTipo de evento e número de pessoas: ',
    turma: 'Olá! Vi seu site e quero reservar uma vaga na turma de {servico}. Ainda tem vaga?\n\nJá dancei antes? ',
    duvida: 'Olá! Vi seu site e tenho uma dúvida:',
    servico: 'Olá! Vi seu site e quero saber valores e horários de: {servico}.'
  }
};

const raiz = document.documentElement;
const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Executa cada bloco protegido por try/catch
function bloco(nome, fn) {
  try {
    fn();
  } catch (erro) {
    console.error(`[landing] Falha no bloco "${nome}":`, erro);
  }
}

// Monta o link do WhatsApp com a mensagem codificada na URL
function linkWhatsApp(chave = 'padrao', dados = {}) {
  const modelo = CONFIG.mensagens[chave] || CONFIG.mensagens.padrao;
  const texto = modelo.replace(/\{(\w+)\}/g, (_, campo) => dados[campo] ?? '');
  const numero = String(CONFIG.whatsapp).replace(/\D/g, '');
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}


/* === 1. ANIMAÇÕES DE ENTRADA E DE ROLAGEM ===============================
   [data-reveal]: o bloco aparece quando entra na tela.
   [data-reveal-group]: os filhos entram um depois do outro (o JS grava a
   ordem em --i).
   Cascata: num bloco que tem overline ou título de seção, o bloco fica
   parado e o conteúdo entra em sequência: o fio da overline se desenha, o
   título surge palavra por palavra e o resto (texto, botões) vem depois.
   O título ganha aria-label com o texto inteiro, para leitores de tela não
   lerem palavra por palavra.
   Números da faixa de prova: contam do zero até o valor, mas só quando já
   forem números de verdade (os marcadores [00] ficam como estão).
   Com "reduzir movimento" ligado nada disso é montado e tudo já aparece. */
bloco('animações', () => {
  if (!raiz.classList.contains('fx')) return;
  const movimento = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TITULOS = '.titulo-secao, .spotlight-titulo, .titulo-final';
  const PASSO_PALAVRA = 45;   // ms entre uma palavra e a próxima
  const PASSO_ITEM = 90;      // ms entre os itens depois do título

  document.querySelectorAll('[data-reveal-group]').forEach(grupo => {
    [...grupo.children].forEach((filho, i) => filho.style.setProperty('--i', Math.min(i, 8)));
  });

  function dividirTitulo(titulo, inicio) {
    titulo.setAttribute('aria-label', titulo.textContent.replace(/\s+/g, ' ').trim());
    const textos = [];
    const caminho = document.createTreeWalker(titulo, NodeFilter.SHOW_TEXT);
    while (caminho.nextNode()) textos.push(caminho.currentNode);
    let n = 0;
    textos.forEach(no => {
      const pedacos = document.createDocumentFragment();
      no.textContent.split(/(\s+)/).forEach(parte => {
        if (!parte) return;
        if (!parte.trim()) {
          pedacos.append(' ');
          return;
        }
        const palavra = document.createElement('span');
        palavra.className = 'palavra';
        palavra.setAttribute('aria-hidden', 'true');
        palavra.style.setProperty('--d', `${inicio + n * PASSO_PALAVRA}ms`);
        palavra.textContent = parte;
        pedacos.append(palavra);
        n++;
      });
      no.replaceWith(pedacos);
    });
    return inicio + n * PASSO_PALAVRA;
  }

  function prepararCascata(bloco) {
    if (!bloco.querySelector(`${TITULOS}, .sobretitulo`)) return;
    bloco.classList.add('em-cascata');
    let tempo = 0;
    const marcar = (el, classe, passo) => {
      el.classList.add(classe);
      el.style.setProperty('--d', `${tempo}ms`);
      tempo += passo;
    };
    const percorrer = el => {
      if (el.matches('[data-reveal], [data-reveal-group]')) return;   // tem a própria entrada
      if (el.matches('.sobretitulo')) marcar(el, 'cascata-sobre', 120);
      else if (el.matches(TITULOS)) tempo = dividirTitulo(el, tempo) + 60;
      else if (el.querySelector(`${TITULOS}, .sobretitulo`)) [...el.children].forEach(percorrer);
      else marcar(el, 'cascata-item', PASSO_ITEM);
    };
    [...bloco.children].forEach(percorrer);
  }

  if (movimento) document.querySelectorAll('[data-reveal]').forEach(prepararCascata);

  function contar(grupo) {
    grupo.querySelectorAll('dd').forEach(dd => {
      if (dd.querySelector('.ph')) return;
      const partes = dd.textContent.trim().match(/^(\D*?)(\d{1,3}(?:\.\d{3})*|\d+)(\D*)$/);
      if (!partes) return;
      const [, antes, numero, depois] = partes;
      const alvo = Number(numero.replace(/\./g, ''));
      const formatar = v => numero.includes('.') ? v.toLocaleString('pt-BR') : String(v);
      const duracao = 1400;
      const comeco = performance.now();
      const passo = agora => {
        const t = Math.min(1, (agora - comeco) / duracao);
        const suave = 1 - Math.pow(1 - t, 4);
        dd.textContent = antes + formatar(Math.round(alvo * suave)) + depois;
        if (t < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    });
  }

  const observadorEntrada = new IntersectionObserver((entradas, obs) => {
    entradas.forEach(entrada => {
      if (!entrada.isIntersecting) return;
      entrada.target.classList.add('visivel');
      if (movimento && entrada.target.matches('.numeros')) contar(entrada.target);
      obs.unobserve(entrada.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('[data-reveal], [data-reveal-group]').forEach(el => observadorEntrada.observe(el));
});


/* === 2. LINKS DE WHATSAPP ================================================
   Qualquer <a data-wa="chave"> vira link do WhatsApp com a mensagem de
   CONFIG.mensagens[chave]. Sem JS, o link leva para a seção #contato.
   Cada clique vira o evento "clique_whatsapp" (seção de origem + tipo de
   mensagem) para o Google Analytics 4 / Tag Manager e o Pixel da Meta, se
   estiverem instalados no <head>. Sem eles, nada é enviado a lugar nenhum. */
function registrarEvento(nome, dados) {
  if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event: nome, ...dados });
  if (typeof window.gtag === 'function') window.gtag('event', nome, dados);
  if (typeof window.fbq === 'function') window.fbq('trackCustom', nome, dados);
  if (['localhost', '127.0.0.1'].includes(location.hostname)) console.info('[landing] evento', nome, dados);
}

bloco('whatsapp', () => {
  document.querySelectorAll('a[data-wa]').forEach(link => {
    link.href = linkWhatsApp(link.dataset.wa, { servico: link.dataset.waServico });
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.addEventListener('click', () => {
      const origem = link.closest('.wa-flutuante') ? 'botao-fixo'
        : link.closest('.lateral') ? 'menu-lateral'
        : link.closest('.topo') ? 'header'
        : (link.closest('section[id], footer') || {}).id || 'rodape';
      registrarEvento('clique_whatsapp', {
        secao: origem,
        tipo: link.dataset.wa,
        servico: link.dataset.waServico || ''
      });
    });
  });
});


/* === 3. HEADER + MENU LATERAL ===========================================
   A pílula escurece um pouco depois que a página rola. O botão de menu abre
   o painel de vidro logo abaixo dele, no canto direito. Estados (data-estado
   no <aside>):
   - "aberta": com textos, fundo escurecido, resto da página travado (inert);
     só o botão de menu da pílula continua ativo, para fechar;
   - "compacta": trilho só com ícones, a página continua livre;
   - "fechada".
   Um destaque de vidro desliza até o link sob o mouse (ou com foco) e volta
   para a seção atual quando o mouse sai da lista. */
bloco('header', () => {
  const topo = document.getElementById('topo');
  if (!topo) return;
  const pilula = topo.querySelector('.topo-pilula');

  // Altura real do topo e borda direita da pílula viram variáveis CSS
  // (usadas no scroll das âncoras e na posição do menu lateral)
  const medir = () => {
    raiz.style.setProperty('--altura-topo', `${topo.offsetHeight}px`);
    if (pilula) {
      const direita = document.documentElement.clientWidth - pilula.getBoundingClientRect().right;
      raiz.style.setProperty('--lateral-direita', `${Math.max(0, Math.round(direita))}px`);
    }
  };
  if ('ResizeObserver' in window) new ResizeObserver(medir).observe(topo);
  else medir();

  // Fundo mais firme depois que a página rola
  if ('IntersectionObserver' in window) {
    const sentinela = document.createElement('div');
    sentinela.setAttribute('aria-hidden', 'true');
    sentinela.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:40px;pointer-events:none;';
    document.body.prepend(sentinela);
    new IntersectionObserver(([entrada]) => {
      topo.classList.toggle('rolou', !entrada.isIntersecting);
    }).observe(sentinela);
  }
});

bloco('menu lateral', () => {
  const lateral = document.getElementById('menuLateral');
  const botao = document.getElementById('menuBotao');
  if (!lateral || !botao) return;

  const alternar = lateral.querySelector('[data-lateral="alternar"]');
  const fundo = document.getElementById('lateralFundo');
  // O que fica fora de alcance (Tab, leitor de tela) com o painel aberto.
  // O botão de menu fica de fora: ele vira o "fechar" ao lado do painel.
  const foraDoMenu = [
    document.querySelector('main'),
    document.querySelector('footer'),
    ...document.querySelectorAll('.topo-pilula > :not(.topo-acoes), .topo-acoes > :not(#menuBotao)')
  ];

  function definir(estado, devolverFoco = false) {
    const anterior = lateral.dataset.estado;
    lateral.dataset.estado = estado;
    const aberta = estado === 'aberta';
    botao.setAttribute('aria-expanded', String(estado !== 'fechada'));
    botao.setAttribute('aria-label', estado === 'fechada' ? 'Abrir menu' : 'Fechar menu');
    if (alternar) alternar.setAttribute('aria-label', estado === 'compacta' ? 'Expandir menu' : 'Recolher menu');
    document.body.classList.toggle('menu-aberto', aberta);
    foraDoMenu.forEach(el => { if (el) el.inert = aberta; });
    if (fundo) fundo.inert = !aberta;

    if (aberta && anterior === 'fechada') {
      const primeiro = lateral.querySelector('.lateral-link');
      if (primeiro) primeiro.focus({ preventScroll: true });
    }
    if (estado === 'fechada' && devolverFoco) botao.focus();
  }

  botao.addEventListener('click', () => definir(lateral.dataset.estado === 'fechada' ? 'aberta' : 'fechada'));

  lateral.addEventListener('click', evento => {
    const controle = evento.target.closest('[data-lateral]');
    if (controle) {
      if (controle.dataset.lateral === 'fechar') definir('fechada', true);
      else definir(lateral.dataset.estado === 'compacta' ? 'aberta' : 'compacta');
      return;
    }
    // Subitens: o botão ao lado do link mostra ou esconde a lista
    const abre = evento.target.closest('.lateral-abre');
    if (abre) {
      const lista = document.getElementById(abre.getAttribute('aria-controls'));
      const vaiAbrir = abre.getAttribute('aria-expanded') !== 'true';
      abre.setAttribute('aria-expanded', String(vaiAbrir));
      delete abre.closest('.lateral-grupo').dataset.auto;   // escolha da pessoa: o bloco 4 não mexe mais
      if (lista) lista.classList.toggle('aberta', vaiAbrir);
      return;
    }
    // Um link escolhido fecha o painel aberto (no recolhido, o trilho continua na tela)
    if (evento.target.closest('a') && lateral.dataset.estado === 'aberta') definir('fechada');
  });

  if (fundo) {
    fundo.inert = true;
    fundo.addEventListener('click', () => definir('fechada', true));
  }

  document.addEventListener('keydown', evento => {
    if (evento.key === 'Escape' && lateral.dataset.estado !== 'fechada') definir('fechada', true);
  });

  // Destaque que desliza entre os links. Só a posição vertical e a altura
  // mudam; a largura é a da lista. Usa data-visivel (e não class) para não
  // disparar o próprio MutationObserver abaixo.
  const nav = lateral.querySelector('.lateral-nav');
  if (!nav) return;
  const marcador = document.createElement('span');
  marcador.className = 'lateral-marcador';
  marcador.setAttribute('aria-hidden', 'true');
  nav.prepend(marcador);
  let alvo = null;

  function mover() {
    const link = alvo || nav.querySelector('.lateral-lista > li > .lateral-link.ativo');
    if (!link) {
      delete marcador.dataset.visivel;
      return;
    }
    const y = link.getBoundingClientRect().top - nav.getBoundingClientRect().top;
    marcador.style.transform = `translateY(${Math.round(y)}px)`;
    marcador.style.height = `${link.offsetHeight}px`;
    marcador.dataset.visivel = '';
  }

  nav.addEventListener('pointerover', evento => {
    const link = evento.target.closest('.lateral-lista > li > .lateral-link');
    if (link && link !== alvo) {
      alvo = link;
      mover();
    }
  });
  nav.addEventListener('pointerleave', () => {
    alvo = null;
    mover();
  });
  nav.addEventListener('focusin', evento => {
    alvo = evento.target.closest('.lateral-lista > li > .lateral-link');
    mover();
  });
  nav.addEventListener('focusout', evento => {
    if (!nav.contains(evento.relatedTarget)) {
      alvo = null;
      mover();
    }
  });

  // A seção atual muda (bloco 4) ou uma lista de subitens abre: reposiciona
  new MutationObserver(mover).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });
  if ('ResizeObserver' in window) new ResizeObserver(mover).observe(nav);
  mover();
});


/* === 4. LINK DO MENU DA SEÇÃO VISÍVEL ====================================
   Marca o link da seção que está no meio da tela, na pílula e no menu
   lateral. No menu lateral, a lista de subitens da seção atual abre sozinha. */
bloco('menu ativo', () => {
  if (!('IntersectionObserver' in window)) return;
  const links = [...document.querySelectorAll('.menu-lista a[href^="#"], .lateral-lista > li > a[href^="#"]')];
  const porId = new Map();
  links.forEach(link => {
    const id = link.getAttribute('href').slice(1);
    if (!porId.has(id)) porId.set(id, []);
    porId.get(id).push(link);
  });

  // Fecha a marca anterior. Uma lista que abriu sozinha também fecha sozinha
  // (data-auto); a que a pessoa abriu no botão fica como ela deixou.
  let atual = null;
  function limpar() {
    atual = null;
    links.forEach(link => {
      link.classList.remove('ativo');
      link.removeAttribute('aria-current');
      const grupo = link.closest('.lateral-grupo');
      if (grupo && 'auto' in grupo.dataset) mostrarSub(grupo, false);
    });
  }

  function mostrarSub(grupo, mostrar) {
    const abre = grupo.querySelector('.lateral-abre');
    const lista = grupo.querySelector('.lateral-sub');
    if (!abre || !lista) return;
    if (mostrar === (abre.getAttribute('aria-expanded') === 'true')) return;
    abre.setAttribute('aria-expanded', String(mostrar));
    lista.classList.toggle('aberta', mostrar);
    if (mostrar) grupo.dataset.auto = '';
    else delete grupo.dataset.auto;
  }

  const observadorSecoes = new IntersectionObserver(entradas => {
    // Primeiro quem saiu, depois quem entrou: no hero e nas seções sem link nada fica marcado
    if (entradas.some(e => !e.isIntersecting && e.target.id === atual)) limpar();
    const nova = entradas.filter(e => e.isIntersecting).pop();
    if (!nova) return;
    limpar();
    atual = nova.target.id;
    porId.get(atual).forEach(link => {
      link.classList.add('ativo');
      link.setAttribute('aria-current', 'location');
      const grupo = link.closest('.lateral-grupo');
      if (grupo) mostrarSub(grupo, true);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  porId.forEach((_, id) => {
    const secao = document.getElementById(id);
    if (secao) observadorSecoes.observe(secao);
  });
});


/* === 5. FILTRO DO PORTFÓLIO ==============================================
   Um item pode ter mais de uma categoria: data-categoria="aulas bastidores" */
bloco('portfólio', () => {
  const botoes = document.querySelectorAll('.filtro');
  const itens = document.querySelectorAll('.obra');
  const status = document.getElementById('galeriaStatus');
  const galeria = document.getElementById('galeria');
  if (!botoes.length) return;

  botoes.forEach(botao => {
    botao.addEventListener('click', () => {
      const filtro = botao.dataset.filtro;
      botoes.forEach(b => b.setAttribute('aria-pressed', String(b === botao)));

      if (galeria) galeria.scrollLeft = 0;   // no celular é uma fileira: volta ao começo
      let visiveis = 0;
      itens.forEach(item => {
        const categorias = (item.dataset.categoria || '').split(/\s+/);
        const mostrar = filtro === 'todos' || categorias.includes(filtro);
        const estavaOculto = item.hidden;
        item.hidden = !mostrar;
        if (mostrar) visiveis++;
        if (mostrar && estavaOculto && !movimentoReduzido) {
          item.classList.remove('entrando');
          void item.offsetWidth; // reinicia a animação
          item.classList.add('entrando');
        }
      });

      if (status) {
        const nomeFiltro = botao.textContent.trim().toLowerCase();
        status.textContent = filtro === 'todos'
          ? `Mostrando todos os ${visiveis} itens.`
          : `Mostrando ${visiveis} ${visiveis === 1 ? 'item' : 'itens'} de ${nomeFiltro}.`;
      }
    });
  });

  itens.forEach(item => item.addEventListener('animationend', () => item.classList.remove('entrando')));

  // Subitens do menu lateral: abrem o portfólio já filtrado
  document.querySelectorAll('[data-filtro-link]').forEach(link => {
    link.addEventListener('click', () => {
      const alvo = document.querySelector(`.filtro[data-filtro="${link.dataset.filtroLink}"]`);
      if (alvo) alvo.click();
    });
  });
});


/* === 6. YOUTUBE LEVE =====================================================
   O botão .yt mostra só a capa do vídeo. O player (pesado) só é baixado
   quando a pessoa clica. Basta preencher data-youtube="ID_DO_VIDEO". */
bloco('youtube', () => {
  const idValido = id => /^[\w-]{11}$/.test(id);

  document.querySelectorAll('.yt').forEach(botao => {
    const id = (botao.dataset.youtube || '').trim();
    if (!idValido(id)) return;

    // Capa oficial do vídeo no lugar da vaga
    const vaga = botao.querySelector('.vaga');
    const capa = document.createElement('img');
    capa.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    capa.alt = '';
    capa.loading = 'lazy';
    capa.decoding = 'async';
    capa.width = 480;
    capa.height = 360;
    if (vaga) vaga.replaceWith(capa); else botao.prepend(capa);

    botao.addEventListener('click', () => {
      const player = document.createElement('iframe');
      player.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
      player.title = botao.getAttribute('aria-label') || 'Vídeo do YouTube';
      player.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      player.allowFullscreen = true;

      const moldura = document.createElement('div');
      moldura.className = botao.className.replace(/\byt\b/, '').trim();
      moldura.appendChild(player);
      botao.replaceWith(moldura);
      player.focus();
    }, { once: true });
  });
});


/* === 7. FAQ (ACORDEÃO) ===================================================
   Abre uma resposta por vez. O CSS anima a altura (grid-template-rows). */
bloco('faq', () => {
  const botoes = document.querySelectorAll('.faq-botao');

  function definirItem(botao, aberto) {
    botao.setAttribute('aria-expanded', String(aberto));
    botao.closest('.faq-item').classList.toggle('aberto', aberto);
  }

  botoes.forEach(botao => {
    botao.addEventListener('click', () => {
      const vaiAbrir = botao.getAttribute('aria-expanded') !== 'true';
      botoes.forEach(outro => { if (outro !== botao) definirItem(outro, false); });
      definirItem(botao, vaiAbrir);
    });
  });
});


/* === 8. BOTÃO FIXO DE AGENDAMENTO ========================================
   Aparece sempre que os botões do hero NÃO estão na tela (inclusive no
   carregamento, se no celular eles ficarem abaixo da dobra) e some no
   contato e no rodapé, que já têm os próprios botões. */
bloco('whatsapp flutuante', () => {
  const botao = document.querySelector('.wa-flutuante');
  const ctaHero = document.querySelector('.hero-acoes');
  const contato = document.getElementById('contato');
  const rodape = document.querySelector('.rodape');
  if (!botao || !ctaHero || !contato || !('IntersectionObserver' in window)) return;

  // Os botões do hero só contam como "na tela" com 60% visíveis (uma ponta na borda não serve).
  // No contato e no rodapé o botão some: ali já existem links de WhatsApp e a barra cobriria o texto.
  const naTela = new Map([[ctaHero, true], [contato, false]]);
  if (rodape) naTela.set(rodape, false);
  const observadorFlutuante = new IntersectionObserver(entradas => {
    entradas.forEach(entrada => {
      const visivel = entrada.target === ctaHero ? entrada.intersectionRatio >= 0.6 : entrada.isIntersecting;
      naTela.set(entrada.target, visivel);
    });
    const outroBotaoNaTela = [...naTela.values()].some(Boolean);
    botao.classList.toggle('visivel', !outroBotaoNaTela);
  }, { threshold: [0, 0.6, 1] });
  naTela.forEach((_, alvo) => observadorFlutuante.observe(alvo));
});


/* === 9. VÍDEOS QUE TOCAM SOZINHOS ======================================
   Vídeo que toca sozinho precisa de um jeito de parar (WCAG 2.2.2), como o
   botão de pausa do vídeo de abertura da Ailey Extension. O botão é criado
   aqui para qualquer <video> dentro de um elemento com data-pausa (a tela
   do celular, por exemplo). Vídeo com data-ao-ver só carrega e toca quando
   aparece na tela, e para quando sai. Com "reduzir movimento" ou economia de
   dados, ele nem começa: fica na capa até a pessoa apertar o botão. */
bloco('vídeos com pausa', () => {
  const icones = {
    pausar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>',
    tocar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" fill="currentColor"/></svg>'
  };

  const soNoClique = movimentoReduzido || Boolean(navigator.connection && navigator.connection.saveData);

  const aoVer = new IntersectionObserver(entradas => {
    entradas.forEach(({ target, isIntersecting }) => {
      if (target.dataset.parado) return;   // a pessoa pausou: não recomeça sozinho
      if (isIntersecting) target.play().catch(() => {});
      else target.pause();
    });
  }, { threshold: 0.35 });

  document.querySelectorAll('[data-pausa] video').forEach(video => {
    video.controls = false;   // os controles do navegador são a reserva para quando não há JS
    if (soNoClique) {
      video.autoplay = false;
      video.pause();
      video.dataset.parado = '1';
    }

    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'video-pausa';

    const atualizar = () => {
      const parado = video.paused;
      botao.innerHTML = parado ? icones.tocar : icones.pausar;
      botao.setAttribute('aria-label', parado ? 'Reproduzir vídeo' : 'Pausar vídeo');
    };

    botao.addEventListener('click', () => {
      if (video.paused) {
        delete video.dataset.parado;
        video.play().catch(() => {});
      } else {
        video.dataset.parado = '1';
        video.pause();
      }
    });
    video.addEventListener('play', atualizar);
    video.addEventListener('pause', atualizar);

    atualizar();
    video.closest('[data-pausa]').appendChild(botao);
    if (video.hasAttribute('data-ao-ver')) aoVer.observe(video);
  });
});


/* === 10. HERO EM CAMADAS =================================================
   Passa para o CSS a rolagem (--sy, em px) e a posição do mouse (--px e --py,
   de -1 a 1). O CSS move a palavra, a foto e a luz em velocidades diferentes,
   o que cria a sensação de profundidade. Só roda com o hero na tela e fica
   desligado com "reduzir movimento". */
bloco('hero em camadas', () => {
  const hero = document.querySelector('.hero');
  if (!hero || movimentoReduzido) return;

  const mouseFino = window.matchMedia('(hover: hover) and (pointer: fine)');
  let rolagem = 0;
  let x = 0;
  let y = 0;
  let alvoX = 0;
  let alvoY = 0;
  let quadro = 0;
  let naTela = true;

  function desenhar() {
    quadro = 0;
    // O mouse é suavizado: as camadas "alcançam" o cursor aos poucos
    x += (alvoX - x) * 0.12;
    y += (alvoY - y) * 0.12;
    hero.style.setProperty('--sy', rolagem.toFixed(1));
    hero.style.setProperty('--px', x.toFixed(3));
    hero.style.setProperty('--py', y.toFixed(3));
    if (Math.abs(alvoX - x) > 0.002 || Math.abs(alvoY - y) > 0.002) agendar();
  }

  function agendar() {
    if (!quadro) quadro = requestAnimationFrame(desenhar);
  }

  window.addEventListener('scroll', () => {
    if (!naTela) return;
    rolagem = Math.min(window.scrollY, hero.offsetHeight);
    agendar();
  }, { passive: true });

  hero.addEventListener('pointermove', evento => {
    if (!mouseFino.matches) return;
    const caixa = hero.getBoundingClientRect();
    alvoX = ((evento.clientX - caixa.left) / caixa.width) * 2 - 1;
    alvoY = ((evento.clientY - caixa.top) / caixa.height) * 2 - 1;
    agendar();
  });

  hero.addEventListener('pointerleave', () => {
    alvoX = 0;
    alvoY = 0;
    agendar();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entrada]) => { naTela = entrada.isIntersecting; }).observe(hero);
  }
});


/* === 11. VITRINES (CARROSSÉIS) ===========================================
   A rolagem lateral é nativa (dedo, trackpad, Shift + roda, setas do teclado
   com a vitrine em foco). As setas do cabeçalho avançam um card por vez e o
   contador mostra o card que está na frente. Se todos os cards couberem na
   tela, as setas somem. */
bloco('vitrines', () => {
  const doisDigitos = numero => String(numero).padStart(2, '0');

  document.querySelectorAll('[data-vitrine]').forEach(controles => {
    const vitrine = document.getElementById(controles.dataset.vitrine);
    if (!vitrine) return;
    const cards = [...vitrine.querySelectorAll('.cartao')];
    const anterior = controles.querySelector('[data-direcao="-1"]');
    const proximo = controles.querySelector('[data-direcao="1"]');
    const contador = controles.querySelector('.vitrine-contador');
    if (!cards.length || !anterior || !proximo) return;

    const passo = () => (cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : vitrine.clientWidth);

    function atualizar() {
      const limite = vitrine.scrollWidth - vitrine.clientWidth;
      controles.hidden = limite <= 4;
      const noFim = vitrine.scrollLeft >= limite - 4;
      const indice = noFim ? cards.length - 1 : Math.round(vitrine.scrollLeft / passo());
      anterior.disabled = vitrine.scrollLeft <= 4;
      proximo.disabled = noFim;
      if (contador) contador.innerHTML = `<b>${doisDigitos(indice + 1)}</b> / ${doisDigitos(cards.length)}`;
    }

    controles.addEventListener('click', evento => {
      const seta = evento.target.closest('[data-direcao]');
      if (!seta || seta.disabled) return;
      vitrine.scrollBy({ left: passo() * Number(seta.dataset.direcao), behavior: movimentoReduzido ? 'auto' : 'smooth' });
    });

    let quadro = 0;
    vitrine.addEventListener('scroll', () => {
      if (!quadro) quadro = requestAnimationFrame(() => { quadro = 0; atualizar(); });
    }, { passive: true });
    window.addEventListener('resize', atualizar);
    atualizar();
  });
});


/* === 12. ANO DO RODAPÉ =================================================== */
bloco('ano', () => {
  const ano = String(new Date().getFullYear());
  document.querySelectorAll('[data-ano]').forEach(el => { el.textContent = ano; });
});


/* === 13. AVISO DE CONTEÚDO PENDENTE ======================================
   Só no computador de quem está editando (localhost ou arquivo aberto
   direto): lista no console tudo que ainda está marcado com .ph */
bloco('pendências', () => {
  const local = ['localhost', '127.0.0.1', ''].includes(location.hostname) || location.protocol === 'file:';
  if (!local) return;

  const pendentes = [...document.querySelectorAll('.ph')].map(el => el.textContent.trim());
  if (CONFIG.whatsapp === '5500000000000') pendentes.unshift('CONFIG.whatsapp (js/script.js)');
  if (pendentes.length) {
    console.warn(`[landing] ${pendentes.length} itens ainda precisam ser preenchidos:`, pendentes);
  }
});
