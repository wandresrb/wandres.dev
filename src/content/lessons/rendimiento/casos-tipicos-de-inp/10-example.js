import { ceder } from './planificacion.js';

let generaciones = new Map();

/**
 * Ejecuta una interaccion en dos fases: respuesta visual inmediata
 * y trabajo posterior cancelable por una nueva invocacion de la misma clave.
 */
export async function interaccion(clave, { visual, trabajo, diferido }) {
const gen = (generaciones.get(clave) ?? 0) + 1;
generaciones.set(clave, gen);

visual();                                    // sincrono, minimo
await ceder();                               // el navegador pinta

const vigente = () => generaciones.get(clave) === gen;
if (!vigente()) return;

await trabajo(vigente);                      // recibe el comprobador

if (diferido && vigente()) {
    programar(diferido, { priority: 'background' });
}
}
