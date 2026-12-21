// ANTIPATRON: sobrescribir y esperar leer el nuevo valor al instante
await env.MI_KV.put("contador", String(n + 1)); // ademas: last-write-wins
const v = await env.MI_KV.get("contador");        // puede devolver el viejo

// PATRON: claves versionadas e inmutables + un puntero a la version activa
await env.MI_KV.put("config:v3", JSON.stringify(nuevaConfig));
await env.MI_KV.put("config:activa", "v3"); // el puntero converge con calma
