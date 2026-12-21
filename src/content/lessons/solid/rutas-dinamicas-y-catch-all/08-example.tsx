// src/routes/usuarios/[[id]].tsx  ->  /usuarios y /usuarios/1
import { Show } from "solid-js";
import { useParams } from "@solidjs/router";

export default function Usuarios() {
  const params = useParams();
  return (
    <Show when={params.id} fallback={<ListaUsuarios />}>
      <FichaUsuario id={params.id} />
    </Show>
  );
}
