const salida = await env.AI.run("@cf/meta/llama-3.3-70b-instruct", {
  messages: [
    { role: "system", content: reglas },
    { role: "user", content: `FUENTES:\n${contexto}\n\nPREGUNTA: ${pregunta}` },
  ],
  temperature: 0.1,
  stream: true,
});

return new Response(salida, {
  headers: {
    "content-type": "text/event-stream",
    "x-fuentes": JSON.stringify(chunks.map((c, i) => ({ n: i + 1, doc: c.doc_id }))),
  },
});
