import * as Comlink from 'comlink';

const trabajador = new Worker(new URL('./analisis.worker.js', import.meta.url), { type: 'module' });
const analisis = Comlink.wrap(trabajador);

const claves = Float64Array.from(filas, (f) => f.importe);
const orden = await analisis.ordenar(Comlink.transfer(claves, [claves.buffer]));
const ordenadas = Array.from(orden, (i) => filas[i]);
