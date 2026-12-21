import { Hono } from "hono";

const app = new Hono<{ Bindings: Env; Variables: { traza: string; usuario?: Usuario } }>();

app.use("*", async (c, next) => {
  c.set("traza", c.req.header("cf-ray") ?? crypto.randomUUID());
  const inicio = Date.now();
  await next();
  c.header("Server-Timing", `total;dur=${Date.now() - inicio}`);
});

app.use("/api/*", async (c, next) => {
  const ip = c.req.header("cf-connecting-ip") ?? "desconocida";
  const { success } = await c.env.LIMITE.limit({ key: ip });
  if (!success) return c.text("Demasiadas peticiones", 429);
  await next();
});

app.use("/api/privado/*", async (c, next) => {
  const usuario = await sesionActual(c.req.raw, c.env);
  if (!usuario) return c.json({ error: "no autenticado" }, 401);
  c.set("usuario", usuario);
  await next();
});

app.get("/api/privado/facturas", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT id, total FROM facturas WHERE usuario = ? ORDER BY creada DESC LIMIT 50",
  ).bind(c.get("usuario")!.id).all();
  return c.json(results);
});
