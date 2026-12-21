// data/tema.ts  —  solo de servidor
"use server";
import { getRequestEvent } from "solid-js/web";
import { getCookie, setCookie } from "vinxi/http";

export async function leerTema() {
  const evento = getRequestEvent()!;                 // en este archivo siempre hay evento
  return getCookie(evento.nativeEvent, "tema") ?? "claro";
}

export async function fijarTema(valor: "claro" | "oscuro") {
  const evento = getRequestEvent()!;
  setCookie(evento.nativeEvent, "tema", valor, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}
