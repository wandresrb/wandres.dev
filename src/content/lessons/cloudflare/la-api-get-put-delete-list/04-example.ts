// guardar texto o JSON (serializado a mano)
await env.MI_KV.put("usuario:42:nombre", "Ada");
await env.MI_KV.put("usuario:42", JSON.stringify({ nombre: "Ada", plan: "pro" }));

// guardar binario desde un ReadableStream (por ejemplo, el body de un fetch)
const origen = await fetch("https://ejemplo.com/logo.png");
await env.MI_KV.put("logo.png", origen.body);

// borrar
await env.MI_KV.delete("usuario:42:nombre");
