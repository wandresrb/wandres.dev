import { useParams } from "@solidjs/router";
import { createResource } from "solid-js";

export default function Usuario() {
  const params = useParams();
  // La fuente reactiva es una funcion que lee params.id:
  const [usuario] = createResource(() => params.id, cargarUsuario);
  return <h1>{usuario()?.nombre}</h1>;
}
