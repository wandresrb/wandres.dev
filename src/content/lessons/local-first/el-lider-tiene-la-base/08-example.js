canal.addEventListener('message', ({ data }) => {
  if (data.tipo !== 'lider') return;
  for (const [id, p] of pendientes) {
    if (p.idempotente) reenviar(id);           // seguro: repetir no hace dano
    else { pendientes.delete(id); p.reject(new Error('RELEVO_DE_LIDER')); }
  }
});
