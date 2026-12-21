import { runWithOwner, createEffect } from "solid-js";

// En cualquier parte, mas tarde: registrar un efecto global
// que persista datos, pero atado a la vida del singleton.
const sesion = usarSesion();

runWithOwner(sesion.owner, () => {
  createEffect(() => {
    const u = sesion.usuario();
    localStorage.setItem("usuario", u ?? "");
  });
});
