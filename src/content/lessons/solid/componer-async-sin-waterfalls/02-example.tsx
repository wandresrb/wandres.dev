import { createAsync } from "@solidjs/router";

const usuario = createAsync(() => getUsuario(props.id));

const posts = createAsync(() => {
  const u = usuario();          // suspende hasta que el usuario resuelve
  return getPostsDe(u.id);      // solo corre cuando ya hay usuario
});
