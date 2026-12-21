// texto: la propiedad response
const { response } = await env.AI.run(modeloTexto, { messages });

// embeddings: un array de vectores en data
const { data, shape } = await env.AI.run("@cf/baai/bge-m3", {
  text: ["primer parrafo", "segundo parrafo"],
});

// transcripcion: la propiedad text
const { text } = await env.AI.run("@cf/openai/whisper-large-v3-turbo", {
  audio: [...new Uint8Array(await request.arrayBuffer())],
});

// difusion: bytes, no JSON
const imagen = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", {
  prompt: "un faro al amanecer, estilo acuarela",
});
return new Response(imagen, { headers: { "content-type": "image/png" } });
