app.post("/api/facturas", async (c) => {
  const datos = await c.req.json<NuevaFactura>();
  const id = crypto.randomUUID();

  await c.env.DB.prepare("INSERT INTO facturas (id, usuario, total) VALUES (?, ?, ?)")
    .bind(id, c.get("usuario")!.id, datos.total)
    .run();

  await c.env.TAREAS.send(
    { tipo: "factura.emitida", id, usuario: c.get("usuario")!.id },
    { contentType: "json" },
  );

  return c.json({ id }, 201);
});
