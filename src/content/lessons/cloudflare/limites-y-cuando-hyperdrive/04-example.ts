import { Client } from "pg";

export default {
  async fetch(request, env) {
    // Hyperdrive mantiene el pool; crear el cliente en cada peticion es barato
    const client = new Client({ connectionString: env.HYPERDRIVE.connectionString });
    await client.connect();
    const { rows } = await client.query("SELECT * FROM productos LIMIT 20");
    return Response.json(rows);
  },
};
