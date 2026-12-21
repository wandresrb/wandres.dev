// escribir un corpus grande en lotes dentro del limite de 1000
const LOTE = 500;
for (let i = 0; i < vectores.length; i += LOTE) {
  await env.VECTORIZE.upsert(vectores.slice(i, i + LOTE));
}
