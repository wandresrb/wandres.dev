// Leer locals desde una funcion de servidor cualquiera
import { getRequestEvent } from "solid-js/web";
import { query } from "@solidjs/router";

export const getUser = query(async () => {
  "use server";
  const event = getRequestEvent();
  return event?.locals.user ?? null;   // lo que puso el middleware
}, "user");
