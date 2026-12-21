// tu codigo sigue hablando Postgres normal; Hyperdrive solo cambia el camino
import postgres from "postgres";

export default {
  async fetch(request, env, ctx): Promise<Response> {
    // env.HYPERDRIVE.connectionString apunta al acelerador, no al origen directo
    const sql = postgres(env.HYPERDRIVE.connectionString);
    const filas = await sql`SELECT id, titulo FROM articulos LIMIT 10`;
    return Response.json(filas);
  },
} satisfies ExportedHandler<Env>;
