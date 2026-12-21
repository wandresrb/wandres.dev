import { Show } from "solid-js";
import { createAsync } from "@solidjs/router";
import { getUser } from "~/lib/guardias";

function EnlaceAdmin() {
  const user = createAsync(() => getUser());
  // solo OCULTA el enlace; NO protege la ruta /admin ni sus datos
  return (
    <Show when={user()?.rol === "admin"}>
      <a href="/admin">Administracion</a>
    </Show>
  );
}
