const salida = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
  messages: [
    { role: "system", content: "Extraes datos de un texto de soporte." },
    { role: "user", content: texto },
  ],
  response_format: {
    type: "json_schema",
    json_schema: {
      type: "object",
      properties: {
        sentimiento: { type: "string", enum: ["positivo", "neutro", "negativo"] },
        urgencia: { type: "number" },
        tema: { type: "string" },
      },
      required: ["sentimiento", "urgencia", "tema"],
    },
  },
});
