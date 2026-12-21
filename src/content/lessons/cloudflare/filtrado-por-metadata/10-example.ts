// el namespace se declara al escribir y particiona el indice
await env.VECTORIZE.upsert([
  { id: "art-99#1", values: v, namespace: "cliente-42", metadata: { idioma: "es" } },
]);

// consultar dentro de una sola particion
const soloDeEseCliente = await env.VECTORIZE.query(vectorConsulta, {
  topK: 5,
  namespace: "cliente-42",
  filter: { idioma: "es" },
});
