// insert: solo entran los identificadores que no existian
const escritos = await env.VECTORIZE.insert([
  { id: "doc-1", values: vectorA },
  { id: "doc-2", values: vectorB },
]);

// upsert: sobrescribe por completo los identificadores existentes
const actualizados = await env.VECTORIZE.upsert([
  { id: "doc-1", values: vectorRevisado, metadata: { idioma: "es" } },
]);
