---
const { ctx, env } = Astro.locals.runtime;
// responde ya y registra la visita despues, sin bloquear
ctx.waitUntil(env.LOGS.put(crypto.randomUUID(), JSON.stringify({ t: Date.now() })));
---
