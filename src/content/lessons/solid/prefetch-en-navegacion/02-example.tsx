// routes/usuarios/[id].tsx
import { createAsync, type RouteDefinition } from "@solidjs/router";
import { getUsuario } from "~/data/usuarios";

export const route = {
  preload: ({ params }) => getUsuario(params.id),
} satisfies RouteDefinition;

export default function UsuarioPage(props) {
  const usuario = createAsync(() => getUsuario(props.params.id));
  return <h1>{usuario()?.nombre}</h1>;
}
