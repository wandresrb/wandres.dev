import { createEffect } from "solid-js";

createEffect(() => { estado.usuario.nombre; console.count("lee nombre"); });
createEffect(() => { estado.usuario.edad; console.count("lee edad"); });

setEstado("usuario", "edad", 40); // incrementa solo el contador "lee edad"
