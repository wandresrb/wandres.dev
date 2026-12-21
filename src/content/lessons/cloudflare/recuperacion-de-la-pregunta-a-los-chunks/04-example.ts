const res = await env.INDICE.query(vector, {
  topK: 8,
  returnMetadata: "indexed",
  filter: { tenant: tenantId },        // el filtro va aquí, no después
});
// res.matches: [{ id, score, metadata }, ...] ordenados de mayor a menor score
