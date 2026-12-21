import { createResource } from "solid-js";

const [usuario, { mutate, refetch }] = createResource(
  () => props.id,          // fuente explicita
  (id) => getUsuario(id)   // fetcher que recibe la fuente
);

usuario();          // el valor, o undefined mientras carga
usuario.loading;    // boolean de carga
usuario.error;      // el error si la promesa rechazo
usuario.latest;     // ultimo valor durante una recarga
