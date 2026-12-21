const clave = modelo + ":" + await hash(JSON.stringify(entradas));
const guardado = await env.CACHE_IA.get(clave, "json");
if (guardado) return guardado;

const salida = await env.AI.run(modelo, entradas);
ctx.waitUntil(env.CACHE_IA.put(clave, JSON.stringify(salida), { expirationTtl: 86400 }));
return salida;
