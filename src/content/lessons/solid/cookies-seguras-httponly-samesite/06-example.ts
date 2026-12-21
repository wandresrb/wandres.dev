// Desde una funcion de servidor
import { getRequestEvent } from "solid-js/web";
import { getCookie, setCookie } from "vinxi/http";

export async function fijarTema(tema: "claro" | "oscuro") {
  "use server";
  const event = getRequestEvent()!;
  setCookie(event.nativeEvent, "tema", tema, {
    secure: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365, // un ano
    path: "/",
    // sin httpOnly: aqui si queremos que el cliente lea el tema
  });
}

export async function leerTema() {
  "use server";
  const event = getRequestEvent()!;
  return getCookie(event.nativeEvent, "tema") ?? "claro";
}
