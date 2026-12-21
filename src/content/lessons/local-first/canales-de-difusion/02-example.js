const canal = new BroadcastChannel('datos');

// Emisor: avisa de QUE cambio, no manda el dato
async function guardarNota(nota) {
  const version = await escribirEnIndexedDB(nota);
  canal.postMessage({ tipo: 'cambio', entidad: 'nota', id: nota.id, version });
}

// Receptores: releen de la fuente de verdad
canal.onmessage = (e) => {
  const { entidad, id, version } = e.data;
  if (version <= versionVista.get(id)) return;   // llegan desordenados
  versionVista.set(id, version);
  recargarDesdeIndexedDB(entidad, id);
};
