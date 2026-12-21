// lectura: primero el derivado cercano; si falta, la fuente de verdad
const clave = `catalogo:${categoria}:pagina:${pagina}`;
let pagina_json = await env.CONFIG.get(clave, { type: 'json' });

if (!pagina_json) {
  const { results } = await env.DB
    .prepare('SELECT id, nombre, precio FROM productos WHERE categoria = ? LIMIT 20 OFFSET ?')
    .bind(categoria, pagina * 20)
    .all();
  pagina_json = results;
  ctx.waitUntil(env.CONFIG.put(clave, JSON.stringify(results), { expirationTtl: 120 }));
}
