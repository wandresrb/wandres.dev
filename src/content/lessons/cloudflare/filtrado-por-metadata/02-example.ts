// el filtro acota el espacio; topK se toma del subconjunto filtrado
const resultados = await env.VECTORIZE.query(vectorConsulta, {
  topK: 5,
  filter: {
    idioma: "es",
    actualizado_en: { $gte: 1767225600 },
  },
  returnMetadata: "indexed",
});
