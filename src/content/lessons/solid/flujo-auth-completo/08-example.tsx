// src/routes/panel.tsx
import { createAsync, type RouteDefinition } from "@solidjs/router";
import { logoutAction } from "~/lib/auth";
import { requireUser } from "~/lib/guardias";

export const route = {
  preload: () => requireUser(),   // guardia: sin sesion, redirige a login
} satisfies RouteDefinition;

export default function Panel() {
  const user = createAsync(() => requireUser());
  return (
    <>
      <h1>Hola, {user()?.email}</h1>
      <form action={logoutAction} method="post">
        <button>Salir</button>
      </form>
    </>
  );
}
