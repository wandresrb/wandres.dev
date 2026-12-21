app.get("/users/:id", (c) => {
  const id = c.req.param("id");        // parametro de ruta
  const orden = c.req.query("orden");  // ?orden=asc de la query
  return c.json({ id, orden });        // Response con Content-Type JSON
});

app.post("/users", async (c) => {
  const cuerpo = await c.req.json();   // parsea el body como JSON
  return c.json({ creado: cuerpo }, 201);
});
