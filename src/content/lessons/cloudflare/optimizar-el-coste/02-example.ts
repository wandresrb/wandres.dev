// La configuracion global vive en KV y se lee con cache de la propia lectura.
const flags = await env.CONFIG.get("flags", { type: "json", cacheTtl: 300 });

// Los bytes grandes viven en R2 y se sirven en streaming, sin egress.
const obj = await env.MEDIA.get(clave);
if (obj) return new Response(obj.body, { headers: { etag: obj.httpEtag } });

// D1 responde preguntas sobre conjuntos, con indice y con limite.
const { results } = await env.DB.prepare(
  "SELECT id, titulo FROM pedidos WHERE estado = ?1 ORDER BY creado DESC LIMIT 20",
).bind("pendiente").all();
