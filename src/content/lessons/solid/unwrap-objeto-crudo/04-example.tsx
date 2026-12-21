import { untrack } from "solid-js";
import { unwrap } from "solid-js/store";

createEffect(() => {
  untrack(() => state.usuario.nombre); // lee por el proxy, pero no suscribe
  const crudo = unwrap(state);         // saca el objeto entero sin proxy
  enviarAServidor(crudo);              // el mundo llano recibe datos normales
});
