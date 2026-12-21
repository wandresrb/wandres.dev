// el modelo convierte texto en un vector denso de 768 numeros
const { data } = await env.AI.run("@cf/google/embeddinggemma-300m", {
  text: ["El gato duerme sobre el tejado"],
});
const vector = data[0]; // 768 valores en coma flotante
