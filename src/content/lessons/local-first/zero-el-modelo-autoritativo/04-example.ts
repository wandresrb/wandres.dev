// El endpoint de push: recibe una peticion con una o varias mutaciones
const procesador = new PushProcessor(schema, conexionPostgres);

app.post("/push", async (c) => {
  const resultado = await procesador.process(
    crearMutadores(jwtDecodificado), // los permisos viven aqui dentro
    c.req.query(),
    await c.req.json(),
  );
  return c.json(resultado);
});
