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
      pergunta: 'Sua pergunta (opcional)', pergunta_ph: 'Ex.: Vou conseguir o que estou buscando nesta semana?', pergunta_nota: 'Sem pergunta, a leitura é tradicional. Com uma pergunta, você pode solicitar a interpretação da Sibilla com IA.',
      tipo: 'Tiragem', significador: 'Carta do consulente (opcional)', metodo: 'Método de leitura', metodo_ambas: 'Direitas e invertidas', metodo_direitas: 'Somente direitas',
      significador_nota: 'A carta escolhida fica fora do sorteio; sem escolha, as 56 cartas participam.',
      sem_significador: 'Sem significador', classico: 'Diritto e Rovescio', classico_nota: 'Direitas e invertidas; desmarque para Solo Diritto',
      tirar: 'Embaralhar e tirar', de_novo: 'Tirar de novo',
      galeria_titulo: 'As 56 cartas', galeria_lead: '52 cartas em quatro naipes e 4 cartas de consulente. Toque numa carta para abrir a ficha.',
      buscar: 'Buscar carta', buscar_ph: 'Buscar pelo nome italiano (com ou sem acento)', todos: 'Todas', consulentes: 'Consulentes',
      nenhuma: 'Nenhuma carta encontrada.',
      sobre_titulo: 'Sobre este oráculo',
      rodape: 'Entretenimento e reflexão. As cartas não preveem saúde, morte nem decisões por você.',
      rodape_arte: 'Código sob licença MIT. A arte das cartas tem direitos próprios.',
      tradicao: 'Tradição', curadoria: 'Curadoria', divergencia: 'divergência',
      tradicao_desc: 'Vem do baralho impresso ou da tradição da Vera Sibilla.', curadoria_desc: 'Texto do projeto: descrição, interpretação e conselho.',
      tom: 'Tom da carta', tom_favoravel: 'favorável', tom_neutro: 'neutro', tom_desafiador: 'desafiador', tom_carta_favoravel: 'Favorável', tom_carta_neutro: 'Neutra', tom_carta_desafiador: 'Desafiadora',
      invertida: 'invertida', direita: 'direita',
      ficha: 'Ver ficha', carta_dica: 'Clique na carta para mais detalhes.', abrir_detalhes: 'Abrir detalhes da carta', voltar_consulta: 'Voltar à minha tiragem', ficha_modal_titulo: 'Ficha da carta', ficha_na_tiragem: 'Nesta tiragem', ficha_referencia: 'Carta de referência', ficha_navegacao: 'Navegação entre cartas', voltar: 'Voltar à galeria', anterior: 'Anterior', proxima: 'Próxima',
      numero: 'Carta', de_naipe: 'de',
      impresso: 'Impresso na carta', impresso_lados: 'Nas laterais', legenda_dir: 'Direita', legenda_rov: 'Invertida',
      b_legenda: 'Legenda traduzida', b_cena: 'A cena', b_essencia: 'Essência', b_vera_sibilla: 'Na Vera Sibilla clássica',
      b_essencia_invertida: 'Essência invertida', b_bibliografia: 'Referência comparativa', espelho: 'Espelho', tom_contextual: 'O tom depende da orientação e das combinações.', b_divergencia: 'Divergência', b_pessoa: 'Como pessoa', b_areas: 'Nas áreas da vida', b_tempo: 'Tempo', b_vizinhas: 'Vizinhas tradicionais',
      b_conselho: 'Conselho', b_como_nao_ler: 'Como não ler esta carta', b_significador: 'Carta de consulente',
      area_amor: 'Amor', area_trabalho: 'Trabalho e dinheiro', area_casa: 'Casa e família',
      estacao: 'Estação', tema_naipe: 'Temas do naipe',
      leitura_tradicao: 'Leitura da tradição', vizinhanca: 'Vizinhança na linha', vizinhanca_nota: 'Pares lidos juntos. O lacre indica combinação comentada pela tradição.',
      tom_geral: 'Tom geral da tiragem', ia_titulo: 'Leitura da Sibilla com IA', ia_botao: 'Pedir a leitura da Sibilla', ia_aguarde: 'A Sibilla está lendo… (pode levar até um minuto)',
      ia_off: 'A leitura com IA ainda não está ligada nesta versão (o Worker «sibilla-ai» aguarda deploy). A leitura da tradição acima é completa.',
      ia_erro: 'Não foi possível obter a leitura agora. Tente de novo em instantes.', ia_nota: 'Texto gerado por IA a partir das fichas. Não prevê saúde, morte nem decisões.',
      combinacoes: 'Combinações', sintese: 'Síntese', conselho: 'Conselho', narrar: 'Ouvir interpretação', narrando: 'Preparando a voz…', narrado: 'Áudio gerado', salvar_audio: 'Salvar áudio', audio_player: 'Reprodutor da interpretação', audio_local: 'Ouça novamente ou salve o mesmo áudio, sem gerar outra narração.', narracao_indisponivel: 'Áudio indisponível', narracao_erro: 'Não foi possível gerar o áudio nesta consulta. Nenhuma nova tentativa será feita automaticamente.',
      quem_consulta: 'Quem consulta', em_pt: 'Texto disponível em português.',
      arte_credito: 'Arte: baralho Modiano (Trieste), com direitos próprios.', embaralhando: 'Embaralhando…', alt_carta: 'Carta', verso: 'Verso da carta'
    },
    en: {
      skip: 'Skip to content', nav_tiragem: 'Spread', nav_galeria: 'Gallery', nav_sobre: 'About',
      tema_sera: 'Sera theme (dark)', tema_giorno: 'Giorno theme (light)', ler_voz: 'Read aloud', parar_voz: 'Stop reading aloud',
      lang_switch: 'Mudar para português',
      tiragem_titulo: 'Draw your cards',
      tiragem_lead: 'Focus on a question — or leave it blank for a general reading. The Sibilla reads in a line: each card talks to its neighbour.',
      pergunta: 'Your question (optional)', pergunta_ph: 'E.g. Will I achieve what I am seeking this week?', pergunta_nota: 'Without a question, the reading is traditional. With a question, you can request the Sibilla’s AI interpretation.',
      tipo: 'Spread', significador: 'Querent card (optional)', metodo: 'Reading method', metodo_ambas: 'Upright and reversed', metodo_direitas: 'Upright only',
      significador_nota: 'The chosen card is reserved; otherwise all 56 cards participate.',
      sem_significador: 'No significator', classico: 'Diritto e Rovescio', classico_nota: 'Upright and reversed; uncheck for Solo Diritto',
      tirar: 'Shuffle and draw', de_novo: 'Draw again',
      galeria_titulo: 'The 56 cards', galeria_lead: '52 cards in four suits and 4 querent cards. Tap a card to open its notes.',
      buscar: 'Search cards', buscar_ph: 'Search by the Italian name (accents optional)', todos: 'All', consulentes: 'Querents',
      nenhuma: 'No card found.',
      sobre_titulo: 'About this oracle',
      rodape: 'Entertainment and reflection. The cards do not predict health, death or make decisions for you.',
      rodape_arte: 'Code under the MIT licence. The card art has its own rights.',
      tradicao: 'Tradition', curadoria: 'Curation', divergencia: 'divergence',
      tradicao_desc: 'From the printed deck or the Vera Sibilla tradition.', curadoria_desc: 'Project text: description, interpretation and advice.',
      tom: 'Card tone', tom_favoravel: 'favourable', tom_neutro: 'neutral', tom_desafiador: 'challenging', tom_carta_favoravel: 'Favourable', tom_carta_neutro: 'Neutral', tom_carta_desafiador: 'Challenging',
      invertida: 'reversed', direita: 'upright',
      ficha: 'Open notes', carta_dica: 'Click a card for more details.', abrir_detalhes: 'Open card details', voltar_consulta: 'Back to my reading', ficha_modal_titulo: 'Card details', ficha_na_tiragem: 'In this reading', ficha_referencia: 'Reference card', ficha_navegacao: 'Card navigation', voltar: 'Back to gallery', anterior: 'Previous', proxima: 'Next',
      numero: 'Card', de_naipe: 'of',
      impresso: 'Printed on the card', impresso_lados: 'On the sides', legenda_dir: 'Upright', legenda_rov: 'Reversed',
      b_legenda: 'Caption, translated', b_cena: 'The scene', b_essencia: 'Essence', b_vera_sibilla: 'In the classic Vera Sibilla',
      b_essencia_invertida: 'Reversed essence', b_bibliografia: 'Comparative reference', espelho: 'Mirror', tom_contextual: 'Tone depends on orientation and combinations.', b_divergencia: 'Divergence', b_pessoa: 'As a person', b_areas: 'Areas of life', b_tempo: 'Timing', b_vizinhas: 'Traditional neighbours',
      b_conselho: 'Advice', b_como_nao_ler: 'How not to read this card', b_significador: 'Querent card',
      area_amor: 'Love', area_trabalho: 'Work and money', area_casa: 'Home and family',
      estacao: 'Season', tema_naipe: 'Suit themes',
      leitura_tradicao: 'Reading from tradition', vizinhanca: 'Neighbours in the line', vizinhanca_nota: 'Pairs read together. The wax seal marks a combination discussed by tradition.',
      tom_geral: 'Overall tone', ia_titulo: 'The Sibilla\'s AI reading', ia_botao: 'Ask the Sibilla', ia_aguarde: 'The Sibilla is reading… (may take up to a minute)',
      ia_off: 'The AI reading is not enabled in this version yet (the «sibilla-ai» Worker awaits deployment). The tradition reading above is complete.',
      ia_erro: 'The reading could not be obtained right now. Please try again shortly.', ia_nota: 'AI-generated from the card notes. It does not predict health, death or decisions.',
      combinacoes: 'Combinations', sintese: 'Synthesis', conselho: 'Advice', narrar: 'Listen to interpretation', narrando: 'Preparing the voice…', narrado: 'Audio generated', salvar_audio: 'Save audio', audio_player: 'Interpretation audio player', audio_local: 'Replay or save the same audio without generating another narration.', narracao_indisponivel: 'Audio unavailable', narracao_erro: 'Audio could not be generated for this reading. No automatic retry will be made.',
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
