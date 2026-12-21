// db.worker.js: servidor
import { instanciar } from './sqlite-wasm.js';
const db = await instanciar('datos.sqlite3'); // abre el manejador sincrono

self.onmessage = ({ data }) => {
  try {
    const filas = db.exec(data.sql, data.params); // SINCRONO aqui dentro
    self.postMessage({ id: data.id, filas });
  } catch (e) {
    self.postMessage({ id: data.id, error: e.message });
  }
};
