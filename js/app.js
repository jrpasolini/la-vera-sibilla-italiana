/* La Vera Sibilla Italiana — aplicação (sem build, sem dependências).
 * Todo texto vindo da IA ou do usuário entra por textContent, nunca por innerHTML. */
(function () {
  'use strict';
  const DATA = window.SIBILLA_DATA;
  const CONFIG = window.SIBILLA_CONFIG || {};
  const I = window.I18N;
  const t = key => I.t(key);
  const L = () => I.lang;
  const $ = (sel, root) => (root || document).querySelector(sel);

  const CARDS = DATA.cartas;
  const BY_ID = new Map(CARDS.map(card => [card.id, card]));
  const SUITS = new Map(DATA.naipes.map(suit => [suit.id, suit]));
  const QUERENTS = CARDS.filter(card => card.consulente);

  // ---------- utilitários de DOM ----------
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) {
      if (value === false || value === null || value === undefined) continue;
      if (key === 'class') el.className = value;
      else if (key === 'text') el.textContent = value;
      else if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
      else el.setAttribute(key, value === true ? '' : value);
    }
    for (const child of children.flat()) {
      if (child === null || child === undefined || child === false) continue;
      el.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return el;
  }
  const txt = (value) => (value && typeof value === 'object') ? (value[L()] ?? value.pt) : value;

  function foldName(text) {
    return String(text || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  }
  function nameMatches(nome, query) {
    const q = foldName(query);
    return Boolean(q) && foldName(nome).includes(q);
  }


  // ---------- selos ----------
  // Lacre vermelho (Tradição) e roseta dourada (Curadoria): SVG estático, sem dados externos.
  function blobPath(cx, cy, r, waves, amp) {
    let d = '';
    for (let i = 0; i <= 72; i += 1) {
      const a = (i / 72) * Math.PI * 2;
      const rr = r + Math.sin(a * waves) * amp + Math.sin(a * (waves + 3)) * amp * 0.5;
      d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(2) + ' ' + (cy + Math.sin(a) * rr).toFixed(2);
    }
    return d + 'Z';
  }
  const LACRE = `<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="${blobPath(20, 20, 17, 7, 1.4)}" fill="#A8321F"/><circle cx="20" cy="20" r="11.5" fill="none" stroke="#7A2214" stroke-width="1.6"/><circle cx="20" cy="20" r="9" fill="#B73A25"/><text x="20" y="24.5" text-anchor="middle" font-family="Cinzel, serif" font-size="12" font-weight="700" fill="#FBF4E2">T</text></svg>`;
  const ROSETA = `<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="${blobPath(20, 20, 17, 16, 1.6)}" fill="#C49A3A"/><circle cx="20" cy="20" r="12" fill="none" stroke="#755A14" stroke-width="1.4"/><circle cx="20" cy="20" r="9.5" fill="#D9B45A"/><text x="20" y="24.5" text-anchor="middle" font-family="Cinzel, serif" font-size="12" font-weight="700" fill="#4A3608">C</text></svg>`;
  function seal(origem, divergencia) {
    const tradicao = origem === 'tradicao';
    const wrap = h('span', { class: 'selo selo-' + origem, title: t(tradicao ? 'tradicao_desc' : 'curadoria_desc') });
    const icon = h('span', { class: 'selo-icone' });
    icon.innerHTML = tradicao ? LACRE : ROSETA;
    wrap.append(icon, h('span', { class: 'selo-rotulo', text: t(tradicao ? 'tradicao' : 'curadoria') }));
    if (divergencia) wrap.append(h('span', { class: 'selo-divergencia', text: '«' + t('divergencia') + '»' }));
    return wrap;
  }

  // ---------- helpers de carta ----------
  const img = (card, kind) => (kind === 'thumb' ? 'images/thumbs/' : 'images/cards/') + card.imagem + '.webp';
  function suitLabel(card) {
    if (card.consulente) return t('consulentes');
    const suit = SUITS.get(card.naipe);
    return `${card.posto[L()]} ${t('de_naipe')} ${suit[L()]} ${suit.simbolo}`;
  }
  function tomBadge(tom, forCard = true) {
    if (!tom) return null;
    return h('span', { class: 'tom tom-' + tom }, t((forCard ? 'tom_carta_' : 'tom_') + tom));
  }
  function words(card, reversed) {
    const list = reversed && card.palavras_invertida ? card.palavras_invertida : card.palavras;
    return (list[L()] || list.pt).join(' · ');
  }
  function block(card, id) { return card.blocos.find(item => item.id === id); }
  function blockText(b) {
    if (!b) return '';
    const value = b.texto[L()] ?? b.texto.pt;
    return value;
  }

  // ---------- roteamento ----------
  const VIEWS = ['tiragem', 'galeria', 'carta', 'sobre'];
  let currentView = null, consultationScroll = 0;
  function route() {
    const parts = (location.hash || '#/tiragem').replace(/^#\/?/, '').split('/');
    let view = VIEWS.includes(parts[0]) ? parts[0] : 'tiragem';
    if (view === 'carta' && !BY_ID.has(parts[1])) view = 'galeria';
    const previous = currentView;
    if (previous === 'tiragem' && view !== 'tiragem') consultationScroll = window.scrollY;
    if ($('#ficha-modal').open) $('#ficha-modal').close();
    currentView = view;
    VIEWS.forEach(name => { $('#v-' + name).hidden = name !== view; });
    $('#galeria-retorno').hidden = !lastDraw;
    if (view !== 'carta') document.title = 'La Vera Sibilla Italiana';
    document.querySelectorAll('.menu a').forEach(a => {
      const active = a.dataset.rota === view || (view === 'carta' && a.dataset.rota === 'galeria');
      if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (view === 'galeria') renderGallery(parts[1]);
    if (view === 'carta') renderCard(BY_ID.get(parts[1]));
    if (view === 'sobre') renderAbout();
    if (route.started && previous !== view) {
      const returning = view === 'tiragem' && Boolean(lastDraw);
      window.scrollTo(0, returning ? consultationScroll : 0);
      (returning ? $('#resultado') : $('#conteudo')).focus({ preventScroll: true });
    } else if (route.started && view === 'carta') { window.scrollTo(0, 0); $('#conteudo').focus({ preventScroll: true }); }
    route.started = true;
  }

  // ---------- galeria ----------
  let filter = 'todos';
  function renderGallery(initial) {
    if (initial && (SUITS.has(initial) || initial === 'consulentes')) filter = initial;
    const bar = $('#filtros');
    bar.replaceChildren(...[['todos', t('todos')], ...DATA.naipes.map(s => [s.id, `${s.simbolo} ${s[L()]}`]), ['consulentes', t('consulentes')]].map(([id, label]) =>
      h('button', { type: 'button', class: 'chip', 'aria-pressed': String(filter === id), onclick: () => { filter = id; renderGallery(); } }, label)));
    const query = ($('#busca').value || '').trim();
    const list = CARDS.filter(card => {
      if (filter === 'consulentes' && !card.consulente) return false;
      if (filter !== 'todos' && filter !== 'consulentes' && card.naipe !== filter) return false;
      if (!query) return true;
      return nameMatches(card.nome, query);
    });
    const grid = $('#grade');
    if (!list.length) { grid.replaceChildren(h('p', { class: 'vazio', text: t('nenhuma') })); return; }
    grid.replaceChildren(...list.map(card => h('a', { class: 'miniatura', href: '#/carta/' + card.id },
      h('img', { src: img(card, 'thumb'), alt: card.nome, loading: 'lazy', width: 200, height: 309 }),
      h('span', { class: 'mini-num', text: String(card.numero) }),
      h('span', { class: 'mini-it', lang: 'it', text: card.nome }),
      h('span', { class: 'mini-naipe', text: suitLabel(card) }))));
  }

  // ---------- ficha ----------
  const ORDER = ['legenda', 'cena', 'essencia', 'essencia_invertida', 'bibliografia', 'pessoa', 'vera_sibilla', 'divergencia', 'areas', 'tempo', 'vizinhas', 'conselho', 'como_nao_ler', 'significador'];
  function renderBlock(card, b) {
    const english = L() === 'en';
    const hasLang = !english || (typeof b.texto.en === 'string');
    const body = h('div', { class: 'bloco-corpo' });
    if (b.id === 'areas') {
      const areas = b.texto.pt;
      body.append(h('dl', { class: 'areas' }, ...['amor', 'trabalho', 'casa'].flatMap(key => [h('dt', { text: t('area_' + key) }), h('dd', { lang: 'pt-BR', text: areas[key] })])));
    } else if (b.id === 'vizinhas') {
      body.append(h('p', { lang: hasLang ? null : 'pt-BR', text: blockText(b) }));
      body.append(h('ul', { class: 'vizinhas' }, ...b.vizinhas.filter(id => BY_ID.has(id)).map(id => {
        const other = BY_ID.get(id);
        return h('li', {}, h('a', { href: '#/carta/' + id }, h('span', { lang: 'it', text: other.nome })));
      })));
    } else {
      body.append(h('p', { lang: hasLang ? null : 'pt-BR', text: blockText(b) }));
    }
    if (english && !hasLang && b.id !== 'vizinhas') body.append(h('p', { class: 'nota-idioma', text: t('em_pt') }));
    if (b.fonte) body.append(h('p', { class: 'fonte', lang: 'pt-BR', text: b.fonte }));
    return h('article', { class: 'bloco bloco-' + b.origem + (b.divergencia ? ' bloco-divergente' : ''), 'data-bloco': b.id, 'data-origem': b.origem },
      h('header', { class: 'bloco-topo' }, h('h3', { text: t('b_' + b.id) }), seal(b.origem, b.divergencia)), body);
  }

  function cardContent(card, item = null) {
    const blocks = [...card.blocos].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
    const printed = h('div', { class: 'impresso' },
      h('h3', { class: 'sobretitulo', text: t('impresso') }),
      h('p', { class: 'impresso-linha' }, h('span', { class: 'rot', text: t('legenda_dir') }), h('span', { lang: 'it', class: 'caps', text: card.impresso.diritto })),
      card.impresso.rovescio ? h('p', { class: 'impresso-linha' }, h('span', { class: 'rot', text: t('legenda_rov') }), h('span', { lang: 'it', class: 'caps', text: card.impresso.rovescio })) : null,
      h('p', { class: 'impresso-linha' }, h('span', { class: 'rot', text: t('impresso_lados') }),
        h('span', { lang: 'de', text: card.impresso.de }), ' · ', h('span', { lang: 'en', text: card.impresso.en }), ' · ', h('span', { lang: 'fr', text: card.impresso.fr })),
      seal('tradicao'));
    return h('div', { class: 'ficha' },
        h('figure', { class: 'ficha-arte' + (item?.invertida ? ' ficha-invertida' : '') },
          h('img', { src: img(card), alt: `${t('alt_carta')} ${card.numero}: ${card.nome} — ${blockText(block(card, 'cena')) || ''}`, width: 271, height: 419 }),
          h('figcaption', { class: 'mini', text: t('arte_credito') })),
        h('div', { class: 'ficha-texto' },
          h('p', { class: 'sobretitulo' }, `${t('numero')} ${card.numero} · ${suitLabel(card)}`),
          h(item ? 'h2' : 'h1', { class: 'nome-it', lang: 'it', text: card.nome }),
          item ? h('p', { class: 'ficha-orientacao', text: item.posicao ? item.posicao + ' · ' + t(item.invertida ? 'invertida' : 'direita') : t('ficha_referencia') }) : null,
          h('div', { class: 'linha-tom' }, card.tom && !item?.invertida ? h('span', { class: 'rot', text: t('tom') + ':' }) : null, tomBadge(item?.invertida ? null : card.tom), h('span', { class: 'palavras', text: words(card, item?.invertida) })),
          item?.posicao && block(card, item.invertida ? 'essencia_invertida' : 'essencia') ? h('section', { class: 'bloco ficha-destaque' }, h('h3', { text: t('ficha_na_tiragem') }), h('p', { text: blockText(block(card, item.invertida ? 'essencia_invertida' : 'essencia')) })) : null,
          h('div', { class: 'legenda-selos' }, seal('tradicao'), h('span', { class: 'mini', text: t('tradicao_desc') }), seal('curadoria'), h('span', { class: 'mini', text: t('curadoria_desc') })),
          printed,
          ...blocks.map(b => renderBlock(card, b))));
  }

  function renderCard(card) {
    const view = $('#v-carta');
    const index = CARDS.indexOf(card);
    const prev = CARDS[(index - 1 + CARDS.length) % CARDS.length];
    const next = CARDS[(index + 1) % CARDS.length];
    view.replaceChildren(
      h('nav', { class: 'ficha-nav', 'aria-label': t('ficha_navegacao') },
        h('span', { class: 'ficha-retornos' },
          h('a', { href: '#/galeria', class: 'link', text: '← ' + t('voltar') }),
          lastDraw ? h('a', { href: '#/tiragem', class: 'link', text: '← ' + t('voltar_consulta') }) : null),
        h('span', { class: 'ficha-setas' },
          h('a', { href: '#/carta/' + prev.id, class: 'link', 'aria-label': t('anterior') + ': ' + prev.nome, text: '‹ ' + prev.numero }),
          h('a', { href: '#/carta/' + next.id, class: 'link', 'aria-label': t('proxima') + ': ' + next.nome, text: next.numero + ' ›' }))),
      cardContent(card));
    document.title = `${card.nome} — La Vera Sibilla Italiana`;
  }

  // A ficha modal reutiliza o catálogo sem alterar a rota, a tiragem ou a leitura IA.
  let modalTrigger = null, modalScroll = 0;
  function openCardModal(item, trigger) {
    const dialog = $('#ficha-modal');
    if (!dialog.open) { modalTrigger = trigger; modalScroll = window.scrollY; }
    $('#ficha-modal-titulo').textContent = t('ficha_modal_titulo') + ' — ' + item.card.nome;
    $('#ficha-modal-corpo').replaceChildren(cardContent(item.card, item));
    if (!dialog.open) dialog.showModal();
    $('#ficha-modal-corpo').scrollTop = 0;
    $('#ficha-modal-fechar').focus({ preventScroll: true });
  }
  $('#ficha-modal-fechar').addEventListener('click', () => $('#ficha-modal').close());
  $('#ficha-modal').addEventListener('close', () => {
    if (currentView === 'tiragem') { window.scrollTo(0, modalScroll); modalTrigger?.focus({ preventScroll: true }); }
    modalTrigger = null;
  });
  $('#ficha-modal').addEventListener('click', event => {
    const link = event.target.closest('a[href^="#/carta/"]');
    if (link) {
      const card = BY_ID.get(link.getAttribute('href').split('/').pop());
      if (card) { event.preventDefault(); openCardModal({ card }, null); }
    } else if (event.target === $('#ficha-modal')) {
      const rect = event.target.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) event.target.close();
    }
  });

  // ---------- sorteio ----------
  function randomInt(max) {
    const buf = new Uint32Array(1);
    const limit = Math.floor(0xFFFFFFFF / max) * max;
    do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
    return buf[0] % max;
  }
  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) { const j = randomInt(i + 1); [copy[i], copy[j]] = [copy[j], copy[i]]; }
    return copy;
  }
  function draw(type, classic, significador) {
    const count = DATA.tiragens[type].posicoes.length;
    return shuffle(CARDS.filter(card => card.id !== significador?.id)).slice(0, count).map(card => ({ card, invertida: classic && !card.consulente && randomInt(2) === 1 }));
  }
  function isTraditionalPair(a, b) {
    const va = block(a, 'vizinhas'); const vb = block(b, 'vizinhas');
    return Boolean((va && va.vizinhas.includes(b.id)) || (vb && vb.vizinhas.includes(a.id)));
  }

  let lastDraw = null;
  function setupForm() {
    const types = $('#tipos');
    const chosen = types.querySelector('input:checked')?.value || 'tres';
    types.replaceChildren(...Object.entries(DATA.tiragens).map(([id, spread]) =>
      h('label', { class: 'opcao' }, h('input', { type: 'radio', name: 'tipo', value: id, checked: id === chosen }),
        h('strong', { lang: 'it', text: spread.nome.pt.split(' — ')[0] }),
        h('span', { class: 'medalhao', 'aria-hidden': 'true' }, h('span', { class: 'medalhao-numero', text: ({uma:'I',duas:'II',tres:'III',cinco:'V',sete:'VII'})[id] })),
        h('small', { text: spread.descricao[L()] }))));
    const select = $('#significador');
    const current = select.value;
    select.replaceChildren(h('option', { value: '', text: t('sem_significador') }), ...QUERENTS.map(card => h('option', { value: card.id, text: card.nome })));
    select.value = current || '';
    syncSignificator();
  }
  function syncSignificator() {
    const enabled = ['cinco','sete'].includes($('#tipos').querySelector('input:checked')?.value);
    const select = $('#significador'); select.disabled = !enabled; select.closest('label').hidden = !enabled;
    $('.linha2').dataset.long = String(enabled);
    if (!enabled) select.value = '';
  }

  function renderDraw(state) {
    const { type, cards, significador, pergunta, classic } = state;
    const spread = DATA.tiragens[type];
    const out = $('#resultado');
    const row = [];
    if (significador) row.push({ card: significador, invertida: false, posicao: t('quem_consulta'), sig: true });
    cards.forEach((item, index) => row.push({ ...item, posicao: spread.posicoes[index][L()] }));
    const slots = row.map((item, index) => h('li', { class: 'slot' + (item.sig ? ' slot-sig' : ''), style: `--i:${index}` },
      h('p', { class: 'posicao', text: item.posicao }),
      h('button', { type: 'button', class: 'virar carta-detalhes' + (item.invertida ? ' invertida' : ''), 'aria-haspopup': 'dialog', 'aria-label': t('abrir_detalhes') + ': ' + item.card.nome + ' (' + t(item.invertida ? 'invertida' : 'direita') + ')', onclick: event => openCardModal(item, event.currentTarget) },
        h('img', { class: 'face', src: img(item.card), alt: `${item.card.nome}${item.invertida ? ' (' + t('invertida') + ')' : ''}`, width: 271, height: 419 }),
        h('img', { class: 'costas', src: 'images/verso-thumb.webp', alt: '', 'aria-hidden': 'true', width: 200, height: 309 })),
      h('p', { class: 'slot-it', lang: 'it', text: item.card.nome }),
      item.invertida ? h('p', { class: 'slot-pt', text: t('invertida') }) : null,
      tomBadge(item.invertida ? null : item.card.tom)));

    const reading = row.filter(item => !item.sig).map(item => h('li', {},
      h('h4', {}, h('span', { class: 'rot', text: item.posicao + ' — ' }), h('span', { lang: 'it', text: item.card.nome }), item.invertida ? ` (${t('invertida')})` : ''),
      h('p', { class: 'palavras', text: words(item.card, item.invertida) }),
      h('p', { text: blockText(block(item.card, item.invertida ? 'essencia_invertida' : 'essencia')) })));

    const pairs = [];
    for (let i = 0; i < cards.length - 1; i += 1) pairs.push([cards[i], cards[i+1], false]);
    if (type === 'sete') for (let i=0;i<3;i++) pairs.push([cards[i],cards[6-i],true]);
    const pairList = pairs.map(([a,b,mirror]) => h('li',{class:'par'}, mirror ? t('espelho') + ': ' : '', h('span',{lang:'it',text:a.card.nome}), ' + ', h('span',{lang:'it',text:b.card.nome}), ': ', h('span',{class:'palavras',text:`${words(a.card,a.invertida)} ↔ ${words(b.card,b.invertida)}`}), !mirror && !a.invertida && !b.invertida && isTraditionalPair(a.card,b.card) ? seal('tradicao') : null));

    const tones = cards.filter(item=>!item.invertida).map(item => item.card.tom).filter(Boolean);
    const count = key => tones.filter(x => x === key).length;
    const ranked = ['favoravel','neutro','desafiador'].sort((a,b)=>count(b)-count(a));
    const dominant = count(ranked[0]) > count(ranked[1]) ? ranked[0] : 'neutro';

    // Sem pergunta escrita, não oferecer interpretação por IA nem enviar dados.
    const aiBox = pergunta.trim() ? h('section', { class: 'moldura ia', 'aria-labelledby': 'ia-t' }, h('h3', { id: 'ia-t', text: t('ia_titulo') })) : null;
    if (aiBox) paintAI(state, aiBox);

    out.replaceChildren(...[
      pergunta ? h('p', { class: 'pergunta-eco' }, '«', pergunta, '»') : null,
      h('ol', { class: 'linha-cartas', 'data-tipo': type }, slots),
      h('p', { class: 'mini carta-dica', text: t('carta_dica') }),
      h('section', { class: 'moldura leitura', 'aria-labelledby': 'lt-t' },
        h('header', { class: 'bloco-topo' }, h('h3', { id: 'lt-t', text: t('leitura_tradicao') }), seal('tradicao'), seal('curadoria')),
        tones.length === cards.length ? h('p', { class: 'tom-geral' }, h('span', { class: 'rot', text: t('tom_geral') + ': ' }), tomBadge(dominant, false), ` (${tones.length})`) : h('p',{class:'mini',text:t('tom_contextual')}),
        h('ol', { class: 'leitura-lista' }, reading),
        pairs.length ? h('div', { class: 'vizinhanca' }, h('h4', { text: t('vizinhanca') }), h('p', { class: 'mini', text: t('vizinhanca_nota') }), h('ul', {}, pairList)) : null),
      aiBox,
      h('p', { class: 'centro' }, h('button', { type: 'button', class: 'botao secundario', onclick: () => doDraw(), text: t('de_novo') }))].filter(Boolean));
    requestAnimationFrame(() => out.querySelectorAll('.virar').forEach(el => el.classList.add('aberta')));
  }

  function doDraw() {
    const form = $('#form-tiragem');
    const type = form.querySelector('input[name="tipo"]:checked')?.value || 'tres';
    const classic = $('#classico').checked;
    const significador = ['cinco','sete'].includes(type) ? BY_ID.get($('#significador').value) || null : null;
    const pergunta = $('#pergunta').value.trim().slice(0, 800);
    releaseReading(lastDraw);
    lastDraw = { type, classic, significador, pergunta, cards: draw(type, classic, significador) };
    renderDraw(lastDraw);
    $('#galeria-retorno').hidden = false;
    $('#resultado').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  // ---------- IA (Worker sibilla-ai) ----------
  // Uma interpretação e uma síntese por consulta. Estado apenas em memória, nunca no storage.
  function readingState(state) {
    return state.ai ||= { status: 'idle', audioStatus: 'idle', data: null, language: null, audioUrl: null, player: null };
  }
  function releaseReading(state) {
    const ai = state?.ai;
    if (!ai) return;
    ai.controller?.abort();
    ai.audioController?.abort();
    ai.player?.pause();
    if (ai.audioUrl) URL.revokeObjectURL(ai.audioUrl);
    ai.audioUrl = null;
    ai.player = null;
  }
  function paintCurrentAI(state) {
    if (state !== lastDraw) return;
    const box = $('#resultado .ia');
    if (box) paintAI(state, box);
  }
  function paintAI(state, box) {
    const ai = readingState(state);
    box.replaceChildren(h('h3', { id: 'ia-t', text: t('ia_titulo') }));
    if (!CONFIG.workerUrl) { box.append(h('p', { class: 'mini', text: t('ia_off') })); return; }
    if (ai.status === 'idle' || ai.status === 'pending' || ai.status === 'error') {
      box.append(h('button', { type: 'button', class: 'botao', disabled: ai.status === 'pending',
        onclick: event => askAI(state, box, event.currentTarget), text: t('ia_botao') }));
      if (ai.status !== 'idle') box.append(h('p', { class: 'mini', role: 'status', text: t(ai.status === 'pending' ? 'ia_aguarde' : 'ia_erro') }));
      return;
    }
    const data = ai.data;
    const r = data.interpretacao;
    const outEl = h('div', { class: 'ia-saida', lang: ai.language === 'en' ? 'en' : 'pt-BR' },
      h('h4', { text: r.titulo }), h('p', { text: r.abertura }),
      h('ol', {}, r.cartas.map(item => h('li', {}, h('strong', { text: `${item.posicao} — ${item.carta}: ` }), item.interpretacao))),
      r.combinacoes.length ? h('div', {}, h('h4', { text: t('combinacoes') }), h('ul', {}, r.combinacoes.map(item => h('li', {}, h('strong', { text: item.cartas + ': ' }), item.leitura)))) : null,
      h('h4', { text: t('sintese') }), h('p', { text: r.sintese }),
      h('h4', { text: t('conselho') }), h('p', { text: r.conselho }),
      h('p', { class: 'mini', text: t('ia_nota') }));
    if (data.narrationToken) {
      const actions = h('div', { class: 'audio-acoes' },
        h('button', { type: 'button', class: 'botao secundario', disabled: ai.audioStatus !== 'idle',
          onclick: event => narrate(state, event.currentTarget),
          text: t(({ idle: 'narrar', pending: 'narrando', ready: 'narrado', error: 'narracao_indisponivel' })[ai.audioStatus]) }));
      if (ai.audioUrl) actions.append(h('a', { class: 'botao secundario audio-salvar', href: ai.audioUrl, download: 'sibilla-interpretacao.mp3', text: t('salvar_audio') }));
      outEl.append(actions);
      if (ai.player) {
        ai.player.setAttribute('aria-label', t('audio_player'));
        outEl.append(ai.player, h('p', { class: 'mini audio-nota', text: t('audio_local') }));
      } else if (ai.audioStatus === 'error') {
        outEl.append(h('p', { class: 'mini', role: 'status', text: t('narracao_erro') }));
      }
    }
    box.append(outEl);
  }
  async function askAI(state, box, button) {
    if (typeof state.pergunta !== 'string' || !state.pergunta.trim()) return;
    const ai = readingState(state);
    if (ai.status === 'pending' || ai.status === 'ready') return;
    ai.status = 'pending';
    ai.language = L();
    button.disabled = true;
    paintCurrentAI(state);
    const controller = new AbortController();
    ai.controller = controller;
    const timer = setTimeout(() => controller.abort(), CONFIG.aiTimeoutMs || 105000);
    try {
      const response = await fetch(CONFIG.workerUrl.replace(/\/$/, '') + '/interpretar', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal,
        body: JSON.stringify({ tipo: state.type, idioma: ai.language, pergunta: state.pergunta, invertidas: state.classic,
          significador: state.significador ? state.significador.id : null, cartas: state.cards.map(item => ({ id: item.card.id, invertida: item.invertida })) })
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error('falha');
      if (state !== lastDraw) return;
      ai.data = data;
      ai.status = 'ready';
    } catch (error) {
      ai.status = 'error';
    } finally {
      clearTimeout(timer);
      ai.controller = null;
      paintCurrentAI(state);
    }
  }
  async function narrate(state, button) {
    const ai = readingState(state);
    if (state !== lastDraw || ai.status !== 'ready' || !ai.data?.narrationToken || ai.audioStatus !== 'idle') return;
    // Bloqueio síncrono antes da primeira operação assíncrona: uma tentativa por interpretação.
    ai.audioStatus = 'pending';
    button.disabled = true;
    paintCurrentAI(state);
    const controller = new AbortController();
    ai.audioController = controller;
    const timer = setTimeout(() => controller.abort(), 65000);
    try {
      const response = await fetch(CONFIG.workerUrl.replace(/\/$/, '') + '/narrar', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal,
        body: JSON.stringify({ narrationToken: ai.data.narrationToken })
      });
      if (!response.ok) throw new Error('voz');
      const blob = await response.blob();
      if (!blob.size) throw new Error('audio vazio');
      if (state !== lastDraw) return;
      ai.audioUrl = URL.createObjectURL(blob);
      ai.player = h('audio', { class: 'audio-player', controls: true, preload: 'auto', src: ai.audioUrl });
      ai.audioStatus = 'ready';
      paintCurrentAI(state);
      // Se o navegador bloquear autoplay, os controles e o download continuam disponíveis.
      try { await ai.player.play(); } catch (error) { /* reprodução manual do mesmo MP3 */ }
    } catch (error) {
      ai.audioStatus = 'error';
    } finally {
      clearTimeout(timer);
      ai.audioController = null;
      if (ai.audioStatus === 'error') paintCurrentAI(state);
    }
  }

  // ---------- sobre ----------
  function renderAbout() {
    const pt = L() === 'pt';
    const box = $('#sobre-texto');
    const p = text => h('p', { text });
    box.replaceChildren(
      h('figure', { class: 'sobre-baralho' }, h('img', { src: 'images/baralho.webp', alt: pt ? 'Caixa do baralho Modiano' : 'Modiano deck box', width: 300, height: 453, loading: 'lazy' }),
        h('img', { src: 'images/verso.webp', alt: t('verso'), width: 270, height: 417, loading: 'lazy' })),
      h('h2', { text: pt ? 'O baralho' : 'The deck' }),
      p(pt ? 'Este app usa a edição Modiano (Trieste) da Sibilla italiana: 52 cartas numeradas, cada uma com um naipe e um valor no canto, legendas impressas para a posição direita e invertida e o nome da carta em alemão, inglês e francês nas laterais — mais 4 cartas de consulente. Os nomes e a numeração impressos são a referência do app.'
        : 'This app uses the Modiano (Trieste) edition of the Italian Sibilla: 52 numbered cards, each with a suit and value in the corner, printed captions for upright and reversed, and side names in German, English and French — plus 4 querent cards. The printed names and numbers are the app\'s reference.'),
      p(pt ? 'Os números impressos no alto de cada carta são números do Lotto (tradição napolitana da «smorfia»). Eles ficam fora do app de propósito: nada aqui incentiva apostas.'
        : 'The numbers printed at the top of each card are Lotto numbers (Neapolitan «smorfia» tradition). They are left out on purpose: nothing here encourages gambling.'),
      h('h2', { text: pt ? 'Tradição e curadoria' : 'Tradition and curation' }),
      h('p', {}, seal('tradicao'), ' ', pt ? 'Lacre vermelho: o que está impresso na carta (legendas, nomes) ou vem da tradição da Vera Sibilla, com a fonte indicada.' : 'Red wax seal: what is printed on the card or comes from the Vera Sibilla tradition, with its source.'),
      h('p', {}, seal('curadoria'), ' ', pt ? 'Selo dourado: texto do projeto — descrição da cena, essência, áreas da vida, conselho e cuidados de leitura.' : 'Gold seal: project text — scene, essence, areas of life, advice and reading cautions.'),
      h('p', {}, seal('curadoria', true), ' ', pt ? 'Quando o baralho impresso e a Vera Sibilla clássica divergem, mostramos as duas leituras; vale o nome impresso.' : 'When the printed deck and the classic Vera Sibilla differ, both readings are shown; the printed name prevails.'),
      p(pt ? 'Cristais, ervas, cabala, planetas, elementos e signos astrológicos não integram a proposta de leitura deste projeto e foram deixados de fora.'
        : 'Crystals, herbs, kabbalah, planets, elements and astrological signs are outside this project’s reading approach and have been left out.'),
      h('h2', { text: pt ? 'Referências' : 'References' }),
      p('Sofia Rito — Segredos do Baralho Vera Sibilla Italiana (ISBN 978-989-564-498-8); Samanta Madeo — Vera Sibilla Italiana & Gypsy Oracle Cards (2018, ISBN 9798605848004).'),
      p(pt ? 'A extensão do significador ao Modiano de 56 cartas, a leitura de duas cartas e a Settenaria com espelhos são adaptações do projeto. As legendas Modiano têm prioridade.' : 'The 56-card Modiano significator extension, two-card spread and mirrored Settenaria are project adaptations. Modiano captions take priority.'),
      h('h2', { text: pt ? 'Cuidados' : 'Care' }),
      p(pt ? 'As cartas são um instrumento de reflexão e entretenimento. Nenhuma carta — nem a Morte, nem a Doença — prevê morte, doença ou acidente. Para saúde, direito e finanças, procure profissionais.'
        : 'The cards are a tool for reflection and entertainment. No card — not Death, not Illness — predicts death, illness or accidents. For health, legal or financial matters, see a professional.'),
      h('h2', { text: pt ? 'Créditos e licenças' : 'Credits and licences' }),
      p(pt ? 'Código: licença MIT. Arte das cartas: baralho Modiano (Trieste), com direitos próprios, usada com autorização do autor do projeto; não está coberta pela licença MIT. Fontes: Cormorant Garamond, Cinzel, Pinyon Script e Lora (SIL Open Font License).'
        : 'Code: MIT licence. Card art: Modiano deck (Trieste), with its own rights, used with the project author\'s permission; not covered by the MIT licence. Fonts: Cormorant Garamond, Cinzel, Pinyon Script and Lora (SIL Open Font License).'));
  }

  // ---------- início ----------
  function refreshAll() {
    I.apply();
    setupForm();
    $('#idioma').textContent = L() === 'pt' ? 'EN' : 'PT';
    $('#idioma').setAttribute('aria-label', t('lang_switch'));
    if (lastDraw) renderDraw(lastDraw);
    route();
  }
  $('#tipos').addEventListener('change', syncSignificator);
  $('#form-tiragem').addEventListener('submit', event => { event.preventDefault(); doDraw(); });
  $('#busca').addEventListener('input', () => renderGallery());
  $('#idioma').addEventListener('click', () => I.setLang(L() === 'pt' ? 'en' : 'pt'));
  document.addEventListener('sibilla:idioma', refreshAll);
  window.addEventListener('hashchange', route);
  refreshAll();
  window.SIBILLA_APP = { draw, shuffle, isTraditionalPair, foldName, nameMatches };
})();
