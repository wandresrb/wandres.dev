// embebe la pregunta con el mismo modelo del corpus
const { data } = await env.AI.run("@cf/google/embeddinggemma-300m", {
  text: [pregunta],
});

const resultados = await env.VECTORIZE.query(data[0], {
  topK: 8,
  returnMetadata: "indexed",
});

for (const m of resultados.matches) {
  console.log(m.id, m.score, m.metadata?.titulo);
}
