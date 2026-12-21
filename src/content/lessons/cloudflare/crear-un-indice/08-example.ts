// comprobacion defensiva antes de escribir un lote
const { dimensions } = await env.VECTORIZE.describe();
if (embedding.length !== dimensions) {
  throw new Error("el modelo no corresponde a este indice");
}
