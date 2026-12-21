// 1. los bytes van a R2, sin pasar por ninguna fila
const clave = `usuarios/${usuarioId}/${crypto.randomUUID()}.mp4`;
await env.MEDIA.put(clave, request.body, {
  httpMetadata: { contentType: 'video/mp4' },
});

// 2. la fila que lo describe, y por la que se podra buscar, va a D1
await env.DB
  .prepare('INSERT INTO adjuntos (usuario_id, clave, nombre, tipo, bytes) VALUES (?, ?, ?, ?, ?)')
  .bind(usuarioId, clave, nombre, 'video/mp4', tamano)
  .run();
