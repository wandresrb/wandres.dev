type Env = { DB: D1Database; CACHE: KVNamespace };

const app = new Hono<{ Bindings: Env }>();

app.get("/tarea/:id", async (c) => {
  const fila = await c.env.DB
    .prepare("SELECT * FROM tareas WHERE id = ?")
    .bind(c.req.param("id"))
    .first();
  return c.json(fila);
});
