/* La Vera Sibilla — textos da interface (PT-BR padrão, EN opcional).
 * O italiano aparece como camada decorativa (nomes das cartas, sobretítulos). */
(function () {
  'use strict';
  const STRINGS = {
    pt: {
      skip: 'Pular para o conteúdo', nav_tiragem: 'Tiragem', nav_galeria: 'Galeria', nav_sobre: 'Sobre',
      tema_sera: 'Tema Sera (escuro)', tema_giorno: 'Tema Giorno (claro)', ler_voz: 'Ler em voz alta', parar_voz: 'Parar leitura em voz alta',
      lang_switch: 'Switch to English',
      tiragem_titulo: 'Faça sua tiragem',
      tiragem_lead: 'Concentre-se numa pergunta — ou deixe em branco para uma leitura geral. A Sibilla lê em linha: cada carta conversa com a vizinha.',
      pergunta: 'Sua pergunta (opcional)', pergunta_ph: 'Ex.: O que preciso saber sobre este novo trabalho?',
      tipo: 'Tiragem', significador: 'Significador (quem é você nesta leitura?)',
      significador_nota: 'Um papel narrativo, não uma identidade. Pode representar você ou a pessoa sobre quem pergunta.',
      sem_significador: 'Sem significador', classico: 'Modo clássico', classico_nota: 'com cartas invertidas (desligado por padrão)',
      tirar: 'Embaralhar e tirar', de_novo: 'Tirar de novo',
      galeria_titulo: 'As 56 cartas', galeria_lead: '52 cartas em quatro naipes e 4 cartas de consulente. Toque numa carta para abrir a ficha.',
      buscar: 'Buscar carta', buscar_ph: 'Buscar pelo nome italiano (com ou sem acento)', todos: 'Todas', consulentes: 'Consulentes',
      nenhuma: 'Nenhuma carta encontrada.',
      sobre_titulo: 'Sobre este oráculo',
      rodape: 'Entretenimento e reflexão. As cartas não preveem saúde, morte nem decisões por você.',
      rodape_arte: 'Código sob licença MIT. A arte das cartas tem direitos próprios.',
      tradicao: 'Tradição', curadoria: 'Curadoria', divergencia: 'divergência',
      tradicao_desc: 'Vem do baralho impresso ou da tradição da Vera Sibilla.', curadoria_desc: 'Texto do projeto: descrição, leitura moderna e conselho.',
      tom: 'Tom da carta', tom_favoravel: 'favorável', tom_neutro: 'neutro', tom_desafiador: 'desafiador', tom_carta_favoravel: 'Favorável', tom_carta_neutro: 'Neutra', tom_carta_desafiador: 'Desafiadora',
      invertida: 'invertida', direita: 'direita',
      ficha: 'Ver ficha', voltar: 'Voltar à galeria', anterior: 'Anterior', proxima: 'Próxima',
      numero: 'Carta', de_naipe: 'de',
      impresso: 'Impresso na carta', impresso_lados: 'Nas laterais', legenda_dir: 'Direita', legenda_rov: 'Invertida',
      b_legenda: 'Legenda traduzida', b_cena: 'A cena', b_essencia: 'Essência', b_vera_sibilla: 'Na Vera Sibilla clássica',
      b_divergencia: 'Divergência', b_pessoa: 'Como pessoa', b_areas: 'Nas áreas da vida', b_tempo: 'Tempo', b_vizinhas: 'Vizinhas tradicionais',
      b_conselho: 'Conselho', b_como_nao_ler: 'Como não ler esta carta', b_significador: 'Carta de consulente',
      area_amor: 'Amor', area_trabalho: 'Trabalho e dinheiro', area_casa: 'Casa e família',
      moderna: 'Leitura moderna por naipe (opcional)',
      moderna_aviso: 'Atenção: elementos e signos por naipe NÃO fazem parte da tradição da Vera Sibilla; aparecem em uma única fonte moderna e divergem de outros autores. Use só como curiosidade.',
      elemento: 'Elemento', signos: 'Signos', estacao: 'Estação', tema_naipe: 'Temas do naipe',
      leitura_tradicao: 'Leitura da tradição', vizinhanca: 'Vizinhança na linha', vizinhanca_nota: 'Pares lidos juntos. O lacre indica combinação comentada pela tradição.',
      tom_geral: 'Tom geral da tiragem', ia_titulo: 'Leitura da Sibilla com IA', ia_botao: 'Pedir a leitura da Sibilla', ia_aguarde: 'A Sibilla está lendo… (pode levar até um minuto)',
      ia_off: 'A leitura com IA ainda não está ligada nesta versão (o Worker «sibilla-ai» aguarda deploy). A leitura da tradição acima é completa.',
      ia_erro: 'Não foi possível obter a leitura agora. Tente de novo em instantes.', ia_nota: 'Texto gerado por IA a partir das fichas. Não prevê saúde, morte nem decisões.',
      combinacoes: 'Combinações', sintese: 'Síntese', conselho: 'Conselho', narrar: 'Ouvir a leitura', narrando: 'Preparando a voz…',
      quem_consulta: 'Quem consulta', em_pt: 'Texto disponível em português.',
      arte_credito: 'Arte: baralho Modiano (Trieste), com direitos próprios.', embaralhando: 'Embaralhando…', alt_carta: 'Carta', verso: 'Verso da carta'
    },
    en: {
      skip: 'Skip to content', nav_tiragem: 'Spread', nav_galeria: 'Gallery', nav_sobre: 'About',
      tema_sera: 'Sera theme (dark)', tema_giorno: 'Giorno theme (light)', ler_voz: 'Read aloud', parar_voz: 'Stop reading aloud',
      lang_switch: 'Mudar para português',
      tiragem_titulo: 'Draw your cards',
      tiragem_lead: 'Focus on a question — or leave it blank for a general reading. The Sibilla reads in a line: each card talks to its neighbour.',
      pergunta: 'Your question (optional)', pergunta_ph: 'E.g. What should I know about this new job?',
      tipo: 'Spread', significador: 'Significator (who are you in this reading?)',
      significador_nota: 'A narrative role, not an identity. It may stand for you or for the person you ask about.',
      sem_significador: 'No significator', classico: 'Classic mode', classico_nota: 'with reversed cards (off by default)',
      tirar: 'Shuffle and draw', de_novo: 'Draw again',
      galeria_titulo: 'The 56 cards', galeria_lead: '52 cards in four suits and 4 querent cards. Tap a card to open its notes.',
      buscar: 'Search cards', buscar_ph: 'Search by the Italian name (accents optional)', todos: 'All', consulentes: 'Querents',
      nenhuma: 'No card found.',
      sobre_titulo: 'About this oracle',
      rodape: 'Entertainment and reflection. The cards do not predict health, death or make decisions for you.',
      rodape_arte: 'Code under the MIT licence. The card art has its own rights.',
      tradicao: 'Tradition', curadoria: 'Curation', divergencia: 'divergence',
      tradicao_desc: 'From the printed deck or the Vera Sibilla tradition.', curadoria_desc: 'Project text: description, modern reading and advice.',
      tom: 'Card tone', tom_favoravel: 'favourable', tom_neutro: 'neutral', tom_desafiador: 'challenging', tom_carta_favoravel: 'Favourable', tom_carta_neutro: 'Neutral', tom_carta_desafiador: 'Challenging',
      invertida: 'reversed', direita: 'upright',
      ficha: 'Open notes', voltar: 'Back to gallery', anterior: 'Previous', proxima: 'Next',
      numero: 'Card', de_naipe: 'of',
      impresso: 'Printed on the card', impresso_lados: 'On the sides', legenda_dir: 'Upright', legenda_rov: 'Reversed',
      b_legenda: 'Caption, translated', b_cena: 'The scene', b_essencia: 'Essence', b_vera_sibilla: 'In the classic Vera Sibilla',
      b_divergencia: 'Divergence', b_pessoa: 'As a person', b_areas: 'Areas of life', b_tempo: 'Timing', b_vizinhas: 'Traditional neighbours',
      b_conselho: 'Advice', b_como_nao_ler: 'How not to read this card', b_significador: 'Querent card',
      area_amor: 'Love', area_trabalho: 'Work and money', area_casa: 'Home and family',
      moderna: 'Modern reading by suit (optional)',
      moderna_aviso: 'Note: elements and signs by suit are NOT part of the Vera Sibilla tradition; they come from a single modern source and differ from other authors. Curiosity only.',
      elemento: 'Element', signos: 'Signs', estacao: 'Season', tema_naipe: 'Suit themes',
      leitura_tradicao: 'Reading from tradition', vizinhanca: 'Neighbours in the line', vizinhanca_nota: 'Pairs read together. The wax seal marks a combination discussed by tradition.',
      tom_geral: 'Overall tone', ia_titulo: 'The Sibilla\'s AI reading', ia_botao: 'Ask the Sibilla', ia_aguarde: 'The Sibilla is reading… (may take up to a minute)',
      ia_off: 'The AI reading is not enabled in this version yet (the «sibilla-ai» Worker awaits deployment). The tradition reading above is complete.',
      ia_erro: 'The reading could not be obtained right now. Please try again shortly.', ia_nota: 'AI-generated from the card notes. It does not predict health, death or decisions.',
      combinacoes: 'Combinations', sintese: 'Synthesis', conselho: 'Advice', narrar: 'Listen to the reading', narrando: 'Preparing the voice…',
      quem_consulta: 'The querent', em_pt: 'Text available in Portuguese.',
      arte_credito: 'Art: Modiano deck (Trieste), with its own rights.', embaralhando: 'Shuffling…', alt_carta: 'Card', verso: 'Card back'
    }
  };
  let lang = 'pt';
  try { if (localStorage.getItem('sibilla-idioma') === 'en') lang = 'en'; } catch (e) { /* modo privado */ }

  function t(key) { return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.pt[key] || key; }
  function apply(root) {
    (root || document).querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    (root || document).querySelectorAll('[data-i18n-ph]').forEach(el => { el.setAttribute('placeholder', t(el.dataset.i18nPh)); });
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  }
  function setLang(value) {
    lang = value === 'en' ? 'en' : 'pt';
    try { localStorage.setItem('sibilla-idioma', lang); } catch (e) { /* ignore */ }
    apply();
    document.dispatchEvent(new CustomEvent('sibilla:idioma', { detail: lang }));
  }
  window.I18N = { t, apply, setLang, get lang() { return lang; }, STRINGS };
})();
