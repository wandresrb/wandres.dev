export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const sala = new URL(request.url).searchParams.get("sala") ?? "general";
    // el nombre de la entidad es la unidad de escala
    const id = env.SALA.idFromName(`sala:${sala}`);
    return env.SALA.get(id).fetch(request);
  },
} satisfies ExportedHandler<Env>;
