// registrar.js — puro: exporta, no ejecuta
import { MiBoton } from './MiBoton.js';
import { MiModal } from './MiModal.js';

export function registrarComponentes() {
if (!customElements.get('mi-boton')) customElements.define('mi-boton', MiBoton);
if (!customElements.get('mi-modal')) customElements.define('mi-modal', MiModal);
}
