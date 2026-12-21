// LECTURA: primero el derivado cercano, luego la fuente de verdad
const clave = `curso:${cursoId}:ficha`;
let ficha = await env.CACHE.get(clave, { type: 'json' });

if (!ficha) {
  const fila = await env.DB
    .prepare('SELECT id, titulo, resumen, portada_clave FROM cursos WHERE id = ?')
    .bind(cursoId)
    .first();
  ficha = fila;
  // el derivado caduca solo; ademas se invalida al escribir
  ctx.waitUntil(env.CACHE.put(clave, JSON.stringify(ficha), { expirationTtl: 300 }));
}

// ESCRITURA: al dueño, y despues se destruye el derivado. Nunca se edita.
await env.DB.prepare('UPDATE cursos SET titulo = ? WHERE id = ?').bind(titulo, cursoId).run();
ctx.waitUntil(env.CACHE.delete(clave));
