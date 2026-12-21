const trozos = trocear(documento);
const { data } = await env.AI.run("@cf/baai/bge-base-en-v1.5", { text: trozos });
// data[i] es el vector del trozo i, con 768 dimensiones
