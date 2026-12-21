// KV: ya sabes la clave. Recuperas.
const tema = await env.CONFIG.get('tema-activo', { type: 'json' });

// D1: describes un conjunto. Preguntas.
const { results } = await env.DB
  .prepare('SELECT id, titulo FROM pedidos WHERE estado = ? ORDER BY creado DESC LIMIT 20')
  .bind('pendiente')
  .all();
