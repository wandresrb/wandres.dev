// pedir a un modelo y consultar un indice se hacen como cualquier binding
const salida = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
  prompt: 'Resume el edge en una frase',
});
const vecinos = await env.VEC.query(vectorConsulta, { topK: 3 });
