export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(req.url);
    const ruta = normalizar(url.pathname); // /pedidos/8f21 pasa a ser /pedidos/:id
    const res = await enrutar(req, env, ctx);

    ctx.waitUntil(
      env.TELEMETRIA.writeDataPoint({
        indexes: [ruta],
        blobs: [req.method, String(res.status), req.cf?.colo ?? "desconocido"],
        doubles: [1, Number(res.headers.get("x-bytes") ?? 0)],
      }),
    );
    return res;
  },
} satisfies ExportedHandler<Env>;
