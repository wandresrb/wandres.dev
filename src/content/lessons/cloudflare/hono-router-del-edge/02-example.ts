import { Hono } from "hono";

const app = new Hono();

app.get("/", (c) => c.text("Hola desde el edge"));

export default app;
