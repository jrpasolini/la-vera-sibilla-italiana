/* Configuração do cliente. A URL do Worker «sibilla-ai» entra aqui depois do deploy
 * (decisão do Ju). Vazia = leitura com IA desligada; a leitura da tradição continua. */
window.SIBILLA_CONFIG = {
  workerUrl: 'https://sibilla-ai.antonio-pasolini.workers.dev',
  aiTimeoutMs: 105000
};
