import { getRequestEvent } from "solid-js/web";

export async function idioma() {
  "use server";
  const evento = getRequestEvent();
  const cabecera = evento?.request.headers.get("accept-language") ?? "es";
  return cabecera.split(",")[0];          // negociacion simple de idioma
}
