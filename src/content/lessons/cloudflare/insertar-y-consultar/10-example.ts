// mas parecidos a un documento que ya esta indexado
const relacionados = await env.VECTORIZE.queryById("art-1042#3", { topK: 6 });

// inspeccion directa por identificador, sin busqueda de por medio
const crudos = await env.VECTORIZE.getByIds(["art-1042#3", "art-1042#4"]);
