const id = env.SESION.newUniqueId();
const stub = env.SESION.get(id);
// el id no se deriva de nada conocido: guárdalo si querras volver
await env.KV.put(`sesion:${usuario}`, id.toString());
