const pendientes = new Map();
let contador = 0;

canal.addEventListener('message', ({ data }) => {
  if (data.tipo !== 'respuesta' || data.para !== miId) return;
  const p = pendientes.get(data.id);
  if (!p) return;
  pendientes.delete(data.id);
  p.resolve(data.filas);
});

export function consultar(sql, params = []) {
  const id = ++contador;
  return new Promise((resolve, reject) => {
    pendientes.set(id, { resolve, reject });
    canal.postMessage({ tipo: 'consulta', de: miId, id, sql, params });
    setTimeout(() => {
      if (pendientes.delete(id)) reject(new Error('SIN_RESPUESTA_DEL_LIDER'));
    }, 5000);
  });
}
