const candidatos = await env.INDICE.query(vector, { topK: 30, filter: { tenant } });
const textos = await rehidratar(env, candidatos.matches);

const orden = await env.AI.run("@cf/baai/bge-reranker-base", {
  query: pregunta,
  contexts: textos.map((t) => ({ text: t.texto })),
});

const finales = orden.response
  .sort((a, b) => b.score - a.score)
  .slice(0, 5)
  .map((r) => textos[r.id]);
