// embeber en lote: un vector por entrada, en el mismo orden
const { data } = await env.AI.run("@cf/google/embeddinggemma-300m", {
  text: fragmentos, // un array de cadenas
});
console.log(data.length === fragmentos.length); // true
