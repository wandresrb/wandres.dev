// datos.worker.js
self.addEventListener('message', async (e) => {
  const { id, url } = e.data;
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const bruto = await r.json();               // parseo fuera del hilo principal
    const normalizado = normalizar(bruto);      // transformacion tambien
    self.postMessage({ id, ok: true, datos: normalizado });
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err) });
  }
});

function normalizar(filas) {
  return filas.map((f) => ({
    id: f.identificador,
    nombre: f.nombre_completo.trim(),
    total: Number(f.importe_total),
    fecha: Date.parse(f.fecha_iso),
  }));
}
