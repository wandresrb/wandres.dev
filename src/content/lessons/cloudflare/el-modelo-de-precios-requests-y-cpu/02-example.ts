export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext) {
    const r = await fetch("https://api.interna/datos"); // esperar: 0 ms de CPU
    const datos = await r.json();                        // analizar: CPU proporcional al tamano
    const salida = datos.items.map(normalizar);          // transformar: CPU pura
    ctx.waitUntil(env.LOGS.writeDataPoint({ doubles: [salida.length] })); // diferido, pero facturado
    return Response.json(salida);
  },
} satisfies ExportedHandler<Env>;
