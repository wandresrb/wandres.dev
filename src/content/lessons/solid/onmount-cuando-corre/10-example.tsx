import { createRenderEffect, createEffect } from "solid-js";

createRenderEffect(() => console.log("render: el DOM puede no estar conectado aun"));
createEffect(() => console.log("post-render: el DOM ya esta insertado"));
