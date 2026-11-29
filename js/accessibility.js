/* Tema Giorno/Sera e leitura em voz alta pelo navegador (sem API paga). */
(function () {
  'use strict';
  const root = document.documentElement;
  const themeButton = document.getElementById('tema');
  const readButton = document.getElementById('ler');
  const t = key => (window.I18N ? window.I18N.t(key) : key);
  const speech = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

  function paintTheme() {
    const sera = root.dataset.theme === 'sera';
    themeButton.setAttribute('aria-pressed', String(sera));
    themeButton.querySelector('[aria-hidden]').textContent = sera ? '☀︎' : '☾';
    themeButton.querySelector('.sr').textContent = t(sera ? 'tema_giorno' : 'tema_sera');
    themeButton.title = t(sera ? 'tema_giorno' : 'tema_sera');
  }
  themeButton.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'sera' ? 'light' : 'sera';
    try { localStorage.setItem('sibilla-tema', root.dataset.theme); } catch (e) { /* ignore */ }
    paintTheme();
  });

  let speaking = false;
  function paintRead() {
    readButton.setAttribute('aria-pressed', String(speaking));
    readButton.querySelector('.sr').textContent = t(speaking ? 'parar_voz' : 'ler_voz');
    readButton.title = t(speaking ? 'parar_voz' : 'ler_voz');
  }
  if (!speech) readButton.hidden = true;
  readButton.addEventListener('click', () => {
    if (!speech) return;
    if (speaking) { window.speechSynthesis.cancel(); speaking = false; paintRead(); return; }
    const view = document.querySelector('.vista:not([hidden])');
    const text = (window.getSelection && String(window.getSelection())) || (view ? view.innerText : '');
    if (!text.trim()) return;
    const utterance = new SpeechSynthesisUtterance(text.trim().slice(0, 6000));
    utterance.lang = window.I18N && window.I18N.lang === 'en' ? 'en-US' : 'pt-BR';
    utterance.rate = 0.95;
    utterance.onend = utterance.onerror = () => { speaking = false; paintRead(); };
    speaking = true; paintRead();
    window.speechSynthesis.speak(utterance);
  });
  document.addEventListener('sibilla:idioma', () => { paintTheme(); paintRead(); });
  paintTheme(); paintRead();
})();
