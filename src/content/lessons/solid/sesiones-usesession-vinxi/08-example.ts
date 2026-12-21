// El cliente nunca desella la cookie: pide el dato a una funcion de servidor
import { query, createAsync } from "@solidjs/router";
import { usuarioActual } from "~/lib/sesion";

export const getUserId = query(() => usuarioActual(), "user-id");

// En un componente cliente:
// const id = createAsync(() => getUserId());
