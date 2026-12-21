---
// una pagina bajo demanda en Cloudflare
const { env, cf, ctx } = Astro.locals.runtime;

const guardado = await env.MI_KV.get('clave');   // binding KV
ctx.waitUntil(registrarVisita(cf.country));       // trabajo diferido
---
<p>Servido desde {cf.city}</p>
