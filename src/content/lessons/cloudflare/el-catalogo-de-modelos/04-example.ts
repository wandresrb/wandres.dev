const candidatos = [
  "@cf/meta/llama-3.1-8b-instruct",
  "@cf/mistralai/mistral-small-3.1-24b-instruct",
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
];

for (const modelo of candidatos) {
  for (const caso of casosReales) {
    const inicio = Date.now();
    const { response } = await env.AI.run(modelo, {
      messages: [
        { role: "system", content: instruccion },
        { role: "user", content: caso.entrada },
      ],
      max_tokens: 256,
      temperature: 0,
    });
    resultados.push({
      modelo,
      caso: caso.id,
      ms: Date.now() - inicio,
      acierto: response.trim() === caso.esperada,
      salida: response,
    });
  }
}
