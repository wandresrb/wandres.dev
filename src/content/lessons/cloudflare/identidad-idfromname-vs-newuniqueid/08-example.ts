// mas tarde, recuperar aquel objeto desde el id que guardaste
const hex = await env.KV.get(`sesion:${usuario}`);
const id = env.SESION.idFromString(hex);
const stub = env.SESION.get(id);
