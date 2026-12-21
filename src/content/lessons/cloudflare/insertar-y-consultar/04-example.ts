// el identificador es el puente hacia el contenido real
const vectores = [
  {
    id: "art-1042#3",
    values: embedding,
    metadata: {
      doc_id: "art-1042",
      idioma: "es",
      actualizado_en: 1767225600,
      titulo: "Bindings en Workers",
    },
  },
];
await env.VECTORIZE.upsert(vectores);
