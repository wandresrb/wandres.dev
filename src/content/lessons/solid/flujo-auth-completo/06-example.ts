// src/middleware/index.ts
import { createMiddleware } from "@solidjs/start/middleware";
import { usarSesion } from "~/lib/sesion";
import { buscarUsuario } from "~/lib/db";

export default createMiddleware({
  onRequest: async (event) => {
    const sesion = await usarSesion();
    const userId = sesion.data.userId;
    event.locals.user = userId ? await buscarUsuario(userId) : null;
  },
});
