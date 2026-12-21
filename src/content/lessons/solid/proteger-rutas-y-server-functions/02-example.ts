// src/lib/guardias.ts
import { query, redirect } from "@solidjs/router";
import { getRequestEvent } from "solid-js/web";
import { usarSesion } from "./sesion";
import { buscarUsuario } from "./db";

export const getUser = query(async () => {
  "use server";
  const event = getRequestEvent();
  // atajo: si el middleware ya lo resolvio, reutilízalo
  if (event?.locals.user) return event.locals.user;
  const sesion = await usarSesion();
  const userId = sesion.data.userId;
  if (!userId) return null;
  return buscarUsuario(userId);   // tu acceso a datos
}, "user");
