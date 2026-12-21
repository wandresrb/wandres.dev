import { normalizar, validar, formatear } from './utiles.js';

const acciones = { normalizar, validar, formatear };
const fn = acciones[nombreCalculado];
fn?.(datos);
