export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const salaId = new URL(request.url).searchParams.get("sala") ?? "general";
    // el nombre de la entidad se convierte en la identidad del objeto
    const id = env.SALA.idFromName(salaId);
    const sala = env.SALA.get(id);
    return sala.fetch(request);
  },
} satisfies ExportedHandler<Env>;
