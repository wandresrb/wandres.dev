function derribar(motivo) {
  for (const [id, p] of pendientes) p.reject(new Error(motivo));
  pendientes.clear();
}

worker.addEventListener('error', () => derribar('WORKER_CAIDO'));
worker.addEventListener('messageerror', () => derribar('MENSAJE_NO_CLONABLE'));
