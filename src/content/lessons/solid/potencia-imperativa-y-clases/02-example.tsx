import { createMutable } from "solid-js/store";

const state = createMutable({
  items: [] as string[],
  contador: 0,
  config: { tema: "oscuro" } as { tema: string; zoom?: number },
});

state.items.push("a");      // reactivo: notifica a quien lea items
state.contador++;           // reactivo: lee y reasigna en una expresion
state.config.zoom = 1.5;    // reactivo: anade clave nueva
delete state.config.tema;   // reactivo: borra clave existente
