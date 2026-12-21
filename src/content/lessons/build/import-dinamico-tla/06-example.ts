// config.ts
const respuesta = await fetch("/config.json");
export const config = await respuesta.json();
