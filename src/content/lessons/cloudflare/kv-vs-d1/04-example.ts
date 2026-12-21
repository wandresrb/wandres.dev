// Anti-patron: contar con KV. Dos escritores concurrentes pierden incrementos.
const actual = Number(await env.CONFIG.get('visitas')) || 0;
await env.CONFIG.put('visitas', String(actual + 1)); // sin compare and swap

// Correcto en D1 cuando el conteo es agregable y no exige exactitud instantanea
await env.DB.prepare('UPDATE metricas SET visitas = visitas + 1 WHERE dia = ?')
  .bind(hoy)
  .run();
