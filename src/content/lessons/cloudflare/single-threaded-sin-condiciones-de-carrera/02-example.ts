// SIN un Durable Object: dos invocaciones se pisan
const v = Number(await env.KV.get("contador"));
await env.KV.put("contador", String(v + 1));
