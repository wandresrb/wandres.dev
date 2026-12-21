import { getRequestEvent } from "solid-js/web";

export async function marcarVisita() {
  "use server";
  const evento = getRequestEvent();
  if (!evento) return;

  const cookies = evento.request.headers.get("cookie") ?? "";
  const yaVino = cookies.includes("visitante=");

  if (!yaVino) {
    evento.response.headers.append("set-cookie", "visitante=1; Path=/; HttpOnly");
    evento.response.status = 201;         // primera visita
  }
  return { recurrente: yaVino };
}
