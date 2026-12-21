// handlers.js — se importa desde el hilo principal Y desde el worker
import * as Comlink from 'comlink';

Comlink.transferHandlers.set('tabla', {
canHandle: (v) => Array.isArray(v) && v.length > 200 && typeof v[0]?.importe === 'number',

serialize(filas) {
    const n = filas.length;
    const id = new Int32Array(n);
    const importe = new Float64Array(n);
    const fecha = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      id[i] = filas[i].id;
      importe[i] = filas[i].importe;
      fecha[i] = filas[i].fecha;
    }
    // [valorSerializado, listaDeTransferibles]
    return [{ n, id, importe, fecha }, [id.buffer, importe.buffer, fecha.buffer]];
},

deserialize({ n, id, importe, fecha }) {
    const filas = new Array(n);
    for (let i = 0; i < n; i++) filas[i] = { id: id[i], importe: importe[i], fecha: fecha[i] };
    return filas;
},
});
