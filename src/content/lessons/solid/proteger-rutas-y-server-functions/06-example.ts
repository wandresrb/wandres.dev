// src/lib/panel.ts
import { query } from "@solidjs/router";
import { requireUser } from "./guardias";
import { cargarPanel } from "./db";

export const getPanel = query(async () => {
  "use server";
  const user = await requireUser();     // lanza redirect si no hay sesion
  return cargarPanel(user.id);          // solo se alcanza autenticado
}, "panel");
