const salida = await env.AI.run(
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  { prompt: texto },
  {
    gateway: {
      id: "mi-gateway",
      metadata: {
        userId: usuario.id,
        equipo: usuario.equipo,
        funcion: "resumen-de-ticket",
        entorno: "produccion",
      },
    },
  },
);
