const sello = await env.KV.get("version:catalogo"); // se actualiza al escribir
const clave = new Request(`https://cache.interno/${sello}/catalogo`, request);
