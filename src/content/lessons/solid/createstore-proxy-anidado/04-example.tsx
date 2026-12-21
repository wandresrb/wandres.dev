import { createEffect } from "solid-js";

createEffect(() => {
  console.log(estado.usuario.nombre); // suscribe SOLO a usuario.nombre
});

setEstado("usuario", "edad", 37);       // el efecto no se entera: leyó nombre, no edad
setEstado("usuario", "nombre", "Grace"); // el efecto sí corre: cambió su hoja
