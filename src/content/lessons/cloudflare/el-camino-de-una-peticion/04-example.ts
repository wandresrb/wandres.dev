app.use("*", async (c, next) => {
  const traza = c.get("traza");
  const inicio = Date.now();
  await next();
  c.executionCtx.waitUntil(
    (async () => {
      c.env.METRICAS.writeDataPoint({
        blobs: [c.req.path, c.res.status.toString(), traza],
        doubles: [Date.now() - inicio],
        indexes: [c.req.path],
      });
    })(),
  );
});
