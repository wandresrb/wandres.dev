import { logger } from "hono/logger";

app.use("*", logger()); // middleware de librería, para toda ruta

app.use("*", async (c, next) => {
  const inicio = Date.now();
  await next();                          // cede el control hacia dentro
  const ms = Date.now() - inicio;        // se ejecuta al volver
  c.header("X-Response-Time", `${ms}ms`);
});
