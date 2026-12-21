const autonoma = await env.AI.run("@cf/meta/llama-3.3-70b-instruct", {
  messages: [
    { role: "system", content: "Reescribe la ultima pregunta como consulta autonoma. Devuelve solo la consulta." },
    { role: "user", content: `HISTORIAL:\n${historial}\n\nPREGUNTA: ${pregunta}` },
  ],
});
const vector = (await env.AI.run("@cf/baai/bge-base-en-v1.5", { text: [autonoma.response] })).data[0];
