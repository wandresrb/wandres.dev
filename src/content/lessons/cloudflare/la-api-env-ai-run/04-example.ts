const messages = [
  {
    role: "system",
    content:
      "Eres un asistente tecnico. Respondes en espanol, en dos frases " +
      "como maximo, sin adornos ni disculpas.",
  },
  { role: "user", content: "Que diferencia hay entre KV y D1?" },
  { role: "assistant", content: "KV es clave-valor con consistencia eventual..." },
  { role: "user", content: "Y para un contador exacto?" },
];

const salida = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
  messages,
  max_tokens: 256,
});
