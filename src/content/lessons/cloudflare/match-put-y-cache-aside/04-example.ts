const cuerpo = JSON.stringify(datos);
const cabeceras = { "content-type": "application/json", "cache-control": "public, s-maxage=300" };

ctx.waitUntil(cache.put(clave, new Response(cuerpo, { headers: cabeceras })));
return new Response(cuerpo, { headers: cabeceras });
