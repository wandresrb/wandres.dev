// Se ejecuta una vez por isolate, no una vez por peticion.
const rutas = compilarRutas(TABLA);
const codificador = new TextEncoder();

export default {
  async fetch(req: Request, env: Env) {
    const destino = rutas.match(new URL(req.url).pathname); // sin recompilar nada
    return destino ? destino.handle(req, env) : new Response("no encontrado", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
