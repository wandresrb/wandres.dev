import postgres from "postgres";

export interface Env {
  HYPERDRIVE: Hyperdrive;
}

export default {
  async fetch(request, env, ctx): Promise<Response> {
    // un cliente nuevo por peticion es barato: el pool lo mantiene Hyperdrive
    const sql = postgres(env.HYPERDRIVE.connectionString);
    try {
      const filas = await sql`SELECT id, nombre, precio FROM productos LIMIT 20`;
      return Response.json(filas);
    } catch (e) {
      console.error(e);
      return Response.json({ error: String(e) }, { status: 500 });
    }
  },
} satisfies ExportedHandler<Env>;
