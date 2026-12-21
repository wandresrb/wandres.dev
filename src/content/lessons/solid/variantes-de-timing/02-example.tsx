import { createComputed, createRenderEffect, createEffect } from "solid-js";

createComputed(() => console.log("1 puro"));
createRenderEffect(() => console.log("2 render"));
createEffect(() => console.log("3 efecto"));
// consola: 1 puro, 2 render, 3 efecto
