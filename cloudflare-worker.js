// Ponto de entrada do Worker «sibilla-ai». A lógica (testada) vive em worker/core.js;
// aqui só existe o export default, como a plataforma espera.
import { worker } from './worker/core.js';

export default worker;
