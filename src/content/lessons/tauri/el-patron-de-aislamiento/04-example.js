window.__TAURI_ISOLATION_HOOK__ = (payload) => {
  // registrar: en desarrollo, ver qué llama de verdad tu aplicación
  console.log('[aislamiento]', payload.cmd, payload);

  // rechazar lo que no tenga sentido en tu aplicación
  if (payload.cmd === 'borrar_proyecto' && typeof payload.id !== 'number') {
    throw new Error('argumento inesperado');
  }

  return payload; // o un payload modificado
};
