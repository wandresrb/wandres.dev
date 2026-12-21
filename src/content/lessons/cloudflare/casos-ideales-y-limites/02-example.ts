// ANTIPATRON: un contador sobre KV pierde incrementos en silencio
const n = Number(await env.MI_KV.get("visitas")) || 0;
await env.MI_KV.put("visitas", String(n + 1)); // otra escritura simultanea se pierde

// La forma correcta de contar vive en un Durable Object, que serializa el acceso
// y ofrece atomicidad e identidad unica por objeto.
