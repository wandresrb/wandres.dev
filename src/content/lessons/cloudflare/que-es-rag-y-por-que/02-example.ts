export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const pregunta = new URL(request.url).searchParams.get("q") ?? "";

    // 1. la pregunta se convierte en vector
    const { data } = await env.AI.run("@cf/baai/bge-base-en-v1.5", { text: [pregunta] });

    // 2. el indice devuelve los vecinos mas cercanos
    const vecinos = await env.INDICE.query(data[0], { topK: 5 });

    // 3. D1 rehidrata el texto de esos fragmentos
    const ids = vecinos.matches.map((m) => m.id);
    const { results } = await env.DB.prepare(
      `SELECT texto FROM chunks WHERE id IN (${ids.map(() => "?").join(",")})`,
    ).bind(...ids).all<{ texto: string }>();

    // 4. el LLM responde con ese contexto delante
    const contexto = results.map((r, i) => `[${i + 1}] ${r.texto}`).join("\n\n");
    const salida = await env.AI.run("@cf/meta/llama-3.3-70b-instruct", {
      messages: [
        { role: "system", content: "Responde solo con las FUENTES y cita su numero." },
        { role: "user", content: `FUENTES:\n${contexto}\n\nPREGUNTA: ${pregunta}` },
      ],
    });
    return Response.json(salida);
  },
} satisfies ExportedHandler<Env>;
