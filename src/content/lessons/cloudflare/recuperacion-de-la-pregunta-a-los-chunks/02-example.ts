const { data } = await env.AI.run("@cf/baai/bge-base-en-v1.5", { text: [pregunta] });
const vector = data[0];
